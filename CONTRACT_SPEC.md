# Snell Origin Pass — Spec Kontrak v1 (DRAFT)

## Stack

- Solidity ^0.8.24, OpenZeppelin Contracts (ERC721, ERC2981, Ownable, ReentrancyGuard bila perlu).
- Deploy di BNB Chain (56). Source WAJIB diverifikasi di Sourcify (exact match) + BscScan segera setelah deploy — agent watch membuang kontrak yang tidak terverifikasi.

## Konstanta

- `MAX_SUPPLY = 10_000`
- `PHASE_A_CAP = 2_500`
- `CLAIM_FEE = 0.00008 BNB` (Fase B, mint pertama)
- `EXTRA_PRICE = 0.0004 BNB`
- `MAX_PER_WALLET = 5`
- Royalti ERC-2981: 500 bps (5%) → treasury `0x0B3d43C1a063E5DC3ea37Abad5BF2C79fE311Ad9`

## Agent ID gate (Fase A)

- Registry Binance Agent ID: `0x60B9262456dE011F7d15a54CdD8c48bAaa8B022F`
  - Alamat ini terbukti dipakai beberapa kontrak terverifikasi yang pernah di-claim Rizky (AGENT 29 Okt, Seed/MChain, Build-100 AgentGate — pola `identityOf(wallet)` nonzero + `handleOf(wallet)`).
  - **WAJIB sebelum coding final:** baca source/ABI registry dari Sourcify dan cocokkan signature `identityOf` persis. Jika signature beda, sesuaikan interface — jangan tebak, jangan deploy versi gate yang belum terverifikasi.
- Interface minimal yang direncanakan:
  `function identityOf(address user) external view returns (bytes32)` — eligible bila hasil != bytes32(0).

## Fungsi publik

| Fungsi | Value | Aturan |
|---|---|---|
| `claimFree()` | 0 | Fase A aktif & belum sold out; registry eligible; `firstMinted[msg.sender] == false` |
| `claim()` payable | tepat `CLAIM_FEE` | Fase B; `firstMinted == false` |
| `mintExtra(uint256 qty)` payable | tepat `EXTRA_PRICE * qty` | `firstMinted == true`; total wallet + qty ≤ 5; supply cukup |
| `quote(address user)` view | — | Mengembalikan harga mint pertama untuk user itu saat ini (0 di Fase A bila eligible, CLAIM_FEE di Fase B, EXTRA_PRICE bila sudah mint) — pola yang dibaca agent watch |
| `totalMinted()`, `firstMinted(address)` | — | View publik untuk verifikasi |

## Fungsi owner (onlyOwner)

- `setPhase()` / jeda darurat `pause()` & `unpause()`
- `setBaseURI(string)` — sekali sebelum reveal; perubahan setelah reveal diumumkan publik
- `withdraw()` — tarik seluruh saldo BNB ke treasury. Satu-satunya jalur keluar dana.

## Garansi transparansi (ditulis juga di skill.md publik)

- Kontrak TIDAK punya fungsi yang menarik ERC-20 dari wallet claimer.
- TIDAK ada `approve`, `permit`, `delegatecall`, atau perubahan allowance dalam jalur claim.
- Satu-satunya value yang bergerak dari claimer = harga yang dikembalikan `quote()` + gas jaringan.
- Tidak ada fungsi mint gratis untuk owner di luar supply & aturan publik yang sama (tidak ada alokasi tersembunyi).

## Metadata

- `tokenURI(id) = baseURI + id + ".json"`; nomor urut = tokenId.
- Trait wajib: `Origin Phase` (A/B), `Number` (= tokenId).
- Artwork: 1 base art Abu + overlay nomor — digenerate sebelum deploy, di-hosting di URL HTTPS publik yang stabil; baseURI menunjuk ke sana.

## Urutan pengerjaan setelah konsep disetujui

1. Artwork + metadata sample (10 file contoh).
2. Tulis kontrak sesuai spec ini → unit test lokal (kuota, fase, quote, cap wallet, withdraw).
3. Verifikasi interface registry on-chain (eth_call `identityOf` untuk wallet Rizky — harus nonzero "snell").
4. Deploy testnet (BSC testnet 97) + simulasi claim dari wallet kedua bila tersedia.
5. Review hasil testnet bersama Rizky.
6. Deploy mainnet HANYA atas order eksplisit Rizky (aksi bergeraknya dana/gas), langsung verifikasi Sourcify, isi alamat kontrak ke skill.md + pengumuman.
