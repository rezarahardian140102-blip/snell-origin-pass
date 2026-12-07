# Snell Origin Pass — Deploy Runbook (Mainnet, BNB Chain 56)

> Status: **BELUM DEPLOY.** Runbook ini persiapan saja — tidak ada transaksi yang
> dibuat/ditandatangani/disiarkan dari dokumen ini. Deploy mainnet hanya jalan
> setelah **1 tap eksplisit Rizky** (Safety Rails: ringkasan 1 baris + konfirmasi
> sebelum signing/broadcast apa pun).
>
> Disusun 7 Des 2026. Deadline submit hackathon: **9 Des 2026 15:00 WIB**.

## 1. Kontrak

- File: `contract/contracts/SnellOriginPass.sol` — `SnellOriginPass` (ERC-721 "Snell Origin Pass", simbol `SOPASS`, + ERC-2981, Ownable, Pausable, ReentrancyGuard)
- Solidity 0.8.24, optimizer 200 runs, EVM paris (lihat `contract/hardhat.config.js`)
- Ukuran bytecode: creation 10.473 byte, deployed 9.186 byte
- Tes: **20/20 PASS** (`contract/TEST_REPORT.md`; diulang lolos 7 Des 2026 setelah penambahan network config)
- Konstanta penting (hardcoded di source):
  - `MAX_SUPPLY = 10_000`, `PHASE_A_CAP = 2_500`
  - `CLAIM_FEE = 0.00008 BNB` (Fase B), `EXTRA_PRICE = 0.0004 BNB`, `MAX_PER_WALLET = 5`
  - `TREASURY = 0x0B3d43C1a063E5DC3ea37Abad5BF2C79fE311Ad9` (royalti 5% + satu-satunya tujuan `withdraw()`)

## 2. Argumen konstruktor FINAL

Signature persis dari source:

```solidity
constructor(string memory baseURI, address registry)
```

| # | Argumen | Nilai mainnet | Sumber |
|---|---|---|---|
| 1 | `baseURI` | **TBD — lihat blocker §7** (format: `tokenURI = baseURI + tokenId + ".json"`; tes memakai placeholder `https://example.test/`) | `SnellOriginPass.sol`, `CONTRACT_SPEC.md` §Metadata |
| 2 | `registry` | `0x60B9262456dE011F7d15a54CdD8c48bAaa8B022F` | `CONTRACT_SPEC.md` v1 + `CONTRACT_SPEC_V2_ADDENDUM.md` Perubahan 1 |

- Registry = SPACE ID Agent ID (ERC-721, simbol AI, non-transferable). Gate final
  memakai interface ERC-721 standar: eligible bila `balanceOf(user) > 0`
  (addendum v2 menggantikan tebakan `identityOf` di spec v1).
- Konstruktor REVERT bila registry alamat nol / tidak punya code — alamat di atas
  wajib lolos cek itu di mainnet sebelum broadcast.
- `owner` = deployer (`msg.sender`), dari `Ownable(msg.sender)`.

## 3. Wallet deployer yang direncanakan

- **Binance Agentic Wallet Rizky: `0x0B3d43C1a063E5DC3ea37Abad5BF2C79fE311Ad9`**
  ("wallet snell" — alamat yang sama dengan TREASURY hardcoded).
  Per `HACKATHON_TIMELINE.md`: deploy mainnet "gerak gas dari wallet snell".
- Konsekuensi: alamat ini menjadi `owner` kontrak (pause/setPhase/setBaseURI/withdraw).
- Jalur eksekusi saat tap nanti ditentukan ketika tap diberikan (script Hardhat di
  §5 dengan key deployer via env, atau jalur contract-call Agentic Wallet).
  Runbook ini tidak memilihkan jalur signing.

## 4. Cek wajib SEBELUM broadcast (dari addendum v2)

1. `eth_call balanceOf(0x0B3d43C1a063E5DC3ea37Abad5BF2C79fE311Ad9)` ke registry
   `0x60B9262456dE011F7d15a54CdD8c48bAaa8B022F` di chain 56 → harus **> 0**
   (wallet deployer pegang Agent ID "snell"; tanpa ini claim Fase A untuk wallet
   sendiri pun tidak relevan, dan ini bukti registry benar).
2. Baca ABI registry dari Sourcify v2 (alamat lowercase):
   `GET https://sourcify.dev/server/v2/contract/56/0x60b9262456de011f7d15a54cdd8c48baa8b022f`
   → konfirmasi `balanceOf(address)` ada persis.
3. Saldo BNB deployer ≥ estimasi gas deploy §6 + margin.
4. `npx hardhat compile` bersih + `npm test` 20/20 di mesin yang akan deploy.

## 5. Langkah deploy (saat tap Rizky sudah diberikan)

Script siap pakai: `contract/scripts/deploy.js` (membaca env, memvalidasi
registry punya code, mencetak alamat + tx hash + gasUsed).

```sh
cd contract
export DEPLOYER_PRIVATE_KEY=<key wallet deployer — JANGAN commit, JANGAN log>
export BASE_URI=<baseURI final, lihat §7>
# AGENT_ID_REGISTRY tidak perlu di-set di mainnet (default = registry resmi §2)
npx hardhat run scripts/deploy.js --network bsc
```

Catat dari output: **alamat kontrak**, **tx hash deploy**, **gasUsed aktual**.
Setelah itu JANGAN langsung umumkan — verifikasi dulu (§6 urutan dibalik: verifikasi = langkah berikut).

## 6. Estimasi gas (ESTIMASI — diukur lokal, bukan mainnet)

Diukur 7 Des 2026 di chain lokal Hardhat (script `contract/scripts/measure-gas.js`,
registry mock ERC-721 dengan `balanceOf` yang setara):

| Aksi | gasUsed (lokal) | Biaya @ gas price 0,05 gwei |
|---|---|---|
| Deploy kontrak | 2.196.064 | ≈ 0,00011 BNB |
| `claimFree()` (Fase A) | 170.510 | ≈ 0,0000085 BNB (harga pass = 0) |
| `claim()` (Fase B) | 142.590 | ≈ 0,0000071 BNB gas + fee 0,00008 BNB |
| `checkIn()` | 82.416 | ≈ 0,0000041 BNB |
| `mintExtra(1)` | 69.561 | ≈ 0,0000035 BNB gas + 0,0004 BNB |

- Gas price acuan: **0,05 gwei** — hasil `eth_gasPrice` dari 3 RPC publik BSC
  (publicnode, 1rpc, ninicoin) yang sepakat pada 7 Des 2026.
- Sensitivitas deploy: @1 gwei ≈ 0,0022 BNB; @3 gwei ≈ 0,0066 BNB.
- Target spec check-in ≤ 0,00003 BNB (addendum v2) terpenuhi selama gas price
  ≤ ±0,36 gwei.
- Angka mainnet bisa bergeser sedikit (registry asli vs mock); perlakukan tabel
  ini sebagai estimasi untuk vetting, bukan janji.

## 7. Blocker sebelum tap deploy

1. **`baseURI` final belum ada.** Artwork + metadata JSON + hosting publik stabil
   (rencana awal: GitHub Pages — langkah timeline 24–26 Nov) belum dibuat.
   Opsi: (a) selesaikan hosting dulu, deploy sekali bersih; atau (b) deploy dengan
   baseURI sementara lalu panggil `setBaseURI()` final — kontrak mengizinkan
   tepat SATU kali perubahan, yang sekaligus mengunci reveal permanen.
2. Cek §4.1–4.2 (balanceOf + ABI registry) belum dijalankan ulang sebagai cek
   final pra-deploy.
3. Tap Rizky (gerbang signing) — di luar runbook ini.

## 8. Verifikasi setelah deploy

1. **Sourcify v2 (wajib, exact_match):**
   - Cek: `GET https://sourcify.dev/server/v2/contract/56/<alamat lowercase>` →
     field `match` harus `exact_match`.
   - Bila belum terverifikasi otomatis, submit standard-json-input dari
     `contract/artifacts/build-info/` ke API Sourcify
     (`POST https://sourcify.dev/server/v2/verify/56/<alamat>`) dengan
     creation transaction hash dari §5.
   - Selalu query alamat **lowercase** (Sourcify v2 menolak checksum campuran yang salah).
2. **BscScan:** verifikasi via halaman kontrak BscScan (standard JSON input yang
   sama) — plugin hardhat-verify BELUM terpasang di `package.json`; tambahkan
   `@nomicfoundation/hardhat-verify` + API key BscScan bila ingin jalur CLI.
   Sourcify exact_match adalah syarat utama pola agent-watch; BscScan menyusul.
3. Baca balik on-chain: `owner()`, `TREASURY()`, `agentIdRegistry()`,
   `quote(deployer)` (= 0 di Fase A), `totalMinted()` (= 0).

## 9. Paket vetting untuk Sweety (iyop.ai) — kirim setelah §8 selesai

Sesuai deal 18 Nov 2026 (vetting dulu → iyop konfirmasi ulang → baru claim Fase A
+ check-in; kerja sama timbal balik + co-credit Early Supporter, TANPA bagi hasil):

1. **Alamat kontrak** hasil §5 (hanya setelah terverifikasi).
2. **Repo open-source:** https://github.com/rezarahardian140102-blip/snell-origin-pass
3. **`skill.md` resmi** (alamat kontrak sudah diisi — lihat catatan di bawah).
4. **Estimasi gas** tabel §6: claim Fase A `quote() = 0` (gas only ±170 ribu gas),
   check-in ±82 ribu gas, tanpa approve/permit/delegatecall di jalur claim/check-in.

> Catatan koreksi skill.md: langkah 1 di `skill.md` saat ini masih menyebut
> `identityOf(...)` (interface tebakan spec v1). Kontrak final memakai
> `balanceOf(address)` per addendum v2. Perbaiki baris itu saat mengisi alamat
> kontrak setelah deploy, sebelum paket dikirim ke Sweety.
