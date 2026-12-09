# Snell Origin Pass — Deploy Result

> Run: 9 Des 2026 ~07:58–08:05 WIB (atas tap Rizky "Kerjakan aja semuanya").
> **STATUS: DEPLOY TIDAK TERJADI.** Jalur signing via Binance Agentic Wallet
> terbukti tidak bisa membuat kontrak. Tidak ada kontrak SOPASS yang terdeploy.
> Satu-satunya efek on-chain: 1 tx no-op yang membakar 0,0000263 BNB (detail §3).

## 1. Cek pra-deploy (runbook §4) — SEMUA LULUS

| Cek | Hasil |
|---|---|
| §4.1 `balanceOf(0x0B3d43C1a063E5DC3ea37Abad5BF2C79fE311Ad9)` di registry `0x60B9262456dE011F7d15a54CdD8c48bAaa8B022F` (chain 56) | **1** (> 0 ✓) |
| §4.2 Sourcify v2 registry (alamat lowercase `0x60b9262456de011f7d15a54cdd8c48baaa8b022f`) | `match: exact_match`; ABI memuat `balanceOf(address) → uint256` (view) persis ✓ |
| Registry punya code di mainnet | Ya (bytecode terkonfirmasi via `eth_getCode`) ✓ |
| §4.3 Saldo BNB deployer | 0,00174260272796631 BNB; gas price live 0,05 gwei → estimasi deploy 2.196.064 gas ≈ 0,00011 BNB → tertutup 15,9× ✓ |
| §4.4 `npx hardhat compile --force` + `npm test` | Compile bersih (19 file); **20/20 tes PASS** ✓ |
| Sesi baw | CONNECTED; Developer Mode `enabled: true` (berlaku s/d 9 Des 10:50 WIB) ✓ |

Argumen konstruktor yang disiapkan:
- `baseURI` = `https://rezarahardian140102-blip.github.io/snell-origin-pass/metadata/` (final, terverifikasi live — lihat BASEURI_READY.md)
- `registry` = `0x60B9262456dE011F7d15a54CdD8c48bAaa8B022F`
- Init code: 10.665 byte (creation bytecode 10.473 byte, cocok runbook §1).

## 2. Percobaan deploy via baw contract-call

`baw contract-call preview` dengan `--to 0x0000000000000000000000000000000000000000`
dan `--inputData` = init code: preview SUKSES (requestId
`027cef84e9cb4c3b82eb49b2873b10de`, simulationCode `000000000`, tanpa risk flag,
requireConfirmation=false). `execute` mengembalikan status `BROADCASTED`:

- **Tx hash: `0xe4c369c8a614c61f3d63363c3caaa7e091fd6e09b16d2ba1dc27eec4b554573a`**
- orderId: `26120900002187211288`

## 3. Bukti tx itu BUKAN deploy (no-op ke alamat nol)

| Bukti | Nilai |
|---|---|
| Receipt `contractAddress` | `null` |
| Receipt `to` | `0x0000000000000000000000000000000000000000`, logs kosong, status 0x1 |
| `gasUsed` | 432.510 — mustahil untuk CREATE kontrak ini (deposit kode runtime 9.186 byte saja = 1.837.200 gas) |
| Alamat CREATE untuk (deployer, nonce 1004) = `0x87754EcB3119Ef692eDE67dA381c1460128C931F` | `eth_getCode` = `0x` (kosong — tidak ada kontrak) |
| Biaya terbuang | 432.510 × 0,060846067 gwei ≈ **0,0000263 BNB** (saldo 0,0017426 → 0,0017163 BNB) |

Kesimpulan: backend Binance memperlakukan panggilan ke alamat nol sebagai
panggilan biasa (selalu sukses), bukan pembuatan kontrak. Preview tanpa `--to`
ditolak persis: `"to is required for EVM contract-call"`. CLI baw (v1.12.0)
tidak punya perintah deploy/creation apa pun. **Deploy dari Agentic Wallet via
baw tidak mungkin dengan tooling saat ini.**

Jalur CREATE2 proxy generik (mis. proxy Arachnid) DITOLAK sebagai alternatif:
konstruktor memakai `Ownable(msg.sender)` — owner akan menjadi kontrak proxy
(bukan wallet Rizky) dan proxy tidak bisa memanggil `transferOwnership`, jadi
`withdraw()`/`pause()`/`setPhase()` akan terkunci permanen dan fee Fase B
tertahan di kontrak selamanya.

## 4. Jalur alternatif yang diusulkan (butuh tap Rizky baru)

**Opsi A (direkomendasikan):** deploy via script runbook §5 persis
(`npx hardhat run scripts/deploy.js --network bsc`) dari EOA baru sekali pakai,
lalu EOA itu memanggil `transferOwnership(0x0B3d43C1a063E5DC3ea37Abad5BF2C79fE311Ad9)`.
Keadaan akhir identik dengan spec: owner = Agentic Wallet, TREASURY =
Agentic Wallet (hardcoded), baseURI + registry sesuai §2 runbook.
Kebutuhan: EOA didanai ±0,0005 BNB dari Agentic Wallet via `wallet send`.
Risiko blocker: `wallet send` ke penerima baru bisa kena error 351703 (alamat
harus ada di address book aplikasi Binance Rizky — langkah di HP Rizky).
Catatan jujur: alamat pengirim tx deploy di explorer akan tercatat EOA
sekali-pakai itu, bukan Agentic Wallet (owner on-chain tetap Agentic Wallet).

**Opsi B:** kontrak factory custom (deploy + transferOwnership atomik,
dipanggil dari Agentic Wallet via contract-call). Lebih banyak kode custom
belum teruji + blocker pendanaan EOA yang sama untuk deploy factory-nya.
Tidak direkomendasikan.

## 5. Persiapan Opsi A selesai 9 Des ~10:22 WIB (riset proaktif)

- EOA sekali-pakai sudah dibuat + terverifikasi (key → alamat cocok, mnemonic → alamat sama):
  `0xfD75b9eB82081B447F76b3c91B0862797dED4C50`
- Key HANYA di `~/workspace/.snell-origin-pass/deployer-eoa.json` (600) — JANGAN tampilkan/dikirim.
- Sisa langkah saat tap Rizky: (1) Rizky tambahkan alamat EOA di address book aplikasi Binance (antisipasi blokir 351703); (2) `wallet send` ±0,0005 BNB Agentic Wallet → EOA; (3) `npx hardhat run scripts/deploy.js --network bsc` dengan `DEPLOYER_PRIVATE_KEY` dari file itu + `BASE_URI` final; (4) `transferOwnership` ke Agentic Wallet; (5) verifikasi Sourcify + baca balik on-chain.

## 6. Yang belum dilakukan (menunggu deploy berhasil)

- Verifikasi Sourcify v2 kontrak SOPASS (belum ada kontraknya).
- Baca balik on-chain (owner/TREASURY/registry/tokenURI(1)/phase caps).
- Koreksi `skill.md` (`identityOf()` → `balanceOf()`) + isi alamat kontrak +
  push — sesuai catatan runbook §8/§9 langkah ini dilakukan saat mengisi
  alamat kontrak setelah deploy, jadi ditunda agar paket vetting tidak setengah jadi.
- Paket vetting ke Sweety/iyop — dipegang agen utama.

## 7. EKSEKUSI OPSI A — DEPLOY BERHASIL (9 Des 2026 ~11:47–13:20 WIB)

Atas tap Rizky "Gas Opsi A — deploy via EOA sekali pakai" (11:31 WIB) dan
konfirmasi address book (11:44 WIB).

**Pendanaan:** `wallet send` 0,0005 BNB Agentic Wallet → EOA deployer,
tx `0xaa5de1f9d4d3619f116b508a20a552a676d25fe10acd39722aabde04c2c11541`
(status 0x1, terverifikasi 2 RPC; percobaan pertama kena blokir 351703
sebelum alamat masuk address book, tanpa dana bergerak).

**Deploy:** `npx hardhat run scripts/deploy.js --network bsc` dari EOA
sekali-pakai `0xfD75b9eB82081B447F76b3c91B0862797dED4C50`, `BASE_URI` final.
Tx deploy sempat tampak gagal dari sisi klien (RPC publicnode menolak
request arsip di tengah `waitForDeployment`), tetapi tx-nya SUDAH
terbroadcast — dibuktikan dari nonce EOA = 1, saldo turun persis sebesar
fee deploy, dan scan blok penuh jendela funding→transfer.

| Item | Nilai |
|---|---|
| **Alamat kontrak SOPASS** | **`0x8d537EC9b43Da7cAe47BeFDCB7CF837162EF215f`** |
| Tx deploy | `0x225772e65664f1c9d9a6facd435d29797cd6c9e685c0c5676fc4d176835fb1b1` |
| Blok deploy | 138277172 |
| Receipt | status 0x1, contractAddress cocok, gasUsed 2.263.654 @ 0,05 gwei = **0,0001131827 BNB** |
| Tx transferOwnership | `0x00f6bb16a0ecf0c4c043d2fc6a799bb56fbef89a50b456bcd0829439980e3aa8` (blok 138277782, status 1, gasUsed 28.700) |
| Sisa saldo EOA | 0,0003851670498278 BNB |

**Baca-balik on-chain (semua cocok spec):**

| Getter | Nilai |
|---|---|
| `name()` | Snell Origin Pass |
| `symbol()` | SOPASS |
| `owner()` | `0x0B3d43C1a063E5DC3ea37Abad5BF2C79fE311Ad9` (Agentic Wallet ✓) |
| `TREASURY()` | `0x0B3d43C1a063E5DC3ea37Abad5BF2C79fE311Ad9` ✓ |
| `agentIdRegistry()` | `0x60B9262456dE011F7d15a54CdD8c48bAaa8B022F` ✓ |
| `tokenURI(1)` | `https://rezarahardian140102-blip.github.io/snell-origin-pass/metadata/1.json` ✓ |
| `PHASE_A_CAP()` / `MAX_SUPPLY()` | 2500 / 10000 ✓ |
| `CLAIM_FEE()` / `EXTRA_PRICE()` / `MAX_PER_WALLET()` | 0,00008 BNB / 0,0004 BNB / 5 ✓ |
| `quote(Agentic Wallet)` | 0 (Fase A gratis) ✓ |
| `baseURI()` | Tidak ada getter publik (revert) — baseURI dibuktikan lewat `tokenURI(1)` |

**Sourcify v2: `exact_match`** (creation + runtime), matchId 61304638,
verifiedAt 2026-12-09T06:19:52Z, verificationId job
`75ed6785-3c67-470e-9124-08bc00e24ee2`. (Job pertama gagal karena
`compilerVersion` dikirim sebagai `0.8.24`; lolos setelah dikirim persis
`v0.8.24+commit.e11b9ed9`.)

**Catatan organik:** dalam ±10 menit setelah deploy, 6 wallet eksternal
berbeda sudah claim Fase A (token 1–6 terisi; `totalMinted` = 6 pada
±12:05 WIB, naik ke **8** pada cek final ±13:21 WIB) — pemegang Agent ID
pihak ketiga, bukan wallet kita.

**skill.md:** alamat kontrak diisi + langkah 1 dikoreksi
`identityOf()` → `balanceOf(address)` pada registry; commit + push ke
repo publik pada run yang sama.

**Sisa untuk agen utama:** submit hackathon (deadline 9 Des 15:00 WIB) +
paket vetting ke Sweety/iyop (alamat kontrak + repo + skill.md).
