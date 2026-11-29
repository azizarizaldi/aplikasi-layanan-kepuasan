// Data master awal (contoh). Isi standar pelayanan menyesuaikan dokumen resmi madrasah.

export const UNITS = [
  { id: 'TU', nama: 'Tata Usaha' },
  { id: 'KESISWAAN', nama: 'Kesiswaan' },
  { id: 'KURIKULUM', nama: 'Kurikulum' },
  { id: 'HUMAS', nama: 'Humas' },
  { id: 'SARPRAS', nama: 'Sarana Prasarana' },
  { id: 'PERPUS', nama: 'Perpustakaan' },
  { id: 'BK', nama: 'Bimbingan Konseling' },
  { id: 'KEPEGAWAIAN', nama: 'Kepegawaian' },
  { id: 'PPDB', nama: 'Panitia PPDB' },
]

export const KATEGORI = [
  { id: 'siswa', nama: 'Peserta Didik & Orang Tua' },
  { id: 'alumni', nama: 'Alumni' },
  { id: 'umum', nama: 'Instansi & Umum' },
  { id: 'gtk', nama: 'Guru & Tenaga Kependidikan' },
]

const PENGADUAN = 'Kotak saran, WhatsApp layanan madrasah, atau langsung ke Kepala Tata Usaha'

const PROSEDUR_UMUM = [
  'Pemohon datang ke loket dan menyampaikan keperluan',
  'Petugas memeriksa kelengkapan persyaratan',
  'Berkas diproses dan ditandatangani pejabat berwenang',
  'Produk layanan diserahkan kepada pemohon',
]

// [kode, nama, unit, kategori, ikon (nama ikon Lucide, lihat data/ikon.js), waktu, produk, persyaratan[]]
const RAW = [
  ['L01', 'Mutasi Masuk Peserta Didik', 'KESISWAAN', 'siswa', 'UserPlus', '3 hari kerja', 'Surat keterangan diterima', ['Surat permohonan orang tua/wali', 'Surat pindah dari madrasah/sekolah asal', 'Fotokopi rapor terakhir', 'Fotokopi Kartu Keluarga']],
  ['L02', 'Mutasi Keluar Peserta Didik', 'KESISWAAN', 'siswa', 'UserMinus', '3 hari kerja', 'Surat pindah & rapor', ['Surat permohonan orang tua/wali', 'Surat keterangan diterima dari sekolah tujuan', 'Bebas tanggungan perpustakaan & administrasi']],
  ['L03', 'SK Pengganti Ijazah Hilang/Rusak', 'TU', 'alumni', 'ScrollText', '7 hari kerja', 'Surat keterangan pengganti ijazah', ['Surat keterangan hilang dari kepolisian (jika hilang)', 'Ijazah yang rusak (jika rusak)', 'Fotokopi KTP', 'Pas foto 3x4 (2 lembar)']],
  ['L04', 'Legalisir Ijazah', 'TU', 'alumni', 'GraduationCap', '1 hari kerja', 'Fotokopi ijazah terlegalisir', ['Fotokopi ijazah yang akan dilegalisir', 'Menunjukkan ijazah asli']],
  ['L05', 'Legalisir Laporan Hasil Belajar', 'TU', 'alumni', 'BookOpenCheck', '1 hari kerja', 'Fotokopi LHB terlegalisir', ['Fotokopi laporan hasil belajar', 'Menunjukkan laporan hasil belajar asli']],
  ['L06', 'Perbaikan NISN', 'TU', 'siswa', 'Hash', '14 hari kerja', 'Data NISN terkoreksi', ['Fotokopi akta kelahiran', 'Fotokopi Kartu Keluarga', 'Formulir perbaikan data']],
  ['L07', 'Pengajuan PIP', 'KESISWAAN', 'siswa', 'HandCoins', '7 hari kerja', 'Usulan PIP terkirim', ['Fotokopi KIP/KKS/PKH (jika ada)', 'Fotokopi Kartu Keluarga', 'Surat keterangan tidak mampu dari desa']],
  ['L08', 'Surat Persetujuan Izin PLP', 'HUMAS', 'umum', 'School', '3 hari kerja', 'Surat persetujuan PLP', ['Surat permohonan dari perguruan tinggi', 'Daftar nama mahasiswa PLP']],
  ['L09', 'Surat Persetujuan Penelitian', 'HUMAS', 'umum', 'Microscope', '3 hari kerja', 'Surat izin penelitian', ['Surat permohonan dari perguruan tinggi/instansi', 'Proposal penelitian', 'Instrumen penelitian']],
  ['L10', 'Surat Persetujuan Peminjaman Sarpras', 'SARPRAS', 'umum', 'Building2', '2 hari kerja', 'Surat persetujuan peminjaman', ['Surat permohonan peminjaman', 'Fotokopi identitas penanggung jawab']],
  ['L11', 'Legalisir Sertifikat Akreditasi', 'TU', 'umum', 'Award', '1 hari kerja', 'Fotokopi sertifikat terlegalisir', ['Surat permohonan', 'Fotokopi sertifikat akreditasi']],
  ['L12', 'PPDB', 'PPDB', 'siswa', 'ClipboardList', 'Sesuai jadwal PPDB', 'Bukti pendaftaran & pengumuman', ['Formulir pendaftaran', 'Fotokopi rapor SMP/MTs', 'Fotokopi akta kelahiran & Kartu Keluarga', 'Pas foto 3x4']],
  ['L13', 'Permohonan Data Siswa', 'TU', 'umum', 'Database', '3 hari kerja', 'Data siswa sesuai permohonan', ['Surat permohonan resmi', 'Keterangan keperluan data']],
  ['L14', 'Perbaikan Data Siswa pada LHB', 'KURIKULUM', 'siswa', 'FilePen', '3 hari kerja', 'Laporan hasil belajar terkoreksi', ['Laporan hasil belajar asli', 'Dokumen pendukung data yang benar']],
  ['L15', 'Cetak Ulang LHB Hilang/Rusak', 'KURIKULUM', 'siswa', 'Printer', '5 hari kerja', 'Laporan hasil belajar cetak ulang', ['Surat keterangan hilang (jika hilang)', 'LHB yang rusak (jika rusak)', 'Surat permohonan']],
  ['L16', 'Peminjaman Buku Perpustakaan', 'PERPUS', 'siswa', 'Library', 'Langsung', 'Buku dipinjamkan', ['Kartu anggota perpustakaan']],
  ['L17', 'SK Siswa Aktif', 'TU', 'siswa', 'FileCheck', '1 hari kerja', 'Surat keterangan siswa aktif', ['Kartu pelajar', 'Keterangan keperluan surat']],
  ['L18', 'SK Berkelakuan Baik', 'KESISWAAN', 'siswa', 'BadgeCheck', '1 hari kerja', 'Surat keterangan berkelakuan baik', ['Kartu pelajar / bukti alumni', 'Keterangan keperluan surat']],
  ['L19', 'Perijinan Siswa (sakit/pulang cepat)', 'KESISWAAN', 'siswa', 'DoorOpen', 'Langsung', 'Surat izin siswa', ['Konfirmasi orang tua/wali', 'Persetujuan wali kelas / guru piket']],
  ['L20', 'Permintaan Transkrip Nilai Rapor', 'KURIKULUM', 'siswa', 'FileSpreadsheet', '3 hari kerja', 'Transkrip nilai rapor', ['Surat permohonan', 'Fotokopi kartu pelajar / ijazah']],
  ['L21', 'SK Peringkat Siswa', 'KURIKULUM', 'siswa', 'Trophy', '2 hari kerja', 'Surat keterangan peringkat', ['Surat permohonan', 'Fotokopi rapor']],
  ['L22', 'Surat Persetujuan Studi Banding', 'HUMAS', 'umum', 'Handshake', '3 hari kerja', 'Surat persetujuan studi banding', ['Surat permohonan dari instansi', 'Rencana kegiatan & jumlah peserta']],
  ['L23', 'Mutasi GTK', 'KEPEGAWAIAN', 'gtk', 'ArrowLeftRight', '14 hari kerja', 'Rekomendasi mutasi', ['Surat permohonan', 'SK terakhir', 'Surat persetujuan instansi tujuan']],
  ['L24', 'Kenaikan Pangkat ASN', 'KEPEGAWAIAN', 'gtk', 'TrendingUp', '14 hari kerja', 'Usulan kenaikan pangkat', ['SK pangkat terakhir', 'PAK / SKP 2 tahun terakhir', 'Fotokopi ijazah terakhir']],
  ['L25', 'Izin Cuti GTK', 'KEPEGAWAIAN', 'gtk', 'CalendarDays', '3 hari kerja', 'Surat izin cuti', ['Formulir permohonan cuti', 'Dokumen pendukung (surat dokter, dll.)']],
  ['L26', 'Usul Pensiun / Pemberhentian', 'KEPEGAWAIAN', 'gtk', 'Sunset', '30 hari kerja', 'Usulan pensiun', ['Surat permohonan', 'SK CPNS, PNS & pangkat terakhir', 'Pas foto & data keluarga']],
  ['L27', 'Konsultasi BK untuk Orang Tua/Wali', 'BK', 'siswa', 'MessagesSquare', 'Langsung (sesuai jadwal)', 'Layanan konsultasi', ['Membuat janji dengan guru BK']],
  ['L28', 'Kerjasama Mitra & Pemanfaatan Aset (Kantin/Aula)', 'SARPRAS', 'umum', 'Store', '7 hari kerja', 'Perjanjian kerja sama', ['Surat permohonan kerja sama', 'Profil mitra / usaha', 'Fotokopi identitas penanggung jawab']],
  ['L29', 'Penggantian Kartu Pelajar (OSIS)', 'KESISWAAN', 'siswa', 'IdCard', '3 hari kerja', 'Kartu pelajar baru', ['Surat keterangan hilang / kartu yang rusak', 'Pas foto 2x3']],
]

export const LAYANAN = RAW.map(([kode, nama, unit_id, kategori, ikon, waktu, produk, persyaratan]) => ({
  kode,
  nama,
  unit_id,
  kategori,
  ikon,
  waktu,
  biaya: 'Gratis (tidak dipungut biaya)',
  produk,
  persyaratan,
  prosedur: [...PROSEDUR_UMUM],
  pengaduan: PENGADUAN,
  survei_aktif: true,
}))

// 9 unsur SKM (PermenPAN-RB No. 14 Tahun 2017). Label 1..4
export const PERTANYAAN = [
  { kode: 'U1', unsur: 'Persyaratan', teks: 'Bagaimana kesesuaian persyaratan pelayanan dengan jenis layanan yang Anda terima?', label: ['Tidak sesuai', 'Kurang sesuai', 'Sesuai', 'Sangat sesuai'] },
  { kode: 'U2', unsur: 'Prosedur', teks: 'Bagaimana kemudahan prosedur pelayanan di unit ini?', label: ['Tidak mudah', 'Kurang mudah', 'Mudah', 'Sangat mudah'] },
  { kode: 'U3', unsur: 'Waktu Penyelesaian', teks: 'Bagaimana kecepatan waktu dalam memberikan pelayanan?', label: ['Tidak cepat', 'Kurang cepat', 'Cepat', 'Sangat cepat'] },
  { kode: 'U4', unsur: 'Biaya/Tarif', teks: 'Bagaimana kewajaran biaya/tarif dalam pelayanan?', label: ['Sangat mahal', 'Cukup mahal', 'Murah', 'Gratis'] },
  { kode: 'U5', unsur: 'Produk Layanan', teks: 'Bagaimana kesesuaian hasil layanan yang Anda terima dengan standar pelayanan?', label: ['Tidak sesuai', 'Kurang sesuai', 'Sesuai', 'Sangat sesuai'] },
  { kode: 'U6', unsur: 'Kompetensi Petugas', teks: 'Bagaimana kemampuan petugas dalam memberikan pelayanan?', label: ['Tidak mampu', 'Kurang mampu', 'Mampu', 'Sangat mampu'] },
  { kode: 'U7', unsur: 'Perilaku Petugas', teks: 'Bagaimana kesopanan dan keramahan petugas dalam memberikan pelayanan?', label: ['Tidak sopan & ramah', 'Kurang sopan & ramah', 'Sopan & ramah', 'Sangat sopan & ramah'] },
  { kode: 'U8', unsur: 'Penanganan Pengaduan', teks: 'Bagaimana penanganan pengaduan, saran, dan masukan di unit ini?', label: ['Tidak ada', 'Ada tapi tidak berfungsi', 'Berfungsi kurang maksimal', 'Dikelola dengan baik'] },
  { kode: 'U9', unsur: 'Sarana & Prasarana', teks: 'Bagaimana kualitas sarana dan prasarana pelayanan?', label: ['Buruk', 'Cukup', 'Baik', 'Sangat baik'] },
]

export const PROFIL_OPSI = {
  status: ['Siswa', 'Orang Tua/Wali', 'Alumni', 'GTK', 'Instansi/Umum', 'Mahasiswa'],
  jk: ['Laki-laki', 'Perempuan'],
  usia: ['< 20', '20–30', '31–40', '41–50', '> 50'],
  pendidikan: ['SD', 'SMP', 'SMA', 'D3', 'S1', 'S2+'],
  pekerjaan: ['PNS/TNI/Polri', 'Swasta', 'Wiraswasta', 'Pelajar/Mahasiswa', 'Lainnya'],
  rentan: ['Tidak', 'Disabilitas', 'Lansia', 'Ibu hamil'],
}

export const PROFIL_LABEL = {
  status: 'Saya adalah',
  jk: 'Jenis kelamin',
  usia: 'Usia',
  pendidikan: 'Pendidikan terakhir',
  pekerjaan: 'Pekerjaan',
  rentan: 'Termasuk kelompok rentan?',
}

export const PENGATURAN = {
  namaMadrasah: 'MAN 1 Magelang',
  alamat: 'Jl. Mayjend Bambang Soegeng, Mertoyudan, Magelang',
  resetSelesaiDetik: 10,
  timeoutDetik: 60,
  suaraSelesai: true,
}

// Akun demo (Fase 1). Fase 2: login sungguhan dengan password ter-hash di server.
export const AKUN_DEMO = [
  { username: 'admin', password: 'admin123', nama: 'Operator', peran: 'super', unit_id: null },
  { username: 'kepala', password: 'kepala123', nama: 'Kepala Madrasah', peran: 'pimpinan', unit_id: null },
  { username: 'tu', password: 'tu123', nama: 'Admin Tata Usaha', peran: 'unit', unit_id: 'TU' },
  { username: 'kesiswaan', password: 'kesiswaan123', nama: 'Admin Kesiswaan', peran: 'unit', unit_id: 'KESISWAAN' },
]

export const PERAN_LABEL = { super: 'Super Admin', pimpinan: 'Pimpinan', unit: 'Admin Unit' }
