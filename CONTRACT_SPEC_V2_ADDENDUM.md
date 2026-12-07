# Snell Origin Pass — Addendum Spec Kontrak v2 (18 Nov 2026)

Melengkapi CONTRACT_SPEC.md v1. Yang tidak diubah di sini = tetap berlaku dari v1.

## Perubahan 1 — Interface Agent ID gate DIPERBAIKI

- Registry: `0x60B9262456dE011F7d15a54CdD8c48bAaa8B022F` — kontrak ERC-721
  (SPACE ID Agent ID, simbol AI, non-transferable), dikonfirmasi dari
  pengumuman resmi Agent ID Hackathon.
- Interface yang dipakai (BUKAN tebakan `identityOf` v1):
  `function balanceOf(address owner) external view returns (uint256)`
  pada interface ERC-721 standar registry. Eligible bila hasil > 0.
- Tetap wajib sebelum deploy: eth_call `balanceOf(snell wallet)` harus = 1,
  dan baca ABI registry dari Sourcify v2 (lowercase) untuk konfirmasi final.

## Perubahan 2 — Fungsi baru: check-in harian

| Fungsi | Value | Aturan |
|---|---|---|
| `checkIn()` | 0 | Harus pegang Pass (`balanceOf(this, sender) > 0`) DAN pegang Agent ID (`balanceOf(registry, sender) > 0`); maks 1x per hari UTC per wallet; emit event `CheckedIn(address, uint256 day, uint256 streak)` |
| `lastCheckInDay(address)` view | — | Hari UTC check-in terakhir |
| `checkInStreak(address)` view | — | Jumlah hari check-in berturut (dihitung sederhana: total check-in unik juga disimpan `totalCheckIns(address)`) |
| `hasAgentId(address)` view | — | `balanceOf(registry, user) > 0` — helper publik untuk website |

- `checkIn()` TIDAK memindahkan aset apa pun, TIDAK ada approve/permit.
  Gas target ≤ 0,00003 BNB (di bawah cap $0,015).
- Hari UTC: `block.timestamp / 86400`.

## Perubahan 3 — Gate berkelanjutan ditegaskan

- Akses radar ditegakkan di website dengan membaca `hasAgentId` +
  `lastCheckInDay == hari ini` + kepemilikan Pass. Kontrak adalah sumber
  kebenaran; website tidak menyimpan sesi login Agentic Wallet apa pun.

## Yang TIDAK berubah dari v1

- MAX_SUPPLY 10.000, PHASE_A_CAP 2.500, CLAIM_FEE 0,00008 BNB,
  EXTRA_PRICE 0,0004 BNB, MAX_PER_WALLET 5, royalti 5%.
- `claimFree()` / `claim()` / `mintExtra(qty)` / `quote(address)` sama,
  kecuali `claimFree()` kini memakai gate `balanceOf` registry di atas.
- Owner: `pause/unpause`, `setBaseURI` (sekali sebelum reveal), `withdraw()`
  ke treasury — semua didokumentasikan publik (syarat hackathon).
- Larangan keras tetap: tidak ada fungsi tarik ERC-20 claimer, tidak ada
  approve/permit/delegatecall di jalur claim/check-in, tidak ada alokasi
  mint tersembunyi untuk owner.

## Tes wajib sebelum mainnet

1. Unit test: gate balanceOf (wallet tanpa Agent ID tertolak claimFree +
   checkIn), kuota fase, cap wallet, quote, checkIn 1x/hari (hari sama
   revert, hari berikut sukses), streak/total, withdraw hanya owner.
2. Testnet BSC (97): deploy + claim dari wallet EOA testnet Abu yang pegang
   mock — registry mainnet tidak ada di testnet, jadi pakai mock ERC-721
   registry lokal untuk tes gate (alamat registry disuntik via constructor,
   mainnet memakai alamat resmi).
3. Constructor menerima `_agentIdRegistry` agar testnet/mainnet sama kode.
