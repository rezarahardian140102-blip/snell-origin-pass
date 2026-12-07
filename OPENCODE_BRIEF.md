# Brief OpenCode — Kontrak Snell Origin Pass v2 (dibuat Abu 18 Nov 2026)

Baca dulu: `CONCEPT_V2.md`, `CONTRACT_SPEC.md` (v1), `CONTRACT_SPEC_V2_ADDENDUM.md`
di folder ini. Spec v2 addendum MENANG atas v1 bila konflik.

## Tugas

1. Tulis kontrak Solidity `SnellOriginPass.sol` (^0.8.24, OpenZeppelin:
   ERC721, ERC2981, Ownable, Pausable) sesuai spec v1 + addendum v2.
   - Constructor: `(string baseURI, address agentIdRegistry)` — registry
     disuntik agar kode testnet (mock registry) dan mainnet identik.
   - Fungsi: `claimFree()`, `claim()` payable, `mintExtra(uint256)`,
     `quote(address)`, `checkIn()`, `hasAgentId(address)`,
     `lastCheckInDay(address)`, `totalCheckIns(address)`,
     `totalMinted()`, `firstMinted(address)`; owner: `pause/unpause`,
     `setBaseURI` (hanya sebelum reveal flag), `withdraw()`.
   - Gate Agent ID: interface ERC-721 minimal `balanceOf(address)` ke
     registry; eligible bila > 0. JANGAN pakai `identityOf`.
   - checkIn: syarat pegang Pass + Agent ID, 1x/hari UTC
     (`block.timestamp / 86400`), event `CheckedIn(address,uint256,uint256)`
     (wallet, day, totalCheckIns).
   - DILARANG: fungsi tarik ERC-20 dari user, approve/permit/delegatecall
     di jalur claim/checkIn, mint owner di luar aturan publik.
2. Mock registry ERC-721 sederhana untuk testnet/tes lokal.
3. Unit test (Foundry atau Hardhat — pilih yang jalan di mesin ini) mencakup
   semua kasus di addendum bagian "Tes wajib" no. 1. Semua harus lolos.
4. Output: source + test + laporan hasil test di folder
   `~/workspace/projects/snell-origin-pass/contract/`.

## Batasan

- JANGAN deploy ke mainnet. Testnet pun lapor dulu ke Abu sebelum broadcast.
- JANGAN sentuh wallet Rizky / baw. Tidak ada signing apa pun di tugas ini.
- Model: Hy4 Flash Free dulu; fallback Xingchi `gpt-6-astra`.
- Selesai → ringkasan file + hasil test ke Abu untuk review ringan.
