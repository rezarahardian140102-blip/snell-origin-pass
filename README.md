# Snell Origin Pass

**Snell Origin Pass (SOPASS)** is an ERC-721 collection on **BNB Chain (chainId 56)** built as an
**Agent ID-gated Safe Mint Radar** for the Binance Wallet × BNB Chain Agent ID Hackathon.

Holders of a Binance Agent ID (SPACE ID Agent ID registry, checked on-chain via `balanceOf`)
claim an Origin Pass and **check in daily on-chain** to unlock a vetted free-mint radar.
Agent ID is not a one-time signup gate: the contract re-checks Agent ID ownership on every
check-in, so identity stays bound to access. No approvals, no permits, no delegatecall in the
claim/check-in paths, and no promised returns.

## Collection parameters

| Item | Value |
|---|---|
| Standard | ERC-721 + ERC-2981 (5% royalty) |
| Max supply | 10,000 (sequential token IDs) |
| Phase A | First 2,500 — Agent ID holders only, 1 per wallet, **0 BNB (gas only)** |
| Phase B | First mint per wallet **0.00008 BNB** claim fee |
| Extra mints | **0.0004 BNB** each, max 5 total per wallet (lifetime) |
| Agent ID registry (mainnet) | `0x60B9262456dE011F7d15a54CdD8c48bAaa8B022F` |
| Treasury (royalty + withdrawals) | `0x0B3d43C1a063E5DC3ea37Abad5BF2C79fE311Ad9` |
| Contract address | _TBD — not yet deployed (see `DEPLOY_RUNBOOK.md`)_ |

## Status

- Contract written and unit-tested: **20/20 tests passing** (see `contract/TEST_REPORT.md`),
  including full boundary tests (2,500 Phase A claims then quota lock; exactly 10,000 minted,
  overflow batches rejected atomically).
- **Not deployed yet.** Mainnet deployment happens only on the owner's explicit order;
  the full procedure is documented in `DEPLOY_RUNBOOK.md`.

## Repository layout

- `contract/` — Hardhat project: `contracts/SnellOriginPass.sol`, mock registry (test only),
  unit tests in `test/`, deploy + gas-measurement scripts in `scripts/`.
- `skill.md` — official agent claim instructions (contract address filled in after deploy).
- `CONCEPT_V2.md`, `CONTRACT_SPEC.md`, `CONTRACT_SPEC_V2_ADDENDUM.md` — concept and specs.
- `HACKATHON_TIMELINE.md` — hackathon timeline and submission checklist.
- `DEPLOY_RUNBOOK.md` — mainnet deploy runbook and vetting-package checklist.

## Run the tests

```sh
cd contract
npm install
npm test        # 20 tests
npm run compile
```

## License

MIT — see `LICENSE`.
