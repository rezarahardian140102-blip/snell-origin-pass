// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;
import {ERC721} from "@openzeppelin/contracts/token/ERC721/ERC721.sol";
/// @notice LOCAL/TESTNET ONLY: unrestricted issue/revoke, soulbound like Agent ID.
contract MockAgentIdRegistry is ERC721 {
    uint256 public nextId;
    error NonTransferable();
    constructor() ERC721("Mock Agent ID", "MOCKAI") {}
    function mint(address user) external returns (uint256 id) { id = ++nextId; _mint(user, id); }
    function revoke(uint256 id) external { _burn(id); }
    function _update(address to, uint256 id, address auth) internal override returns (address) {
        if (_ownerOf(id) != address(0) && to != address(0)) revert NonTransferable();
        return super._update(to, id, auth);
    }
}
