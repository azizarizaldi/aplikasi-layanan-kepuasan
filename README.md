# aplikasi-layanan-kepuasan
Aplikasi Survei Kepuasan Layanan (SKM) MAN 1 Magelang.

## Status: Fase 1 — Demo

Vue 3 + Vite, tanpa server. Data disimpan di browser (localStorage) dan otomatis diisi data contoh ±12 bulan.
Semua akses data lewat [src/services/repo.js](src/services/repo.js) → Fase 2 cukup mengganti adapter ke API/database.

### Menjalankan

```bash
npm install
npm run dev       # mode pengembangan → buka URL yang tampil
npm run build     # hasil statis di dist/ (bisa di-hosting di mana saja / server lokal)
npm run preview   # coba hasil build
```

### Halaman

| URL | Isi |
|---|---|
| `#/` | Layar sambut kiosk (tablet loket) |
| `#/survei` | Survei: pilih layanan → data singkat → 9 unsur (emoji) → saran |
| `#/s/L04` | Survei langsung 1 layanan (untuk QR code di loket, tanpa auto-reset) |
| `#/layanan` | Info standar pelayanan 29 layanan |
| `#/maklumat` | Maklumat pelayanan, prioritas kelompok rentan, kompensasi |
| `#/admin` | Panel admin: dashboard, kepuasan per layanan, hasil, saran, laporan IKM, data layanan, pertanyaan, pengaturan |

### Akun demo

| Peran | Username / password | Akses |
|---|---|---|
| Super Admin | `admin` / `admin123` | Semua menu |
| Pimpinan | `kepala` / `kepala123` | Semua unit, hanya lihat |
| Admin Unit TU | `tu` / `tu123` | Data layanan TU saja |
| Admin Unit Kesiswaan | `kesiswaan` / `kesiswaan123` | Data layanan Kesiswaan saja |

Akun demo hanya untuk Fase 1 (login di sisi browser). Data demo bisa dikembalikan lewat **Pengaturan → Kembalikan ke data contoh awal**.

### Perhitungan

IKM sesuai PermenPAN-RB No. 14 Tahun 2017 ([src/services/ikm.js](src/services/ikm.js)): NRR per unsur × 1/9, dijumlah, × 25.
Mutu A/B = **puas**, C/D = **tidak puas**. Per responden: puas bila rata-rata jawaban ≥ 3,0644 (setara mutu B).

## Dokumen

- [Kerangka aplikasi](docs/KERANGKA-APLIKASI.md): fitur, alur, sitemap, model data, strategi offline
- [Gambaran aplikasi (ringkas, untuk Kepala Madrasah)](docs/gambaran-aplikasi/index.html): kerangka, tampilan, dan fungsi aplikasi. Versi PDF: [Gambaran-Aplikasi-Survei-Kepuasan-MAN1-Magelang.pdf](docs/gambaran-aplikasi/Gambaran-Aplikasi-Survei-Kepuasan-MAN1-Magelang.pdf)
- [Proposal pengajuan](docs/proposal/index.html): buka di browser, klik **Cetak / Simpan PDF** untuk jadi PDF A4
