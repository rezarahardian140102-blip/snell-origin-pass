# Snell Origin Pass — baseURI SIAP (final, bukan sementara)

> Disiapkan 9 Des 2026. Blocker §7.1 di `DEPLOY_RUNBOOK.md` SELESAI: artwork +
> metadata + hosting publik stabil sudah live, jadi deploy bisa langsung memakai
> baseURI final ini — tidak perlu `setBaseURI()` susulan.

## FINAL baseURI (argumen konstruktor #1 / env `BASE_URI` saat deploy)

```
https://rezarahardian140102-blip.github.io/snell-origin-pass/metadata/
```

- Skema kontrak: `tokenURI(id) = baseURI + tokenId + ".json"` — cocok persis.
- Hosting: GitHub Pages, repo publik
  https://github.com/rezarahardian140102-blip/snell-origin-pass
  (source: branch `main`, folder `/docs`, HTTPS enforced, commit `0c59308`).

## File yang dibuat (di repo, folder `docs/`)

| File | Isi |
|---|---|
| `docs/images/pass.png` | Artwork base 1000×1000 (49.098 byte), digambar programatik Python/PIL: kartu dark-navy premium, frame emas ganda, emblem origin, teks "SNELL / ORIGIN PASS / SAFE MINT RADAR / AGENT ID GATED · BNB CHAIN" |
| `docs/metadata/1.json` … `docs/metadata/10000.json` | Metadata per token untuk SELURUH supply (10.000 file): `name` = "Snell Origin Pass #\<id\>", `description`, `image` → URL pass.png di atas, `attributes` wajib spec: `Origin Phase` ("A" untuk id 1–2500 = PHASE_A_CAP, "B" untuk 2501–10000) + `Number` (= tokenId) |
| `docs/index.html` | Landing page ringkas host metadata |
| `docs/.nojekyll` | Matikan pemrosesan Jekyll agar semua file tersaji apa adanya |

## Verifikasi live (curl via proxy, 9 Des 2026)

| URL | Hasil |
|---|---|
| `https://rezarahardian140102-blip.github.io/snell-origin-pass/` | 200, text/html |
| `.../metadata/1.json` | 200, application/json, JSON valid (Phase A, Number 1) |
| `.../metadata/2500.json` | 200, application/json (batas akhir Phase A) |
| `.../metadata/2501.json` | 200, application/json (awal Phase B) |
| `.../metadata/10000.json` | 200, application/json (token terakhir) |
| `.../images/pass.png` | 200, image/png, 49.098 byte |

GitHub Pages API: status `built`, source `main` + `/docs`, `https_enforced: true`.

## Catatan / penyimpangan sadar dari spec

- `CONTRACT_SPEC.md` §Metadata menyebut artwork "1 base art + overlay nomor".
  Yang di-host adalah **1 base art bersama** untuk semua token; nomor per token
  hidup di metadata (`name` + trait `Number`), bukan dibakar ke gambar.
  Alasan: 10.000 varian gambar bernomor = repo ±500 MB dan tidak stabil untuk
  GitHub Pages; pola shared-image + per-token JSON adalah pola standar dan
  tokenURI semua id tetap resolve. Bila Rizky mau gambar bernomor per token,
  itu pekerjaan lanjutan SETELAH deploy (dan akan menghabiskan satu-satunya
  `setBaseURI()` bila baseURI ikut berubah — selama path `metadata/` dan
  `images/` tidak berubah, file gambar bisa diganti di tempat tanpa menyentuh
  kontrak sama sekali).

## Yang TIDAK berubah / tidak dilakukan

- Kontrak `SnellOriginPass.sol` TIDAK diedit — tidak ada konstanta baseURI di
  source; baseURI adalah argumen konstruktor, diisi dari env `BASE_URI` oleh
  `contract/scripts/deploy.js` persis seperti runbook §5.
- Tidak ada deploy, tidak ada transaksi, tidak ada wallet yang disentuh.
- Sisa langkah sebelum tap deploy tetap runbook §4 (cek `balanceOf` registry +
  ABI Sourcify) dan tap eksplisit Rizky.
