# Rencana Integrasi Survei Kepuasan (SKM) ke Griya

> Status: tahap 1–4 dan 6 selesai dikoding dan diuji di database sementara (18 Des 2026). Belum di-commit, belum dirilis. Sisa pekerjaan ada di bagian 9. Nilai IKM di admin dan pertanyaan tambahan ada di bagian 10.
> Repo yang diubah: `griya-backend` dan `griya-frontend`. Repo ini tetap jadi demo dan acuan alur serta rumus; tampilannya mengikuti Griya.
> Aplikasi berjalan full online (sudah disetujui pihak sekolah).

## 1. Hasil akhir

| Siapa | Bisa apa | Di mana |
|---|---|---|
| Admin Griya (`admin`) | Mengaktifkan/menonaktifkan SKM per sekolah, menyalin dan mengganti link | Menu baru "Survei Kepuasan" |
| Kepala sekolah (`headmaster`) | Dashboard, kepuasan per layanan, hasil, saran, laporan IKM, data layanan, pertanyaan, pengaturan, link & QR | Menu baru "Survei Kepuasan", hanya muncul jika sekolahnya aktif |
| Admin sekolah (`admin_school`) — **usulan, lihat 2.5** | Data layanan, pertanyaan, pengaturan kiosk, tindak lanjut saran, link & QR. Tanpa dashboard, nilai IKM, hasil, dan laporan | Menu baru "Survei Kepuasan", hanya muncul jika sekolahnya aktif |
| Responden | Mengisi survei dan melihat info layanan, tanpa login | `/#/skm/{kodeSekolah}/{token}` |

```
Admin aktifkan sekolah ─► token dibuat + data awal disalin (9 unit, 29 layanan, 9 pertanyaan)
        │
        ├─► Menu SKM muncul di akun kepala sekolah dan admin sekolah
        ├─► Sekolah menambah / mengurangi layanan sesuai kebutuhan
        └─► Link kiosk aktif ─► tablet loket / QR ─► jawaban masuk ─► dashboard kepala sekolah
```

## 2. Keputusan desain

**2.1 Token yang menentukan sekolah, kode sekolah hanya pelengkap.**
Formatnya `/#/skm/{kode}/{token}`. Backend mencari sekolah dari token saja. Jika kode di URL berbeda, halaman tetap terbuka dan URL dirapikan.
Alasannya: `School::save` tidak mengecek kode ganda, dan kode bisa diubah admin. Kalau kode ikut divalidasi, semua QR yang sudah dicetak mati saat kode berubah.

Polanya mengikuti dua fitur yang sudah ada: kiosk perpustakaan (`/perpus/kiosk/:token`) dan monitoring absensi (`/monitoring-absensi/:token`). Token 32 karakter hex, bisa diganti, dan link lama langsung mati.

**2.2 Status aktif disimpan di tabel sendiri, bukan kolom baru di `school`.**
`School::save` mengisi `0` untuk field yang tidak terkirim. Jika status SKM dititipkan di sana, menyimpan form sekolah dari tab versi lama akan mematikan SKM tanpa disengaja.

**2.3 Menu SKM disaring per sekolah.**
`user/menu` di-cache per peran, bukan per sekolah. Menambah baris `ui_menu` saja membuat menu SKM muncul di semua sekolah. Solusinya: `User::menu` membuang menu SKM setelah data diambil dari cache, jika sekolah user belum aktif. Endpoint tetap mengecek peran dan status aktif sendiri.

**2.4 Penjumlahan di database, rumus di satu tempat.**
Demo memuat semua responden ke browser; itu tidak layak untuk banyak sekolah. Backend mengirim jumlah responden dan total nilai per unsur, lalu `ikm.js` yang sudah ada menghitung NRR, IKM, dan mutu.
Batas puas per responden (rata-rata ≥ 3,0644) sama dengan total 9 jawaban ≥ 28, jadi bisa dihitung langsung di SQL.

**2.5 Kepala sekolah melihat nilai, admin sekolah mengerjakan operasional (usulan, menunggu persetujuan).**
Permintaan client adalah dashboard dan perhitungan hanya untuk kepala sekolah, dan itu tetap dipenuhi. Pekerjaan harian seperti mengedit layanan dan membalas saran dibuka juga untuk `admin_school`, akun yang sudah ada di Griya, supaya tidak menumpuk di kepala sekolah.

| Fitur | Kepala sekolah | Admin sekolah |
|---|---|---|
| Dashboard, kepuasan per layanan, hasil, laporan IKM | Ya | Tidak |
| Saran: baca dan tindak lanjut | Ya | Ya |
| Data layanan dan unit, pertanyaan, pengaturan kiosk | Ya | Ya |
| Link dan QR | Ya | Ya |

Setiap tindak lanjut saran mencatat siapa yang mengerjakan, jadi kepala sekolah tetap bisa memantau. Nilai survei responden tidak ditampilkan di halaman saran admin sekolah.
Jika usulan ditolak, cukup cabut akses `admin_school`; tabel dan layarnya tidak berubah.
Peran "Admin Unit" dan "Super Admin" dari demo tidak dipakai. Unit tetap ada sebagai filter dan pengelompokan layanan.

**2.6 Menonaktifkan sekolah tidak menghapus data.**
Link berhenti berfungsi dan menu hilang. Saat diaktifkan lagi, token dan data lama dipakai kembali.

**2.7 Daftar layanan milik masing-masing sekolah.**
Ke-29 layanan hanya data awal yang disalin sekali saat aktivasi pertama. Setelah itu sekolah bebas mengubahnya tanpa memengaruhi sekolah lain:

- Tambah layanan dan unit baru. Kode layanan diisi otomatis (L30, L31, dan seterusnya) dan bisa diubah.
- Kurangi dengan menonaktifkan, satu per satu atau beberapa sekaligus. Layanan hilang dari kiosk, data lamanya tetap ada di laporan.
- Hapus permanen hanya untuk layanan yang belum punya jawaban.
- Aktivasi ulang tidak menyalin data awal lagi, jadi perubahan sekolah tidak tertimpa.

QR merujuk ke ID layanan, bukan kodenya, supaya QR tercetak tetap berlaku saat kode diubah.

## 3. Database

Dua skrip baru di `griya-backend/scripts/schema/`: `skm-1-tables.sql` dan `skm-2-menu.sql`. Semua tabel punya `school_id`.

| Tabel | Isi utama | Kunci |
|---|---|---|
| `skm_settings` | `is_active`, `kiosk_token`, `reset_seconds`, `timeout_seconds`, `sound_enabled` | unik `school_id`, unik `kiosk_token` |
| `skm_units` | `code`, `name`, `sort_number` | unik `(school_id, code)` |
| `skm_services` | `unit_id`, `code`, `name`, `category`, `icon`, `duration`, `cost`, `product`, `requirements` (JSON), `procedures` (JSON), `complaint`, `is_active` | unik `(school_id, code)` |
| `skm_questions` | `code` U1–U9, `element`, `question`, `label_1`–`label_4` | unik `(school_id, code)` |
| `skm_responses` | `service_id`, `submission_uuid`, `source` (kiosk/qr), profil responden, `u1`–`u9`, `created_at` | unik `(school_id, submission_uuid)`; indeks `(school_id, created_at)` dan `(school_id, service_id, created_at)` |
| `skm_suggestions` | `response_id`, `service_id`, `content`, `phone`, `status`, `follow_up`, `updated_by` | indeks `(school_id, status, created_at)` |

- Sembilan jawaban disimpan sebagai kolom, karena unsurnya tetap menurut PermenPAN-RB 14/2017 dan dashboard cukup satu query.
- Nama, alamat, dan logo diambil dari tabel `school`, tidak diketik ulang.
- `created_at` diisi dari PHP (waktu Jakarta), sesuai aturan backend.

## 4. Backend (`griya-backend`)

File baru: `SkmModel.php`, controller `SkmKiosk.php`, `admin/Skm.php`, `admin/HeadmasterSkm.php`, `admin_school/Skm.php`, dan satu file route per area. Route didaftarkan di `src/App/Routes.php`.

| Endpoint | Akses | Fungsi |
|---|---|---|
| `GET skm-kiosk/info` | token | Identitas sekolah, pengaturan, unit, layanan, pertanyaan |
| `POST skm-kiosk/submit` | token | Simpan jawaban dan saran dalam satu transaksi |
| `GET admin/skm/schools` | `admin` | Daftar sekolah, status, jumlah responden, link |
| `POST admin/skm/toggle` | `admin` | Aktif/nonaktif; salin data awal saat pertama aktif |
| `POST admin/skm/link/reset` | `admin` | Ganti token |
| `GET headmaster/skm/summary` | `headmaster` | Agregat untuk dashboard, kepuasan, dan laporan |
| `GET headmaster/skm/responses` | `headmaster` | Hasil survei, per halaman |
| `GET` / `POST admin-school/skm/suggestions` | `headmaster`, `admin_school` | Daftar saran / ubah status dan tindak lanjut |
| `GET` / `POST admin-school/skm/services`, `.../units` | `headmaster`, `admin_school` | Tambah, ubah, nonaktifkan, hapus |
| `GET` / `POST admin-school/skm/questions`, `.../settings` | `headmaster`, `admin_school` | Kelola pertanyaan dan kiosk |
| `GET admin-school/skm/link`, `POST .../link/reset` | `headmaster`, `admin_school` | Lihat dan ganti link |

`/admin-school/*` dijaga `AdminSchoolGuard`. Prefix `/admin-school/skm/` ditambahkan ke daftar yang boleh dibuka kepala sekolah, sama seperti Perangkat Pembelajaran.

Pengamanan:

- `school_id` kepala sekolah dan admin sekolah selalu dari sesi login, tidak pernah dari parameter.
- Endpoint admin wajib memakai `requireAuth(false, ['admin'])`, dan endpoint `headmaster/skm/*` memakai `requireAuth(false, ['headmaster'])`.
- Endpoint publik hanya memberi info layanan. Nilai, saran, dan nomor HP tidak pernah keluar dari sana.
- `submit` memvalidasi: nilai 1–4, kesembilan unsur lengkap, pilihan profil dari daftar tetap, layanan aktif dan milik sekolah itu, panjang saran dibatasi.
- `submission_uuid` mencegah jawaban ganda saat tombol ditekan dua kali atau dicoba ulang setelah koneksi putus.
- Batas kirim per token lewat Redis, tetap menerima jawaban jika Redis mati. Tidak dibatasi per IP, karena satu sekolah biasanya memakai satu IP.

## 5. Frontend (`griya-frontend`)

### 5.1 Route

Semua route datar, karena `npm run contracts` hanya membaca route tingkat atas.

| Path | Layar | Acuan alur di repo ini |
|---|---|---|
| `/skm/:kode/:token` | Sambutan | `WelcomeView` |
| `/skm/:kode/:token/survei` | Survei di tablet, reset otomatis | `SurveyView` |
| `/skm/:kode/:token/s/:layanan` | Survei dari QR, satu layanan | `SurveyView` |
| `/skm/:kode/:token/layanan` dan `/layanan/:layanan` | Info layanan | `LayananListView`, `LayananDetailView` |
| `/skm/:kode/:token/maklumat` | Maklumat | `MaklumatView` |
| `/admin/skm` | Daftar dan aktivasi sekolah | baru |
| `/headmaster/skm/*` | Dashboard, kepuasan per layanan, hasil, laporan (`headmaster`) | `views/admin/*` |
| `/admin-school/skm/*` | Saran, data layanan & unit, pertanyaan, pengaturan, Link & QR (`headmaster`, `admin_school`) | `views/admin/*` |

Nama route kiosk ditambahkan ke `publicPages` di `guard-policy.js`, lalu snapshot kontrak diperbarui.

### 5.2 Desain

Semua tampilan mengikuti Griya. Dari repo ini yang dipakai adalah alur, isi, dan rumusnya, bukan gayanya.

- **Kiosk:** mengikuti kiosk perpustakaan (`views/library/Kiosk.vue`): gradasi oranye-hijau, logo dan nama sekolah di atas, teks besar.
- **Halaman kepala sekolah, admin sekolah, dan admin:** layout `Main`, komponen Bootstrap/tema, pagination, dan SweetAlert yang sudah ada. Grafik memakai ApexCharts yang sudah terpasang.
- **Ikon:** Feather dan Font Awesome yang sudah ada. Ikon layanan dari demo (Lucide) dipetakan ke padanannya.
- **Wajah penilaian 1–4:** bentuknya diambil dari `RatingFace`, warnanya disesuaikan.
- `base.css` dan font dari repo ini tidak dibawa, dan tidak ada dependency baru.

## 6. Tahapan

| Tahap | Pekerjaan | Selesai jika |
|---|---|---|
| 1. Fondasi | Tabel, model, data awal, aktivasi admin | Admin mengaktifkan sekolah A, sekolah B tidak terpengaruh |
| 2. Kiosk | Endpoint publik dan semua layar kiosk | Survei terkirim dari tablet dan QR; token salah atau sekolah nonaktif ditolak |
| 3. Pengelolaan | Menu tersaring, data layanan & unit, pertanyaan, pengaturan, saran, Link & QR | Perubahan layanan sekolah A langsung tampil di kiosk A dan tidak mengubah sekolah B |
| 4. Dashboard | Dashboard, kepuasan, hasil, laporan | Angka sama dengan demo untuk data yang sama; hanya kepala sekolah itu yang bisa membuka; laporan memakai kop sekolah yang benar |
| 5. Rilis | Uji akhir, dokumentasi, uji coba MAN 1 Magelang | Satu sekolah berjalan normal sebelum sekolah lain diaktifkan |

Urutan rilis: jalankan SQL, deploy backend dan kompilasi ulang cache route, naikkan versi cache `menu`, deploy frontend, lalu aktifkan satu sekolah.

Pemeriksaan: `npm run verify` dan `npm run smoke` di frontend; `php -l` dan `composer phpstan` di backend. Rumus IKM diberi unit test di Vitest. Backend tidak punya test otomatis, jadi akses lintas sekolah dan pengiriman ganda diuji manual di database development.

## 7. Di luar cakupan

IPAK, penilaian per petugas, pencatatan permohonan dan klaim kompensasi, notifikasi WhatsApp, export Excel.

## 8. Keputusan client

| Hal | Status |
|---|---|
| Full online, kiosk butuh internet | Disetujui (menggantikan target offline/LAN di kerangka awal) |
| Tampilan mengikuti Griya | Disetujui |
| Data awal 29 layanan, lalu tiap sekolah menambah/mengurangi sendiri | Disetujui |
| Admin sekolah ikut mengelola operasional dan melihat nilai sekolahnya | Disetujui |

## 9. Hasil pengerjaan (18 Des 2026)

Perbedaan dari rencana di atas:

- Langkah pilih layanan di survei dibuat dua tahap: kelompok layanan dulu, baru layanannya. Sekolah dengan 8 layanan atau kurang (atau satu kelompok saja) langsung melihat daftarnya. Pencarian selalu mencakup semua kelompok.
- Semua tombol kiosk memakai satu gaya 3D (`skm-k-3d` di `kiosk/Kiosk.vue`): turun sebagian saat disorot, turun penuh saat ditekan atau terpilih.
- Info Layanan juga dua tahap (kelompok, lalu layanan; pilihannya disimpan di alamat `?kelompok=`). Kartunya memuat waktu, biaya, dan jumlah syarat. Di halaman detail, syarat jadi daftar centang yang hanya hidup di layar dan tidak dikirim ke server. Syarat yang memuat kata "jika", "bila", "kalau", atau "opsional" tidak menghalangi status siap.
- Kiosk memeriksa koneksi ke server (`GET /`, tanpa database) tiap 30 detik, atau tiap 5 detik saat terputus. Survei yang gagal terkirim karena koneksi menunggu di layar dan dikirim otomatis saat tersambung lagi; tidak ada antrean yang bertahan setelah halaman ditutup atau ditinggalkan.
- Layar penuh kiosk dinyalakan dan dimatikan dengan menyentuh logo atau nama sekolah 5 kali dengan cepat, tanpa tombol yang terlihat. Perlu diulang setelah halaman dimuat ulang (aturan browser). Penguncian tablet tetap lewat mode kiosk perangkat.
- Pengaturan kiosk dan link/QR jadi satu halaman, **Link, QR & Kiosk**. Endpoint-nya `GET admin-school/skm/kiosk`, `POST .../kiosk/save`, dan `POST .../kiosk/reset-link`; rute `settings` dan `link` terpisah tidak dibuat.
- Hasil survei bisa diunduh sebagai CSV yang terbuka di Excel. Sebelumnya masuk daftar di luar cakupan.
- Layanan yang dinonaktifkan hilang dari survei dan dari Info Layanan. Di demo, infonya masih tampil.
- Maklumat tidak memuat janji kompensasi dari demo, karena belum tentu dijanjikan tiap sekolah. Istilah khusus madrasah/Kemenag dibuat netral.
- Login operator lewat ketukan rahasia di kiosk tidak dibawa. Kiosk bisa dikunci dengan mode kiosk di tablet.

Sisa sebelum dipakai sekolah:

1. Jalankan `scripts/schema/skm-1-tables.sql` di database.
2. Jalankan `skm-2-menu.sql`, lalu `skm-3-extra-questions.sql`, lalu `skm-4-menu-legend.sql`, lalu `redis-cli INCR v1:menu:version`.
3. Deploy backend dan kompilasi ulang cache route.
4. Deploy frontend.
5. Aktifkan satu sekolah dari menu admin, coba di tablet dan HP asli, termasuk cetak QR dan laporan.

## 10. Tahap 6: nilai IKM di admin dan pertanyaan tambahan

> Status: selesai dikoding dan diuji di database sementara (18 Des 2026). Keputusan ada di 10.4.

### 10.1 Kondisi sebelum tahap ini

| Isi dashboard demo | Kepala sekolah | Admin Griya |
|---|---|---|
| Nilai IKM, mutu, responden, saran baru, layanan perlu perhatian | Ada | Belum |
| Nilai per unsur, tren 12 bulan, profil responden | Ada | Belum |
| Kepuasan per layanan dan detailnya | Ada | Belum |
| Laporan IKM siap cetak | Ada | Belum |
| Rincian hitungan (jumlah nilai, NRR, NRR tertimbang, x 25) | Hanya di Laporan IKM | Belum |

### 10.2 Nilai IKM di admin dan kepala sekolah

**Admin Griya**, tanpa mengubah data sekolah:

- Halaman Survei Kepuasan mendapat dua tab: **Daftar Sekolah** (yang sekarang) dan **Rekap Nilai**. Menu tidak bertambah, jadi tidak perlu SQL.
- Rekap Nilai memuat filter periode dan pencarian, empat angka ringkasan (IKM gabungan, responden, sekolah bermutu C/D, sekolah tanpa penilaian), dan tabel sekolah aktif: responden, persen puas, nilai IKM, mutu. Bisa diurutkan menurut nilai.
- Klik satu sekolah membuka dashboard, kepuasan per layanan, dan laporan IKM sekolah itu. Komponennya sama dengan kepala sekolah, jadi angkanya tidak mungkin berbeda.
- Isi saran, nomor HP, dan jawaban per orang tidak ditampilkan ke admin. Yang terlihat hanya jumlahnya.

**Kepala sekolah dan admin sekolah:** melihat nilai sekolahnya sendiri saja. Admin sekolah kini mendapat Dashboard, Kepuasan per Layanan, Hasil Survei, dan Laporan IKM; ini menggantikan pembagian di 2.5.

**Card "Dasar aturan: PermenPAN-RB Nomor 14 Tahun 2017"** tampil di Dashboard, Rekap Nilai, dan Pertanyaan Survei, lengkap dengan tautan ke naskah resminya. Di Dashboard, card ini memuat tombol "Lihat cara hitung": hitungan dari jumlah nilai per unsur sampai nilai IKM.

**Teknis:** endpoint baru `GET admin/skm/scores` (satu baris agregat per sekolah) dan `GET admin/skm/summary?school_id=` (isi yang sama dengan `headmaster/skm/summary`), keduanya `requireAuth(false, ['admin'])`. Cache route dikompilasi ulang. Rumus tetap hanya di `ikm.js`.

### 10.3 Tambah dan kurangi pertanyaan

Dasar: Lampiran PermenPAN-RB 14/2017. Bab I huruf F menetapkan sembilan unsur. Bagian pengukuran Skala Likert membolehkan unit pelayanan menambah unsur yang dianggap relevan; tidak ada ketentuan yang membolehkan pengurangan.

| Pertanyaan | Ubah kalimat | Tambah | Nonaktifkan / hapus |
|---|---|---|---|
| 9 unsur wajib (U1–U9) | Ya | – | Tidak |
| Pertanyaan tambahan milik sekolah | Ya | Ya, maksimal 5 aktif | Ya |

- Catatan peraturan: U4 (biaya) boleh diganti pertanyaan lain jika layanannya gratis menurut peraturan perundang-undangan; U6 dan U7 boleh diganti jika layanannya berbasis website. Ini sudah bisa dilakukan dengan mengubah kalimatnya.
- Pertanyaan tambahan memakai wajah 1–4 yang sama dan muncul setelah sembilan unsur wajib. Batas 5 menjaga survei tetap singkat.
- Nilainya dilaporkan terpisah dan tidak masuk IKM. IKM tetap dihitung dari sembilan unsur, sehingga bisa dibandingkan antarbulan dan antarsekolah. Alternatifnya, ikut dihitung dengan bobot 1/(9 + jumlah tambahan), sesuai rumus peraturan. Nilai sebelum dan sesudah penambahan lalu tidak setara, begitu juga nilai antarsekolah yang pertanyaannya berbeda.
- Menonaktifkan menyembunyikan pertanyaan dari kiosk; jawaban lamanya tetap ada di laporan. Hapus permanen hanya jika belum ada jawaban.
- Jika pertanyaan diubah saat pengunjung sedang mengisi, survei tetap diterima dan jawaban untuk pertanyaan yang sudah tidak aktif diabaikan.

**Teknis:** `skm-3-extra-questions.sql` menambah dua tabel, `skm_extra_questions` (`school_id`, `question`, `label_1`–`label_4`, `is_active`) dan `skm_extra_answers` (`response_id`, `question_id`, `school_id`, `value`), serta menu nilai untuk admin sekolah. Tabel dan data lama tidak berubah. Skrip ini harus dijalankan sebelum backend baru dipakai. Yang disesuaikan: kiosk, kirim survei, halaman Pertanyaan, Hasil Survei beserta CSV, Dashboard, dan Laporan.

### 10.4 Urutan dan keputusan

| Tahap | Pekerjaan | Selesai jika |
|---|---|---|
| 6a | Nilai IKM di admin, "Cara hitung" di kepala sekolah | Angka admin sama dengan kepala sekolah untuk sekolah dan periode yang sama; selain admin ditolak |
| 6b | Pertanyaan tambahan | Sekolah A menambah pertanyaan, kiosk sekolah B tidak berubah, nilai IKM lama tidak bergeser |

Keduanya bisa dirilis terpisah. Batas ukuran CSS sudah terpakai 119,9 dari 120 KB, jadi halaman baru memakai gaya yang sudah ada.

| Keputusan | Hasil (disetujui 18 Des 2026) |
|---|---|
| Admin Griya melihat nilai semua sekolah | Ya, tanpa isi saran, nomor HP, dan jawaban per orang |
| Kepala sekolah dan admin sekolah | Hanya sekolahnya sendiri |
| Nilai pertanyaan tambahan | Terpisah dari IKM |

## 11. Revisi setelah tahap 6

- **Dashboard** ditata ulang: meteran nilai IKM, empat angka utama, nilai per unsur, tren bulanan, lima layanan, dan profil responden.
- **Naskah PermenPAN-RB 14/2017** dibuka di popup. Berkasnya disimpan di Griya karena situs pemerintah tidak mengizinkan penyematan.
- **Menu Survei Kepuasan** menjadi kelompok menu sendiri untuk kepala sekolah dan admin sekolah (`skm-4-menu-legend.sql`). Menu admin Griya tidak berubah.
- **Laporan IKM** dapat diunduh sebagai PDF dan Word, selain dicetak. Berkas dibuat di backend dengan mPDF dan PhpWord yang sudah terpasang, jadi tidak ada paket baru.
- **Kop surat dan tanda tangan** diambil dari tabel `school`: `letterhead`, `headmaster_signature`, `headmaster_name`, `headmaster_number`, dan `asal_kota`. Tanpa gambar kop, laporan memakai logo, nama, `address`, `contact_number`, dan `website`. Tanpa gambar tanda tangan, tersedia ruang untuk tanda tangan basah. Gambar diunggah admin Griya di Data Sekolah.
