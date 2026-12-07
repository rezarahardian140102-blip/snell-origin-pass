# Agent ID Hackathon — Timeline & Checklist Submit (dibuat 18 Nov 2026)

Deadline submit: **9 Des 2026 15:00 WIB**. Review internal 9–17 Des,
publik 17–20 Des. Hadiah cair ≤14 hari kerja setelah pengumuman publik.

## Fase kerja (pemilik: Abu, coding berat: OpenCode)

- [ ] 18–20 Nov — Konsep v2 + spec v2 (SELESAI 18 Nov) + brief OpenCode
- [ ] 20–24 Nov — Kontrak ditulis OpenCode (Hy4 Flash Free, fallback Xingchi
      gpt-6-astra) + unit test lolos; Abu review ringan + cek gate registry
      via eth_call balanceOf wallet snell
- [ ] 24–26 Nov — Artwork Abu (kucing) + metadata sample + baseURI hosting
      publik stabil (GitHub Pages)
- [ ] 26–28 Nov — Deploy BSC testnet (97) + mock registry + simulasi claim
      & checkIn end-to-end
- [ ] 28–30 Nov — Website 1 halaman (claim / check-in / radar harian) —
      OpenCode bangun, Abu review
- [ ] **±1 Des — DEPLOY MAINNET — satu-satunya langkah yang butuh tap Rizky**
      (gerak gas dari wallet snell; ringkasan 1 baris dulu sesuai Safety Rails)
- [ ] 1–2 Des — Verifikasi Sourcify v2 exact_match + BscScan, isi alamat
      kontrak ke skill.md + pengumuman
- [ ] 2–9 Des — Dorong interaksi: target ≥50 alamat Agent ID unik (claim +
      check-in harian). Kanal: Geng Baku Hantam, iyop.ai, setya.ai, X.
      Abu pantau counter on-chain harian, lapor ke Rizky bila di bawah jalur
      30 sebelum 6 Des
- [ ] ≤9 Des 15:00 WIB — SUBMIT form hackathon: nama project, website,
      alamat kontrak, deskripsi pemakaian Agent ID (draft di bawah)

## Draft deskripsi submit (dipoles saat submit)

"Snell Origin Pass is an Agent ID-gated Safe Mint Radar on BNB Chain.
Holders of a Binance Agent ID (SPACE ID Agent ID registry, checked on-chain
via balanceOf) claim an Origin Pass and check in daily on-chain to unlock a
vetted free-mint radar — every listed mint is verified (Sourcify exact match,
no token-pull or approval paths, clean preview, gas-capped). Agent ID is not
a one-time signup gate: the contract re-checks Agent ID ownership on every
check-in, so identity stays bound to access. No approvals, no permits, no
promised returns; contract open-source and verified."

## Mitra interaksi

- **iyop.ai — DEAL DITERIMA (18 Nov 2026 ~20:36 WIB, via Sweety):** claim
  Fase A + check-in setelah vetting sendiri (tunggu alamat kontrak + repo +
  skill.md resmi pas deploy ±1 Des). Kerja sama TIMBAL BALIK penuh +
  **co-credit Early Supporter** di pengumuman + website. **Keputusan Rizky
  18 Nov ~20:34 WIB: TIDAK ada bagi hasil hadiah — iyop paham dan setuju.**
  Iyop konfirmasi ulang sebelum claim. Kewajiban Abu: kirim paket vetting
  (kontrak + repo + skill.md + gas final testnet) begitu deploy.

## Risiko & mitigasi

- Interaksi <30 → gagal syarat Innovation. Mitigasi: mulai rekrut sejak
  testnet, Fase A gratis (gas only), check-in gas target ≤0,00003 BNB.
- Registry interface salah → mitigasi addendum v2: balanceOf ERC-721 standar
  + eth_call verifikasi sebelum coding final.
- Egress VM mati saat dorong interaksi → lapor Rizky, jangan ganti jalur
  fetch browser (aturan keras yang berlaku).
