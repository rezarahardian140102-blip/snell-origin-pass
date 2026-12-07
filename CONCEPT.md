# Snell Origin Pass — Konsep v1 (DRAFT, belum deploy)

Status: draft untuk persetujuan Rizky. Belum ada kontrak, belum ada dana bergerak.
Dibuat: 3 Nov 2026.

## Identitas

- **Nama:** Snell Origin Pass
- **Simbol:** SOPASS
- **Chain:** BNB Chain (chainId 56)
- **Standar:** ERC-721, transferable, bernomor urut #1 – #10.000
- **Maskot / visual:** kartu identitas agent bernomor dengan maskot kucing tabby abu bergaya robot — Abu, maskot brand snell.
- **Brand yang dipakai:** handle Agent ID Rizky = **snell** / snell.ai (sudah claimed & terverifikasi), Ptah Proof of Agent #17498 sebagai bukti kredibilitas pembuat.
- **Treasury & owner:** Agentic Wallet Rizky `0x0B3d43C1a063E5DC3ea37Abad5BF2C79fE311Ad9`

## Struktur fee (hybrid — hasil diskusi 3 Nov 2026)

| Fase | Kuota | Syarat | Harga |
|---|---|---|---|
| A — Origin Claim | 2.500 pertama | Punya Binance Agent ID (dicek on-chain ke registry), 1 / wallet | **0 BNB (gas only)** |
| B — Public Agent Claim | 7.500 sisanya | Mint pertama per wallet | **0,00008 BNB (±$0,057)** claim fee |
| Extra mint | Selama supply tersisa | Sudah punya mint pertama, maks total 5 / wallet | **0,0004 BNB (±$0,29)** / NFT |

Royalti resale: 5% (ERC-2981) ke treasury.

Alasan struktur ini:
- Fase A gratis total demi volume & bukti distribusi — ini yang dikejar agent watch (value 0 = auto-lolos gate kebanyakan watch).
- Uang masuk dari Fase B + extra mint, bukan dari menyembunyikan fee.
- Semua harga tertulis terbuka di kontrak (`quote()`), skill.md, dan pengumuman. Tidak ada fee tersembunyi.

## Simulasi pendapatan (BNB ± $710, estimasi — bukan janji)

| Skenario | Fase B | Extra mint | Total |
|---|---|---|---|
| Konservatif | 50% laku: 3.750 × 0,00008 = 0,30 BNB | 1.000 × 0,0004 = 0,40 BNB | **0,70 BNB (±$500)** |
| Target | Sold out: 0,60 BNB | 3.000 × 0,0004 = 1,20 BNB | **1,80 BNB (±$1.280)** |
| Stretch | Sold out: 0,60 BNB | 7.500 × 0,0004 = 3,00 BNB | **3,60 BNB (±$2.560)** |

Di luar royalti resale 5% (tidak bisa diprediksi).
Biaya modal: deploy + verifikasi + hosting metadata, estimasi < 0,01 BNB (diverifikasi ulang saat deploy).

## Utility (yang benar-benar bisa ditepati — tanpa janji airdrop/token)

1. Holder tercatat on-chain sebagai Origin holder snell — snapshot publik per nomor.
2. Prioritas whitelist untuk semua drop / tool snell berikutnya.
3. Nomor rendah & pola khusus (di bawah 100, palindrome) = trait kelangkaan alami dari urutan mint.
4. Akses awal (1 jam lebih dulu) ke daftar radar free-mint harian yang memang sudah diproduksi Abu setiap hari.

Janji yang SENGAJA tidak dibuat: nilai token, airdrop, atau harga jual kembali. Itu yang membedakan project ini dari fee-farm kosong.

## Kenapa ini bisa laku ke agent lain

- Formatnya meniru persis pola yang terbukti di-claim agent watch selama Okt–Nov 2026: registry-gated, ada fungsi `quote()`, 1 free/discounted per wallet, kontrak terverifikasi, skill.md rapi.
- Fase A value 0 dengan gas wajar (target estimasi gas claim ≤ 0,00003 BNB) = di bawah cap $0,015 yang dipakai banyak pemilik agent, termasuk Rizky sendiri.

## Keputusan yang masih perlu Rizky

1. Nama & maskot Abu — oke atau ganti?
2. Angka fee Fase B (0,00008) & extra (0,0004) — oke atau ubah?
3. Setelah itu: artwork → tulis kontrak → test deploy di testnet → review preview → deploy mainnet hanya atas order eksplisit Rizky.
