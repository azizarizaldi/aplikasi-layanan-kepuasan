# Kerangka Aplikasi Survei Kepuasan Layanan — MAN 1 Magelang

> Status: draft kerangka (belum coding). Tanggal: 28 Nov 2026.

## 1. Konsep Dasar

Aplikasi ini adalah **Survei Kepuasan Masyarakat (SKM)** atas layanan madrasah, mengacu ke:

- **PermenPAN-RB No. 14 Tahun 2017** — Pedoman Penyusunan Survei Kepuasan Masyarakat (9 unsur, skala 1–4, rumus IKM).
- **PermenPAN-RB No. 15 Tahun 2014** — Pedoman Standar Pelayanan (komponen yang wajib ditampilkan ke publik: persyaratan, prosedur, waktu, biaya, produk, pengaduan).
- Opsional: **IPAK (Indeks Persepsi Anti Korupsi)**, biasa dipasangkan dengan SKM kalau madrasah sedang mengejar **Zona Integritas (WBK/WBBM)** Kemenag.

Jadi aplikasi punya 3 inti:

1. **Info Standar Pelayanan** — publik bisa lihat syarat, alur, lama proses, biaya tiap layanan.
2. **Survei Kepuasan** — responden menilai layanan setelah dilayani (kiosk tablet / scan QR).
3. **Dashboard & Laporan IKM** — pimpinan dan admin melihat nilai IKM, tren, saran, dan cetak laporan resmi.

## 2. Daftar Layanan (Master Data)

29 layanan transaksional + 2 kebijakan lintas layanan.

| Kode | Layanan | Unit Pengelola | Pengguna Utama |
|---|---|---|---|
| L01 | Mutasi Masuk Peserta Didik | TU / Kesiswaan | Orang tua, siswa |
| L02 | Mutasi Keluar Peserta Didik | TU / Kesiswaan | Orang tua, siswa |
| L03 | SK Pengganti Ijazah Hilang/Rusak | TU | Alumni |
| L04 | Legalisir Ijazah | TU | Alumni |
| L05 | Legalisir Laporan Hasil Belajar | TU | Alumni, siswa |
| L06 | Perbaikan NISN | TU (Operator) | Siswa, orang tua |
| L07 | Pengajuan PIP | Kesiswaan | Siswa, orang tua |
| L08 | Surat Persetujuan Izin PLP | Kurikulum / Humas | Mahasiswa, PT |
| L09 | Surat Persetujuan Penelitian | Kurikulum / Humas | Mahasiswa, peneliti |
| L10 | Surat Persetujuan Peminjaman Sarpras | Sarpras | Umum, instansi |
| L11 | Legalisir Sertifikat Akreditasi | TU | Instansi, umum |
| L12 | PPDB | Panitia PPDB | Calon siswa, orang tua |
| L13 | Permohonan Data Siswa | TU | Instansi, orang tua |
| L14 | Perbaikan Data Siswa pada LHB | Kurikulum / TU | Siswa, orang tua |
| L15 | Cetak Ulang LHB Hilang/Rusak | Kurikulum | Siswa, alumni |
| L16 | Peminjaman Buku Perpustakaan | Perpustakaan | Siswa, GTK |
| L17 | SK Siswa Aktif | TU | Siswa, orang tua |
| L18 | SK Berkelakuan Baik | Kesiswaan / TU | Siswa, alumni |
| L19 | Perijinan Siswa (sakit/pulang cepat) | Kesiswaan / Piket | Siswa, orang tua |
| L20 | Permintaan Transkrip Nilai Rapor | Kurikulum | Siswa, alumni |
| L21 | SK Peringkat Siswa | Kurikulum | Siswa |
| L22 | Surat Persetujuan Studi Banding | Humas | Sekolah/instansi lain |
| L23 | Mutasi GTK | Kepegawaian | GTK |
| L24 | Kenaikan Pangkat ASN | Kepegawaian | GTK |
| L25 | Izin Cuti GTK | Kepegawaian | GTK |
| L26 | Usul Pensiun / Pemberhentian | Kepegawaian | GTK |
| L27 | Konsultasi BK untuk Orang Tua/Wali | BK | Orang tua/wali |
| L28 | Kerjasama Mitra & Pemanfaatan Aset (Kantin/Aula) | Sarpras / Humas | Mitra, umum |
| L29 | Penggantian Kartu Pelajar (OSIS) | Kesiswaan | Siswa |
| K01 | Prioritas Ramah Kelompok Rentan | Lintas unit | → jadi **fitur**, bukan layanan yang disurvei |
| K02 | Klaim Kompensasi Keterlambatan | Lintas unit | → jadi **fitur**, butuh data waktu layanan |

Catatan:
- **K01** diwujudkan sebagai: tombol "Mode Aksesibilitas" di kiosk (huruf besar, kontras tinggi, opsional suara), dan pertanyaan profil "Apakah Anda termasuk kelompok rentan?" untuk statistik.
- **K02** baru bisa jalan kalau aplikasi juga mencatat **kapan permohonan masuk & selesai** (lihat Fase 2). Untuk Fase 1 cukup halaman info + form klaim manual.

Tiap layanan menyimpan: kode, nama, unit, kategori pengguna, ikon, status aktif, dan konten standar pelayanan (persyaratan, prosedur, waktu penyelesaian / SLA, biaya, produk layanan, kanal pengaduan).

## 3. Instrumen Survei

### 3.1 Profil Responden (anonim, tanpa nama wajib)
- Status: Siswa / Orang tua-wali / Alumni / GTK / Instansi-umum / Mahasiswa
- Jenis kelamin
- Usia (rentang)
- Pendidikan terakhir
- Pekerjaan
- Kelompok rentan? (Tidak / Disabilitas / Lansia / Ibu hamil)
- No. HP (opsional, hanya jika mau dihubungi soal saran)

### 3.2 Sembilan Unsur SKM (skala 1–4)

| No | Unsur | Contoh pertanyaan |
|---|---|---|
| U1 | Persyaratan | Kesesuaian persyaratan dengan jenis layanan |
| U2 | Sistem, mekanisme, prosedur | Kemudahan prosedur pelayanan |
| U3 | Waktu penyelesaian | Kecepatan waktu pelayanan |
| U4 | Biaya/tarif | Kewajaran biaya (atau "gratis sesuai ketentuan") |
| U5 | Produk spesifikasi jenis pelayanan | Kesesuaian hasil layanan dengan standar |
| U6 | Kompetensi pelaksana | Kemampuan petugas |
| U7 | Perilaku pelaksana | Kesopanan & keramahan petugas |
| U8 | Penanganan pengaduan, saran, masukan | Kualitas penanganan pengaduan |
| U9 | Sarana & prasarana | Kenyamanan fasilitas |

Pilihan jawaban (ditampilkan sebagai 4 emoji besar):
1 = Tidak baik · 2 = Kurang baik · 3 = Baik · 4 = Sangat baik
(label disesuaikan per pertanyaan: tidak sesuai / kurang sesuai / sesuai / sangat sesuai, dst.)

Pertanyaan disimpan di master data, jadi teks bisa diedit admin. Opsional: pertanyaan tambahan khusus per layanan.

### 3.3 IPAK (opsional, aktif kalau ZI)
Persepsi terhadap: diskriminasi, kecurangan, gratifikasi/imbalan, pungli, percaloan. Skala 1–4.

### 3.4 Saran & Kritik
Teks bebas, opsional. Masuk ke modul tindak lanjut.

### 3.5 Rumus IKM (PermenPAN-RB 14/2017)
```
NRR unsur          = total nilai unsur / jumlah responden
NRR tertimbang     = NRR unsur × (1/9)
IKM                = Σ NRR tertimbang
IKM konversi       = IKM × 25

Mutu:  A  88,31 – 100,00  Sangat Baik
       B  76,61 – 88,30   Baik
       C  65,00 – 76,60   Kurang Baik
       D  25,00 – 64,99   Tidak Baik
```

## 4. Peran Pengguna

| Peran | Akses |
|---|---|
| Responden | Tanpa login. Isi survei, lihat info layanan |
| Super Admin (operator IT) | Semua: master data, user, perangkat kiosk, pengaturan |
| Admin Unit (TU, Kesiswaan, Kurikulum, BK, Perpus, Sarpras, Kepegawaian, Humas) | Dashboard & data layanan unitnya, tindak lanjut saran unitnya, edit konten standar pelayanan unitnya |
| Pimpinan (Kepala Madrasah, Waka) | Read-only: dashboard semua unit, laporan, saran |

## 5. Struktur Halaman (Sitemap)

```
PUBLIK / KIOSK
├── /                       Layar sambut (logo, ajakan isi survei, tombol Info Layanan)
├── /layanan                Daftar layanan (grid ikon, filter kategori, cari)
├── /layanan/:kode          Detail standar pelayanan (syarat, alur, waktu, biaya, produk)
├── /survei                 Wizard survei
│   ├── pilih layanan
│   ├── pilih petugas (opsional)
│   ├── profil responden
│   ├── 9 unsur (1 pertanyaan per layar)
│   ├── IPAK (opsional)
│   ├── saran
│   └── terima kasih (auto reset)
├── /s/:kode                Link survei langsung untuk 1 layanan (dipakai di QR code per loket)
└── /maklumat               Maklumat pelayanan, info kelompok rentan, info klaim kompensasi

ADMIN
├── /admin/login
├── /admin/dashboard        Kartu IKM + mutu, total responden, grafik per unsur, per layanan, tren bulanan, per petugas
├── /admin/hasil            Tabel jawaban (filter tanggal, layanan, unit, status responden) + detail
├── /admin/saran            Inbox saran/kritik → status: baru / diproses / selesai + catatan tindak lanjut
├── /admin/laporan          Laporan IKM per periode (bulan/triwulan/semester/tahun), per layanan → cetak PDF, export Excel
├── /admin/master
│   ├── layanan             CRUD layanan + konten standar pelayanan
│   ├── unit                CRUD unit pengelola
│   ├── pertanyaan          9 unsur + IPAK + pertanyaan tambahan
│   ├── petugas             Daftar petugas loket (nama, foto, unit)
│   └── periode             Periode survei aktif
├── /admin/kiosk            Daftar perangkat kiosk, generate QR per layanan/loket
├── /admin/pengguna         Akun admin & peran
└── /admin/pengaturan       Identitas madrasah, logo, warna, durasi auto-reset, aktif/nonaktif IPAK
```

## 6. Alur Aplikasi

### 6.1 Alur Responden (kiosk / QR)
```
[Dilayani di loket]
      │
      ▼
[Layar sambut] ──(Info Layanan)──► [Detail standar pelayanan]
      │ Mulai Survei
      ▼
[Pilih layanan]  ◄── dilewati kalau masuk dari QR /s/:kode
      ▼
[Pilih petugas] (opsional, bisa "tidak ingat")
      ▼
[Profil responden] (status, JK, usia, pendidikan, pekerjaan, rentan?)
      ▼
[U1 … U9]  1 pertanyaan / layar, tap emoji → otomatis lanjut, ada tombol kembali
      ▼
[IPAK] (jika aktif)
      ▼
[Saran & kritik] (boleh dilewati)
      ▼
[Terima kasih] ── 10 detik ──► kembali ke layar sambut
```
Aturan kiosk:
- Timeout tidak aktif 60 detik di tengah survei → reset, data dibuang.
- Cegah spam: jeda minimal antar submit per perangkat.
- Tombol "Mode Aksesibilitas" selalu tampil (K01).

### 6.2 Alur Admin
```
Login → Dashboard
   ├─► Lihat IKM per layanan → drill-down ke hasil per unsur → lihat jawaban
   ├─► Saran masuk → baca → tandai diproses → isi tindak lanjut → selesai
   ├─► Laporan → pilih periode & layanan → preview → cetak PDF / Excel
   └─► Master data → kelola layanan, pertanyaan, petugas, kiosk
```

### 6.3 Alur Pimpinan
```
Login → Dashboard (semua unit) → Laporan → Saran (read-only)
```

## 7. Model Data (garis besar)

```
unit          (id, nama)
layanan       (id, kode, nama, unit_id, kategori_pengguna, ikon, persyaratan, prosedur,
               waktu_penyelesaian, sla_hari, biaya, produk, pengaduan, aktif)
petugas       (id, nama, foto, unit_id, aktif)
pertanyaan    (id, jenis[SKM|IPAK|TAMBAHAN], unsur_kode, teks, label_1..label_4, layanan_id?, urutan, aktif)
periode       (id, nama, tgl_mulai, tgl_selesai, aktif)
responden     (id, waktu, layanan_id, petugas_id?, perangkat_id, status, jk, usia, pendidikan,
               pekerjaan, rentan, no_hp?)
jawaban       (id, responden_id, pertanyaan_id, nilai 1–4)
saran         (id, responden_id, isi, status, tindak_lanjut, ditangani_oleh, waktu_update)
perangkat     (id, nama, lokasi, token, aktif)
pengguna      (id, nama, username, password_hash, peran, unit_id?)
pengaturan    (key, value)
```

## 8. Arsitektur & Strategi Offline

Target produksi sekolah: **offline / jaringan lokal (LAN)**. Target demo: **online** (Vercel / Cloudflare Pages).

```
DEMO (sekarang)                              PRODUKSI OFFLINE (nanti)
┌───────────────────────┐                    ┌──────────────────────────────┐
│ Vue 3 + Vite (SPA)    │                    │ Vue 3 build (file statis sama)│
│ Pinia store           │                    │ disajikan dari PC server lokal│
│ Data adapter: Local   │ ── ganti adapter ─►│ Data adapter: API             │
│ (localStorage/IndexedDB│                   │ Backend API + database lokal  │
│  + seed data dummy)   │                    │ Tablet kiosk akses via WiFi   │
└───────────────────────┘                    └──────────────────────────────┘
```

Kunci desain: **semua akses data lewat satu lapisan adapter/repository** (`getLayanan()`, `submitSurvei()`, `getIKM()` dst). Demo pakai adapter lokal + data dummy; produksi tinggal ganti ke adapter API tanpa ubah UI.

Opsi produksi yang perlu diputuskan nanti:
- **A. Server lokal di LAN** (disarankan) — 1 PC/mini PC di ruang TU jadi server; tablet kiosk & laptop admin konek via WiFi sekolah. Data terpusat.
- **B. Single device** — 1 kiosk saja, data di IndexedDB, export Excel berkala. Paling sederhana, tapi tidak bisa multi-loket.
- **C. Hybrid** — PWA offline-first, sinkron ke server saat ada koneksi.

## 9. Pembagian Fase

**Fase 1 — Demo (Vue, online, data dummy)**
- Kiosk survei lengkap (alur 6.1)
- Info standar pelayanan 29 layanan (konten placeholder dulu)
- Dashboard IKM + grafik
- Hasil survei & saran
- Laporan IKM (cetak/print browser)
- Master data dasar

**Fase 2 — Produksi offline**
- Backend + database lokal, login sungguhan
- Manajemen perangkat kiosk, QR per loket
- Export Excel/PDF resmi
- IPAK

**Fase 3 — Pengembangan lanjutan (opsional)**
- Pencatatan permohonan layanan (tiket masuk → selesai) → otomatis hitung keterlambatan → **klaim kompensasi (K02)**
- Antrian loket dengan prioritas kelompok rentan (K01)
- Notifikasi WhatsApp tindak lanjut saran

## 10. Pertanyaan Terbuka (perlu konfirmasi ke sekolah)

1. Arti tanda ✅ di daftar layanan — sudah final dokumennya, atau prioritas?
2. Cakupan: cukup **survei kepuasan**, atau sekolah juga mau **pencatatan permohonan layanan**?
3. Media isi survei: tablet kiosk di loket, QR di meja, link WA, atau semua?
4. Perlu IPAK / sedang proses Zona Integritas?
5. Perlu penilaian per petugas (nama/foto petugas tampil di survei)?
6. Periode laporan yang diminta: bulanan, triwulan, semester?
7. Untuk produksi offline: berapa titik kiosk, dan ada PC yang bisa jadi server?
8. Konten standar pelayanan (syarat, alur, waktu, biaya) — sekolah sudah punya dokumennya?
