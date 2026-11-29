<script setup>
import { Accessibility, ArrowLeft, Megaphone, Timer } from 'lucide-vue-next'
</script>

<template>
  <section class="mk">
    <RouterLink to="/" class="btn btn-g btn-sm" style="padding-left: 0"><ArrowLeft :size="16" /> Kembali</RouterLink>
    <h1>Maklumat Pelayanan</h1>
    <blockquote class="card">
      “Dengan ini, kami menyatakan sanggup menyelenggarakan pelayanan sesuai standar pelayanan yang telah ditetapkan
      dan apabila tidak menepati janji ini, kami siap menerima sanksi sesuai peraturan perundang-undangan yang berlaku.”
      <footer>— Kepala MAN 1 Magelang</footer>
    </blockquote>

    <div class="grid">
      <div class="card">
        <h3><Accessibility :size="20" /> Prioritas Kelompok Rentan</h3>
        <p>Penyandang disabilitas, lansia, dan ibu hamil <b>didahulukan</b> dalam pelayanan. Silakan sampaikan kepada petugas loket.
          Tablet survei menyediakan <b>Mode Aksesibilitas</b> (huruf besar & kontras tinggi) di bagian bawah layar.</p>
      </div>
      <div class="card">
        <h3><Timer :size="20" /> Kompensasi Keterlambatan</h3>
        <p>Apabila layanan selesai melebihi waktu yang tercantum pada standar pelayanan, Anda dapat mengajukan klaim
          kompensasi pelayanan kepada Kepala Tata Usaha dengan menunjukkan bukti permohonan.</p>
      </div>
      <div class="card">
        <h3><Megaphone :size="20" /> Saluran Pengaduan</h3>
        <p>Kotak saran di ruang tunggu, kolom saran pada survei ini, WhatsApp layanan madrasah, atau langsung kepada Kepala Tata Usaha.</p>
      </div>
    </div>
    <p class="small muted">Teks maklumat bersifat contoh dan menyesuaikan dokumen resmi madrasah.</p>
  </section>
</template>

<style scoped>
.mk { max-width: 860px; width: 100%; margin: 0 auto; }
h1 { color: var(--hijau); font-size: 1.7rem; }
blockquote { margin: 0 0 18px; font-size: 1.15rem; font-style: italic; border-left: 6px solid var(--kuning); }
blockquote footer { font-style: normal; font-weight: 700; color: var(--hijau); margin-top: 10px; font-size: 1rem; }
.grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(240px, 1fr)); gap: 12px; }
.grid h3 { color: var(--hijau); font-size: 1.05rem; display: flex; align-items: center; gap: 8px; }
.grid p { margin: 0; }
</style>
