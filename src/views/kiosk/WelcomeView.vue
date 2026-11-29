<script setup>
import { ClipboardCheck, BookOpenText } from 'lucide-vue-next'
</script>

<template>
  <section class="welcome">
    <img src="../../assets/logo.png" alt="" class="hero-logo" />
    <p class="salam">Assalamu'alaikum, selamat datang</p>
    <h1>Bagaimana pelayanan kami hari ini?</h1>
    <p class="muted lead">Survei hanya ±1 menit dan <b>tanpa nama</b>. Pendapat Anda dibaca langsung oleh pimpinan untuk perbaikan layanan.</p>
    <div class="aksi">
      <RouterLink to="/survei" class="btn btn-p btn-xl"><ClipboardCheck class="ic" :size="40" :stroke-width="1.75" />Isi Survei Kepuasan</RouterLink>
      <RouterLink to="/layanan" class="btn btn-o btn-xl"><BookOpenText class="ic" :size="40" :stroke-width="1.75" />Info Standar Pelayanan</RouterLink>
    </div>
  </section>
</template>

<style scoped>
.welcome { flex: 1; display: flex; flex-direction: column; align-items: center; justify-content: center; text-align: center; padding: 20px 0 10px; }
.hero-logo { width: 110px; height: 110px; object-fit: contain; margin-bottom: 14px; }
.salam { color: var(--abu); margin: 0 0 4px; font-size: 1.05rem; }
h1 { font-size: clamp(1.8rem, 4vw, 2.7rem); color: var(--hijau); margin-bottom: 8px; }
.lead { max-width: 520px; font-size: 1.1rem; margin: 0 0 28px; }
.aksi { display: grid; grid-template-columns: repeat(2, 280px); gap: 18px; justify-content: center; }
.aksi .btn-xl { min-width: 0; width: 100%; }
@media (max-width: 640px) {
  .btn-xl { min-width: 0; width: 100%; padding: 18px; }
  .aksi { width: 100%; grid-template-columns: 1fr; }
  .hero-logo { width: 80px; height: 80px; }
}
</style>
