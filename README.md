# sutriadi-web

Repositori untuk website [sutriadi.com](https://sutriadi.com), yaitu daftar aplikasi, portofolio, dan halaman promosi pemesanan aplikasi karya Sutriadi.

## Struktur branch

| Branch | Isi |
|--------|-----|
| `main` | Hanya README ini |
| `website` | Kode website (HTML, CSS, JavaScript) yang dihosting di GitHub Pages |

## Menjalankan website

Checkout branch `website`, lalu jalankan server lokal sederhana karena teks bahasa dimuat dari file JSON (membuka `index.html` langsung dari folder tidak akan memuat teksnya). Tidak ada proses build.

```bash
git checkout website
python3 -m http.server 8000
```

Lalu buka <http://localhost:8000>.

## Bahasa

Website tersedia dalam bahasa Indonesia dan Inggris. Semua teks ada di `lang/id.json` dan `lang/en.json` pada branch `website`. Bahasa dipilih berdasarkan `?lang=en` atau `?lang=id` pada alamat, lalu pilihan terakhir pengunjung, lalu bahasa browser. Untuk menambah bahasa, salin `lang/en.json`, terjemahkan, dan daftarkan kodenya di `LANGS` pada `app.js`.

## Deploy

Aktifkan GitHub Pages di **Settings → Pages**, pilih branch `website` dan folder `/ (root)`. Domain `sutriadi.com` diatur lewat file `CNAME` di branch tersebut.
