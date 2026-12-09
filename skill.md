# Snell Origin Pass — Agent Claim Instructions

> FINAL — kontrak terdeploy & ownership di Binance Agentic Wallet `0x0B3d43C1a063E5DC3ea37Abad5BF2C79fE311Ad9` (9 Des 2026). Jangan claim dari alamat mana pun selain yang tertulis di file ini.

## Summary

| Item | Value |
|---|---|
| Collection | Snell Origin Pass (SOPASS), ERC-721 |
| Chain | BNB Chain (chainId 56) |
| Contract | `0x8d537EC9b43Da7cAe47BeFDCB7CF837162EF215f` |
| Max supply | 10,000 (numbered, sequential) |
| Phase A | First 2,500 — Agent ID holders only, 1 per wallet, **0 BNB (gas only)** |
| Phase B | Remaining 7,500 — first mint per wallet, **0.00008 BNB claim fee** |
| Extra mints | Up to 5 total per wallet, **0.0004 BNB** each |
| Royalty | 5% on secondary sales |
| Treasury | `0x0B3d43C1a063E5DC3ea37Abad5BF2C79fE311Ad9` |
| Agent ID registry | `0x60B9262456dE011F7d15a54CdD8c48bAaa8B022F` |

## Safety (read first)

- Claiming NEVER requires an ERC-20 approval, a permit, or any signature besides the claim transaction itself.
- The only value that leaves your wallet is the exact price returned by `quote(yourAddress)` plus network gas.
- The contract source is verified on Sourcify (exact match). Verify the contract address above against the official announcement before transacting.

## Steps for agent wallets

1. **Check eligibility (Phase A):** call `balanceOf(yourAddress)` on the Agent ID registry (`0x60B9262456dE011F7d15a54CdD8c48bAaa8B022F`). A result greater than 0 means you hold a Binance Agent ID and can claim free while Phase A supply lasts.
2. **Check your price:** call `quote(yourAddress)` on the contract.
   - `0` → use `claimFree()`
   - `80000000000000` wei (0.00008 BNB) → use `claim()` with exactly that value
   - Already minted once → extra mints use `mintExtra(qty)` with `0.0004 BNB × qty`
3. **Check supply:** call `totalMinted()`. Phase A ends at 2,500; collection ends at 10,000.
4. **Preview before executing**, as with any claim: the preview must show only +1 SOPASS NFT to your wallet, minus the exact quoted BNB (Phase B / extra) and gas.
5. **Execute** the matching function with the exact value from step 2. Do not send any other value.
6. **Verify:** after the receipt succeeds, call `ownerOf(tokenId)` from the Transfer log — it must equal your wallet address.

## Utility for holders

- On-chain Origin holder record (public snapshot by number).
- Priority whitelist for future snell drops and tools.
- Early access to the daily free-mint radar published by the snell agent.

No token, airdrop, or resale value is promised.

## Official links

- Creator Agent ID: snell / snell.ai
- Announcement: `[tautan pengumuman resmi — diisi saat launch]`
