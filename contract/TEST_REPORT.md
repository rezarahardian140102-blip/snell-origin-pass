# Test report — Snell Origin Pass

Date: 2026-11-20. Status: **VERIFIED PASSING — 20/20 tests passed (run by main agent, 20 Nov 2026 ~20:45 WIB).**

> Update 20 Nov 2026 ~20:45 WIB: `npm install` + `npm test` executed by main agent outside Codex sandbox (egress live). Compiled 19 Solidity files successfully (evm target: paris). **20 passing (28s), 0 failing.** Includes full-supply boundary tests: 2,500 Phase A claims minted then quota enforced, and exactly 10,000 tokens minted with overflow batches rejected atomically. The earlier "EXECUTION BLOCKED" section below is the original Codex sandbox report, kept for history.

## Files created

| File | Purpose |
| --- | --- |
| `contracts/SnellOriginPass.sol` | ERC-721/2981 pass, injected balanceOf registry gate, phases, free/paid/extra mint, caps, quotes, UTC check-ins, streak/total, pause, locked reveal, treasury withdrawal |
| `contracts/MockAgentIdRegistry.sol` | Test-only ERC-721 Agent ID registry with issue/revoke and forbidden transfers |
| `contracts/test/TestHelpers.sol` | Batch mint actors for real supply-boundary testing and rejecting/reentrant receiver probe |
| `test/SnellOriginPass.test.js` | 20 unit/integration cases, snapshot-isolated |
| `hardhat.config.js` | Local-only Hardhat configuration, npm-pinned compiler resolver, optimizer 200 runs, Paris EVM |
| `package.json` | Pinned local dependencies and compile/test scripts |
| `.gitignore` | Excludes dependencies, compiler outputs, coverage and local npm cache |
| `README.md` | Run instructions, owner powers, mock restrictions and specification decisions |
| `TEST_REPORT.md` | This report |

No package lock was generated because installation could not resolve dependencies. No compiler artifacts or successful EVM test results exist.

## Executed checks and results

| Check | Result |
| --- | --- |
| `node --version`, `npm --version` | Node v24.22.1; npm 10.9.4 |
| Foundry lookup | `forge` not installed |
| Online local npm install | No progress; interrupted after network diagnostics confirmed unavailable egress |
| Proxy HTTPS request to npm registry | Connection to configured proxy failed |
| Direct HTTPS request to npm registry | DNS resolution failed; fixed-IP diagnostic also failed to connect |
| Local tool search | No installed Hardhat, Foundry or Solidity JS compiler found; unrelated source snapshots cannot provide a runnable toolchain |
| Offline npm installation from existing cache | Failed `ENOTCACHED` for `@nomicfoundation/hardhat-chai-matchers`; required toolchain is not cached |
| `node --check hardhat.config.js` | PASS |
| `node --check test/SnellOriginPass.test.js` | PASS |
| Treasury address checksum calculation | Matches the specified mixed-case address |
| `npm test` | Exit 127: `hardhat: not found` |

**EVM tests: 20 written, 0 executed; passed/failed counts unavailable. Solidity compilation: not run because dependencies are unavailable.** JavaScript syntax checks do not validate Solidity compilation or smart-contract behavior. Gas use is not measured; the check-in cost target cannot be asserted from this run, and BNB cost depends on transaction gas price.

## Coverage written (awaiting execution)

1. Initialization, constants, owner, registry and ERC-165/ERC-721/metadata/ERC-2981 interfaces.
2. Reject zero and non-contract registries.
3. Free claims gated by registry balance, duplicate rejection and zero-value requirement.
4. Phase B exact fee, no Agent ID requirement, and utility unlock after ID acquisition.
5. Phase A claimant cannot claim another first mint in B; extras do not need an ID.
6. Round-trip transfer cannot reset wallet daily check-in limit.
7. Owner-only irreversible phase transition.
8. Quotes for ineligible, free, public and existing minter cases.
9. Extras: first-mint prerequisite, quantity bounds, exact fee, lifetime cap, transfers cannot restore allowance.
10. Check-in rechecks registry after revocation and pass ownership after transfer.
11. UTC same-day rejection, next-day success, streak reset after a gap, cumulative event total and nonpayability.
12. Day-zero first check-in and repeated check-in rejection.
13. Pause guards on all mint/utility paths; owner-only recovery; transfers remain possible.
14. Owner-only single metadata update, permanent reveal lock, token existence and JSON URI format.
15. Fixed 5% royalty, owner-only withdrawal, treasury accounting, paused/empty withdrawal.
16. Failed treasury payment rolls back without losing funds.
17. Safe-mint receiver rejection rolls back counters and first-mint state; callback reentry fails.
18. No owner mint exemption; mock soulbound behavior; ABI check for forbidden privileged mint methods.
19. Mint all 2,500 free claims with distinct actor addresses, reject claim/quote at quota, then claim in B.
20. Mint all 10,000 tokens, reject an overflowing extra batch atomically, verify final token ownership and sold-out claim/extra/quote failures.

The suite uses real public mint paths to fill both quotas; it does not overwrite supply counters to fake the boundary. Test helpers are separate contracts and are not inherited by the production contract.

## Remaining validation

When registry network access is restored, run from `contract/`:

```sh
npm install --cache .npm-cache --no-audit --no-fund
npm test
```

Review the resulting compiler/test output, correct any failures, rerun until all 20 cases pass, and retain the generated package lock. This required step remains unfinished; this report does not claim deployment readiness or a completed all-passing brief.

Per the explicit user constraint: no deployment, external broadcast, wallet access or signing tool was used. Testnet and mainnet checks mentioned in the source documents were not performed. All project outputs are confined to `contract/` (temporary npm diagnostics/cache were under `/tmp`).
