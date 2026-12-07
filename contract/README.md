# Snell Origin Pass — local contract project

Solidity 0.8.24, OpenZeppelin Contracts 5.0.2, Hardhat 2.28.0. All dependencies are project-local. Compiler resolution uses the pinned npm `solc` package, so compilation does not download a compiler separately.

## Run locally

From this folder, with npm registry access:

```sh
npm install --cache .npm-cache --no-audit --no-fund
npm test
```

Only Hardhat's in-process chain is configured (chain ID 31337). No RPC endpoint, private key, deployment script, wallet connection, or live signing tool is configured. Test accounts are disposable local Hardhat accounts. The initial date is UTC epoch day zero so the default-zero check-in edge case can be tested. Tests restore snapshots between cases.

## Design decisions resolving underspecified behavior

- Constructor `(string baseURI, address agentIdRegistry)` sets deployer as owner. Registry must have code; eligibility uses only `balanceOf(user) > 0`. Registry failures propagate and fail closed.
- Phase A starts active. `setPhase(1)` is an owner-only, one-way transition to B, with an event. It may be called before the A quota fills; unused supply then becomes public. Reaching 2,500 free claims closes A claims; it does not automatically switch phase. This retains the explicit v1 phase control.
- Extra mints are available in either phase after a wallet's first mint. Free claims plus paid claims plus extras share the 10,000 supply. The B allocation is therefore remaining supply, not an additional reservation of 7,500 first claims on top of extras.
- The five-token wallet cap counts lifetime mints, including the first. Transfers do not replenish it; receiving a transfer does not mark a wallet as having minted. Holding more than five via transfers is allowed.
- `quote` gives the unit price, not permission to mint. It reverts for sold out, exhausted A quota, or a new ineligible A wallet. Existing minters receive `EXTRA_PRICE` even when at their personal cap. Pausing does not disable views.
- `setBaseURI` may be used exactly once after construction. That call sets `revealed = true` and permanently locks metadata; no later URI changes or unlock exist. URIs append decimal token ID and `.json` to the exact provided base string (include a trailing slash if desired).
- `CheckedIn(wallet, day, totalCheckIns)` reports cumulative total as explicitly requested in the brief. The addendum called the third parameter `streak`; the ABI types/signature are identical, but applications must read `checkInStreak(wallet)` for consecutive days. A gap resets streak to one and preserves total. Day zero works; check-in counts distinguish an uninitialized day from a real day-zero check-in.
- Current Agent ID and current pass ownership are checked every check-in. All claims, extras and check-ins pause; standard ERC-721 transfers remain available. Check-in history belongs to the wallet and does not transfer with the NFT.
- Owner may pause/unpause, advance phase, set URI once, withdraw solely to the fixed treasury, and use inherited OpenZeppelin ownership transfer/renunciation. There is no owner mint or royalty setter. Renouncing ownership permanently disables future owner operations, including withdrawal.
- Withdrawals transfer only the contract's BNB balance to `0x0B3d43C1a063E5DC3ea37Abad5BF2C79fE311Ad9`. Royalty is fixed at 500 bps to that address. No ERC-20 integration exists. Inherited ERC-721 approvals are standard NFT functionality, never invoked by claim/check-in.
- `MockAgentIdRegistry` is deliberately unrestricted for local/testnet use. Anyone can issue or revoke mock IDs; transfers revert. It is not a production identity authority.

Metadata hosting/artwork, the website/radar, registry ABI and eligibility checks against mainnet, Sourcify/BscScan verification, and testnet/mainnet deployment are outside this local implementation. No live network checks or deployments were performed. Hosted JSON must supply the required `Origin Phase` and `Number` traits; this contract provides sequential token IDs and emits standard mint transfers. Royalty signaling does not enforce marketplace payments.

See `TEST_REPORT.md` for the actual validation status; the presence of tests does not imply they passed.
