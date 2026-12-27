# OezyLabs

Web app bergaya Windows 95 untuk mencoba banyak REST API dalam satu tempat. Situs statis (HTML + JS), tanpa server.

## Deploy ke GitHub Pages
1. Buat repo baru di GitHub, lalu upload semua file di folder ini (termasuk `.github/workflows/pages.yml`).
2. Buka Settings, lalu Pages, lalu Source: **GitHub Actions**.
3. Push ke branch `main`. Alamat situs muncul di tab Actions setelah workflow selesai.

## ApiKey
Diisi lewat tombol Pengaturan di app dan disimpan di localStorage browser masing-masing. Jangan menaruh key di kode, karena repo Pages bersifat publik.

## Menambah endpoint
- Lewat app: tombol Tambah Endpoint (tersimpan di browser).
- Permanen: tambahkan baris di `catalog.js` dengan format `[provider, kategori, nama, path, 'param1,param2', deskripsi]`.

## Jika muncul "Gagal terhubung"
Biasanya server API memblokir akses langsung dari browser (CORS). Isi Proxy CORS di Pengaturan, misalnya Cloudflare Worker milikmu sendiri.

## Catatan
- `keys.js` berisi apiKey bawaan. Repo ini publik, jadi siapa pun bisa membacanya.
- `logo.png` dipakai sebagai ikon dan `qris.jpg` untuk donasi.
- Beberapa apiKey cadangan per provider ditulis dipisah tanda `|`. Otomatis berpindah saat kena limit.
- `scripts/scan.py` memindai dokumentasi API setiap hari (GitHub Actions) dan menulis `catalog.generated.js` serta `scan-report.json`.

## Tampilan
- Layar lebar (>= 900px) memakai tampilan desktop berjendela (`desktop.css`, `desktop.js`). Layar HP memakai tampilan satu kolom.
- Situs ini statis, jadi bisa dideploy ke GitHub Pages maupun Vercel tanpa build.

## Aset pihak ketiga
- [98.css](https://github.com/jdan/98.css) (MIT), lihat `vendor/98/LICENSE`.
- Font dari Windows 95 UI Kit oleh Themesberg (MIT), lihat `vendor/w95/LICENSE`.
