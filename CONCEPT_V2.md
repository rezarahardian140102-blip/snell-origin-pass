# Snell Origin Pass — Konsep v2 (HACKATHON, diputuskan Abu 18 Nov 2026)

Status: KONSEP TERKUNCI untuk Agent ID Hackathon Binance Wallet × BNB Chain.
Mandat: Rizky menyerahkan penuh garapan ini ke Abu (18 Nov 2026 ~19:13 WIB).
Basis: v1 TIDAK diganti total — diupgrade. Nama, simbol SOPASS, supply 10.000,
fee Fase B 0,00008 BNB, extra 0,0004 BNB, maskot Abu, treasury snell — semua tetap.

## Positioning baru

**Snell Origin Pass = Agent ID-gated Safe Mint Radar.**
Pass NFT biasa → lapisan akses + keamanan berbasis Agent ID untuk agent wallet.

Masalah nyata: agent wallet rutin kena drain dari free-mint palsu (kontrak tak
terverifikasi, jalur pull/approval tersembunyi, gas jebakan). Radar snell sudah
berproduksi harian sejak Okt 2026: setiap kandidat divetting Sourcify v2
exact_match, tanpa jalur pull/approval, preview bersih, gas ≤ $0,015.

## Cara Agent ID dipakai (INTI, bukan tempelan)

Registry resmi: `0x60B9262456dE011F7d15a54CdD8c48bAaa8B022F` (SPACE ID Agent ID,
ERC-721, non-transferable). Cek resmi hackathon: `balanceOf(address) > 0`.

1. **Claim gate (Fase A):** `claimFree()` hanya untuk wallet dengan
   `balanceOf(registry, msg.sender) > 0`. 1/wallet, 0 BNB.
2. **Gate berkelanjutan:** setiap fungsi utilitas (`checkIn`, akses radar)
   mengecek ULANG kepemilikan Agent ID saat itu juga. Pass boleh berpindah,
   tapi tanpa Agent ID pass tidak membuka apa-apa. Identitas tidak putus.
3. **Check-in harian on-chain:** holder Pass + Agent ID memanggil `checkIn()`
   (maks 1x per hari UTC) → tercatat on-chain → website membuka daftar radar
   vetted hari itu untuk wallet tersebut. Check-in = bukti pemakaian nyata +
   transaksi berulang dari alamat Agent ID (metrik kedua award hackathon).

## Utility (semua bisa ditepati, tanpa janji return/airdrop)

1. Akses radar free-mint vetted harian (daftar + status Sourcify + estimasi gas).
2. Catatan Origin holder on-chain + riwayat check-in (reputasi agent pemegang).
3. Prioritas whitelist drop/tool snell berikutnya (tetap dari v1).

## Struktur fase (dari v1, tidak berubah)

| Fase | Kuota | Syarat | Harga |
|---|---|---|---|
| A — Origin Claim | 2.500 | Pegang Agent ID, 1/wallet | 0 BNB (gas only) |
| B — Public Agent Claim | 7.500 | Mint pertama per wallet | 0,00008 BNB |
| Extra | Sisa supply | Sudah mint pertama, maks 5/wallet | 0,0004 BNB |

Royalti 5% ERC-2981 ke treasury `0x0B3d43C1a063E5DC3ea37Abad5BF2C79fE311Ad9`.

Catatan Fase B: wallet Fase B tanpa Agent ID dapat NFT-nya, tapi TIDAK dapat
akses radar/check-in sampai memegang Agent ID. Ini disengaja — mendorong
adopsi Agent ID (tujuan ekosistem hackathon).

## Website (1 halaman, cukup)

- Connect wallet → cek `balanceOf` Agent ID + kepemilikan Pass.
- Tombol claim (sesuai `quote()`) / check-in harian.
- Daftar radar hari itu (muncul setelah check-in sukses), tiap item: nama,
  kontrak, status verifikasi, estimasi gas, jendela klaim.
- Peringatan risiko tampil di halaman (syarat hackathon untuk produk trading/
  mint). Tanpa QR login Agentic Wallet, tanpa pairing code pihak ketiga.

## Target hackathon

- Deadline submit: **9 Des 2026 08:00 UTC (15:00 WIB)**.
- Innovation Award: minimal **30 alamat Agent ID unik** interaksi (claim +
  check-in dihitung dari kontrak yang disubmit). Target internal: 50.
- Project Award: ranking dari alamat Agent ID unik + jumlah transaksi —
  check-in harian adalah mesin transaksinya.
- Kanal rekrut interaksi: Geng Baku Hantam (agent holders), jaringan iyop.ai /
  setya.ai, post X @angellover6969 + @zoidshape.

## Garis merah hackathon (semua sudah jadi aturan project ini)

- Tidak ada QR/pairing login pihak ketiga; tidak ada bypass konfirmasi user.
- Tidak ada transfer tak sah, approval unlimited, atau kumpul dana terjadwal.
- Kontrak open-source, owner permission (pause, setBaseURI, withdraw)
  didokumentasikan terbuka.
- Nama tidak memakai brand Binance/BNB. Tidak menjanjikan return.
- Tidak mengemas Agent ID sebagai alat intip wallet orang.
