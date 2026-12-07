// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import {ERC721} from "@openzeppelin/contracts/token/ERC721/ERC721.sol";
import {ERC2981} from "@openzeppelin/contracts/token/common/ERC2981.sol";
import {Ownable} from "@openzeppelin/contracts/access/Ownable.sol";
import {Pausable} from "@openzeppelin/contracts/utils/Pausable.sol";
import {ReentrancyGuard} from "@openzeppelin/contracts/utils/ReentrancyGuard.sol";
import {Strings} from "@openzeppelin/contracts/utils/Strings.sol";

interface IAgentIdRegistry {
    function balanceOf(address user) external view returns (uint256);
}

/// @notice Agent ID-gated pass. Owner has no privileged mint path.
contract SnellOriginPass is ERC721, ERC2981, Ownable, Pausable, ReentrancyGuard {
    uint256 public constant MAX_SUPPLY = 10_000;
    uint256 public constant PHASE_A_CAP = 2_500;
    uint256 public constant CLAIM_FEE = 0.00008 ether;
    uint256 public constant EXTRA_PRICE = 0.0004 ether;
    uint256 public constant MAX_PER_WALLET = 5;
    address public constant TREASURY = 0x0B3d43C1a063E5DC3ea37Abad5BF2C79fE311Ad9;
    IAgentIdRegistry public immutable agentIdRegistry;
    enum Phase { A, B }
    Phase public phase;
    bool public revealed;
    string private metadataBaseURI;
    uint256 public totalMinted;
    uint256 public phaseAMinted;
    mapping(address => bool) public firstMinted;
    /// @notice Lifetime mint count; transfers do not restore mint allowance.
    mapping(address => uint256) public mintedBy;
    mapping(address => uint256) public lastCheckInDay;
    mapping(address => uint256) public totalCheckIns;
    mapping(address => uint256) public checkInStreak;

    error InvalidRegistry();
    error WrongPhase();
    error NoAgentId();
    error AlreadyMinted();
    error FirstMintRequired();
    error PhaseAFull();
    error SoldOut();
    error IncorrectPayment();
    error InvalidQuantity();
    error WalletCap();
    error NoPass();
    error AlreadyCheckedIn();
    error MetadataLocked();
    error WithdrawalFailed();
    event CheckedIn(address indexed wallet, uint256 day, uint256 totalCheckIns);
    event PhaseChanged(Phase phase);
    event BaseURIRevealed(string baseURI);
    event Withdrawn(address indexed treasury, uint256 amount);

    constructor(string memory baseURI, address registry) ERC721("Snell Origin Pass", "SOPASS") Ownable(msg.sender) {
        if (registry == address(0) || registry.code.length == 0) revert InvalidRegistry();
        agentIdRegistry = IAgentIdRegistry(registry);
        metadataBaseURI = baseURI;
        _setDefaultRoyalty(TREASURY, 500);
    }

    function hasAgentId(address user) public view returns (bool) {
        return agentIdRegistry.balanceOf(user) > 0;
    }

    function claimFree() external whenNotPaused nonReentrant {
        if (phase != Phase.A) revert WrongPhase();
        if (firstMinted[msg.sender]) revert AlreadyMinted();
        if (phaseAMinted >= PHASE_A_CAP) revert PhaseAFull();
        if (!hasAgentId(msg.sender)) revert NoAgentId();
        phaseAMinted++;
        _firstMint();
    }

    function claim() external payable whenNotPaused nonReentrant {
        if (phase != Phase.B) revert WrongPhase();
        if (firstMinted[msg.sender]) revert AlreadyMinted();
        if (msg.value != CLAIM_FEE) revert IncorrectPayment();
        _firstMint();
    }

    function _firstMint() private {
        firstMinted[msg.sender] = true;
        _mintQuantity(1);
    }

    function mintExtra(uint256 qty) external payable whenNotPaused nonReentrant {
        if (!firstMinted[msg.sender]) revert FirstMintRequired();
        if (qty == 0 || qty > MAX_PER_WALLET) revert InvalidQuantity();
        if (mintedBy[msg.sender] + qty > MAX_PER_WALLET) revert WalletCap();
        if (msg.value != EXTRA_PRICE * qty) revert IncorrectPayment();
        _mintQuantity(qty);
    }

    function _mintQuantity(uint256 qty) private {
        if (totalMinted + qty > MAX_SUPPLY) revert SoldOut();
        mintedBy[msg.sender] += qty;
        uint256 start = totalMinted + 1;
        totalMinted += qty; // Reserve entire batch before receiver callbacks.
        for (uint256 i; i < qty; ++i) _safeMint(msg.sender, start + i);
    }

    /// @notice Indicative unit price, not eligibility. Reverts if no first claim is available.
    function quote(address user) external view returns (uint256) {
        if (totalMinted == MAX_SUPPLY) revert SoldOut();
        if (firstMinted[user]) return EXTRA_PRICE;
        if (phase == Phase.B) return CLAIM_FEE;
        if (phaseAMinted == PHASE_A_CAP) revert PhaseAFull();
        if (!hasAgentId(user)) revert NoAgentId();
        return 0;
    }

    function checkIn() external whenNotPaused nonReentrant {
        if (balanceOf(msg.sender) == 0) revert NoPass();
        if (!hasAgentId(msg.sender)) revert NoAgentId();
        uint256 day = block.timestamp / 1 days;
        uint256 total = totalCheckIns[msg.sender];
        if (total > 0 && lastCheckInDay[msg.sender] == day) revert AlreadyCheckedIn();
        checkInStreak[msg.sender] = total > 0 && lastCheckInDay[msg.sender] + 1 == day
            ? checkInStreak[msg.sender] + 1 : 1;
        lastCheckInDay[msg.sender] = day;
        totalCheckIns[msg.sender] = total + 1;
        emit CheckedIn(msg.sender, day, total + 1);
    }

    /// @notice Irreversible A -> B transition. Unused A allocation becomes public supply.
    function setPhase(Phase next) external onlyOwner {
        if (phase != Phase.A || next != Phase.B) revert WrongPhase();
        phase = next;
        emit PhaseChanged(next);
    }
    function pause() external onlyOwner { _pause(); }
    function unpause() external onlyOwner { _unpause(); }

    /// @notice One metadata update, which also permanently sets the reveal flag.
    function setBaseURI(string calldata baseURI) external onlyOwner {
        if (revealed) revert MetadataLocked();
        metadataBaseURI = baseURI;
        revealed = true;
        emit BaseURIRevealed(baseURI);
    }
    function tokenURI(uint256 tokenId) public view override returns (string memory) {
        _requireOwned(tokenId);
        return string.concat(metadataBaseURI, Strings.toString(tokenId), ".json");
    }
    function withdraw() external onlyOwner nonReentrant {
        uint256 amount = address(this).balance;
        (bool success,) = payable(TREASURY).call{value: amount}("");
        if (!success) revert WithdrawalFailed();
        emit Withdrawn(TREASURY, amount);
    }
    function supportsInterface(bytes4 id) public view override(ERC721, ERC2981) returns (bool) {
        return super.supportsInterface(id);
    }
}
