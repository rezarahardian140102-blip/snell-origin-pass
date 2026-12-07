// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;
import {SnellOriginPass} from "../SnellOriginPass.sol";
import {MockAgentIdRegistry} from "../MockAgentIdRegistry.sol";
import {IERC721Receiver} from "@openzeppelin/contracts/token/ERC721/IERC721Receiver.sol";
contract MintActor is IERC721Receiver {
    constructor(SnellOriginPass pass, MockAgentIdRegistry registry, bool free, uint256 extras) payable {
        if (free) { registry.mint(address(this)); pass.claimFree(); }
        else pass.claim{value: pass.CLAIM_FEE()}();
        if (extras > 0) pass.mintExtra{value: extras * pass.EXTRA_PRICE()}(extras);
    }
    function onERC721Received(address, address, uint256, bytes calldata) external pure returns (bytes4) {
        return IERC721Receiver.onERC721Received.selector;
    }
}
contract BatchMinter {
    function fill(SnellOriginPass pass, MockAgentIdRegistry registry, uint256 count, bool free, uint256 extras) external payable {
        uint256 price = (free ? 0 : pass.CLAIM_FEE()) + extras * pass.EXTRA_PRICE();
        for (uint256 i; i < count; i++) new MintActor{value: price}(pass, registry, free, extras);
    }
}
contract ReceiverProbe is IERC721Receiver {
    SnellOriginPass public pass;
    bool public reject;
    bool public reentrySucceeded;
    constructor(SnellOriginPass p) { pass = p; }
    function claimFree(bool shouldReject) external { reject = shouldReject; pass.claimFree(); }
    function onERC721Received(address, address, uint256, bytes calldata) external returns (bytes4) {
        require(!reject, "rejected");
        (reentrySucceeded,) = address(pass).call(abi.encodeCall(pass.claimFree, ()));
        return IERC721Receiver.onERC721Received.selector;
    }
}
