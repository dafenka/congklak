# Congklak · Dakon Sembilan — paket deploy

Situs statis siap pakai untuk **Cloudflare Pages** di `https://congklak.dafenka.com`.

## Isi paket
Yang tayang hanya isi folder `public/`:
- `index.html` — seluruh game (satu file).
- `vendor/three@0.160.0/` — pustaka 3D, disajikan dari situs sendiri.
- `fonts/` — huruf Gaegu (lisensi SIL OFL, lihat `OFL-Gaegu.txt`).
- `manifest.webmanifest`, `icons/`, `favicon.ico` — bisa dipasang ke layar utama (PWA), di Android tampil layar penuh landscape.
- `sw.js` — service worker: HTML selalu dicek ke jaringan dulu, aset (termasuk pustaka 3D dan huruf) di-cache sehingga game bisa dimainkan offline setelah kunjungan pertama.
- `_headers` — header keamanan dan aturan cache untuk Cloudflare Pages.
- `og-image.jpg` — gambar pratinjau saat tautan dibagikan.
- `robots.txt`, `sitemap.xml`, `404.html`.

## Cara 1 — lewat dashboard (paling mudah)
1. Buka dash.cloudflare.com, lalu **Workers & Pages → Create → Pages → Upload assets**.
2. Beri nama proyek, misalnya `congklak`, lalu unggah **isi folder `public/`** (setelah `node scripts/restore-assets.mjs`). Klik **Deploy site**.
3. Setelah selesai, buka proyeknya → tab **Custom domains → Set up a custom domain** → isi `congklak.dafenka.com` → **Continue → Activate domain**.
   - Jika `dafenka.com` dikelola di akun Cloudflare yang sama, record DNS dibuat otomatis.
   - Jika DNS-nya di tempat lain, tambahkan record `CNAME congklak → <nama-proyek>.pages.dev`.
4. Tunggu status sertifikat SSL menjadi **Active** (biasanya beberapa menit), lalu buka `https://congklak.dafenka.com`.

## Cara 2 — lewat Wrangler (CLI)
```
npx wrangler login
npx wrangler pages project create congklak --production-branch=main
node scripts/restore-assets.mjs
npx wrangler pages deploy public --project-name=congklak --branch=main
```
Lalu pasang custom domain seperti langkah 3 di atas. Lewat cara 1 dan 2, Cloudflare membaca `_headers` sebagai aturan. Kalau berkas itu malah bisa dibuka di `https://congklak.dafenka.com/_headers`, berarti aturannya belum berlaku: unggah ulang dengan salah satu cara di atas.

## Cara 3 — tersambung ke GitHub
Di **Workers & Pages → Create → Pages → Connect to Git**, pilih repo ini, isi build command `node scripts/restore-assets.mjs` dan output directory `public`.

## Merilis versi baru
Unggah ulang ke proyek yang sama. HTML diambil dari jaringan lebih dulu, jadi pengunjung langsung mendapat versi baru.
Jika ada aset lain yang berubah (ikon, gambar, huruf, pustaka 3D), naikkan nama cache di `sw.js` (misalnya `congklak-v3`).

## Catatan
- three.js r160 dan huruf Gaegu disajikan dari situs sendiri, jadi game tidak bergantung pada CDN luar.
- Rekor, lencana, pengaturan, dan simpanan permainan tersimpan di localStorage perangkat masing-masing pemain.

## Aset biner di repo ini
`favicon.ico`, ikon di `icons/`, huruf di `fonts/`, dan `og-image.jpg` tidak disimpan sebagai biner di repo ini, melainkan base64 di folder `assets-src/` — jalur unggah yang dipakai untuk mengisi repo hanya menerima berkas teks. Setelah mengkloning, kembalikan berkas aslinya ke `public/` sekali dengan `node scripts/restore-assets.mjs`. Situs yang live menyajikan berkas asli; penyimpanan base64 ini hanya soal repo.
