<script setup>
import { ClipboardList, Clock3, FileCheck } from 'lucide-vue-next'
import RatingFace from '../RatingFace.vue'

// Banner hijau-emas layar pengunjung (gaya website man1magelang-web).
// Slot #judul: isi <h2> (bungkus kata yang ditonjolkan dengan <span>); slot default: paragraf deskripsi.
defineProps({
  eyebrow: String,
  fakta: { type: Array, default: () => [] }, // [{ ikon, teks }]
  art: { type: String, default: 'wajah' }, // wajah | dokumen
})
</script>

<template>
  <header class="hero">
    <div class="hero-tx">
      <span v-if="eyebrow" class="eyebrow">{{ eyebrow }}</span>
      <h2><slot name="judul" /></h2>
      <p v-if="$slots.default"><slot /></p>
      <ul v-if="fakta.length" class="fakta">
        <li v-for="f in fakta" :key="f.teks"><component :is="f.ikon" :size="16" /> {{ f.teks }}</li>
      </ul>
    </div>
    <div class="hero-art" aria-hidden="true">
      <span class="ring"></span>
      <template v-if="art === 'dokumen'">
        <span class="bub f1 c-hijau"><FileCheck :size="38" :stroke-width="1.9" /></span>
        <span class="bub f2 c-emas"><Clock3 :size="24" :stroke-width="2.1" /></span>
        <span class="bub f3 c-biru"><ClipboardList :size="18" :stroke-width="2.2" /></span>
      </template>
      <template v-else>
        <span class="bub f1"><RatingFace :nilai="4" :size="68" /></span>
        <span class="bub f2"><RatingFace :nilai="3" :size="46" /></span>
        <span class="bub f3"><RatingFace :nilai="2" :size="34" /></span>
      </template>
      <span class="star s1"></span><span class="star s2"></span>
    </div>
  </header>
</template>

<style scoped>
.hero {
  position: relative; overflow: hidden; display: grid; grid-template-columns: 1fr auto; align-items: center; gap: 24px;
  padding: 30px 36px 58px; border-radius: 26px; color: #fff;
  background:
    radial-gradient(circle at 88% 15%, rgb(221 185 74 / 0.38), transparent 38%),
    radial-gradient(circle at 0% 100%, rgb(26 138 97 / 0.55), transparent 45%),
    radial-gradient(rgb(255 255 255 / 0.09) 1.2px, transparent 1.6px) 0 0 / 18px 18px,
    linear-gradient(135deg, var(--green-950), var(--green-800) 55%, var(--green-700));
  box-shadow: var(--bayang-lg);
}
.hero::after { content: ""; position: absolute; right: -60px; bottom: -90px; width: 260px; height: 260px; border-radius: 50%; border: 36px solid rgb(201 162 39 / 0.12); }
.hero-tx { position: relative; z-index: 1; }
.eyebrow { display: inline-block; font-size: 0.78rem; font-weight: 700; letter-spacing: 0.1em; text-transform: uppercase; color: var(--gold-400); margin-bottom: 10px; }
h2 { color: #fff; font-size: clamp(1.7rem, 1.2rem + 1.8vw, 2.4rem); line-height: 1.2; letter-spacing: -0.015em; margin: 0 0 8px; }
h2 :slotted(span) { color: var(--gold-400); }
p { margin: 0 0 16px; max-width: 560px; font-size: 1.02rem; color: rgb(255 255 255 / 0.82); }
.fakta { list-style: none; display: flex; flex-wrap: wrap; gap: 8px; margin: 0; padding: 0; }
.fakta li { display: inline-flex; align-items: center; gap: 6px; padding: 6px 13px; border-radius: 999px; font-size: 0.85rem; font-weight: 600; background: rgb(255 255 255 / 0.1); border: 1px solid rgb(255 255 255 / 0.2); backdrop-filter: blur(4px); }
.fakta li svg { color: var(--gold-400); }

.hero-art { position: relative; z-index: 1; width: 210px; height: 160px; }
.ring { position: absolute; inset: 14px 20px; border: 2px dashed rgb(255 255 255 / 0.22); border-radius: 50%; animation: putar 30s linear infinite; }
.bub { position: absolute; display: grid; place-items: center; border-radius: 50%; background: #fff; padding: 6px; box-shadow: 0 14px 28px -10px rgb(0 0 0 / 0.5); animation: melayang 4s ease-in-out infinite; }
.bub :deep(svg) { display: block; }
.f1 { left: 64px; top: 34px; }
.f2 { left: 2px; top: 6px; animation-delay: -1.3s; }
.f3 { right: 4px; bottom: 6px; animation-delay: -2.6s; }
/* varian ikon dokumen: ukuran gelembung mengikuti wajah (68 / 46 / 34 px) */
.c-hijau, .c-emas, .c-biru { color: #fff; }
.f1.c-hijau { width: 80px; height: 80px; background: linear-gradient(135deg, var(--green-500), var(--green-800)); border: 4px solid #fff; }
.f2.c-emas { width: 58px; height: 58px; background: linear-gradient(135deg, var(--gold-400), var(--gold-600)); border: 4px solid #fff; }
.f3.c-biru { width: 46px; height: 46px; background: linear-gradient(135deg, #2aa9dd, #0a6a99); border: 4px solid #fff; }
.star { position: absolute; width: 12px; height: 12px; background: var(--gold-400); clip-path: polygon(50% 0, 62% 38%, 100% 50%, 62% 62%, 50% 100%, 38% 62%, 0 50%, 38% 38%); animation: kedip 2.4s ease-in-out infinite; }
.s1 { right: 22px; top: 12px; }
.s2 { left: 30px; bottom: 18px; width: 9px; height: 9px; animation-delay: -1.2s; }
@keyframes melayang { 50% { transform: translateY(-8px); } }
@keyframes putar { to { transform: rotate(360deg); } }
@keyframes kedip { 50% { opacity: 0.35; transform: scale(0.7); } }
@media (prefers-reduced-motion: reduce) {
  .bub, .ring, .star { animation: none; }
}

@media (max-width: 860px) {
  .hero { grid-template-columns: 1fr; padding: 24px 22px 54px; }
  .hero-art { display: none; }
}
@media (max-width: 640px) {
  .hero { padding: 22px 20px 50px; border-radius: 22px; gap: 0; }
  .hero::after { width: 180px; height: 180px; right: -70px; bottom: -80px; border-width: 26px; }
  .eyebrow { font-size: 0.7rem; margin-bottom: 8px; }
  h2 { font-size: 1.55rem; }
  p { font-size: 0.92rem; margin-bottom: 14px; }
  /* fakta jadi satu baris teks berpemisah titik agar tidak meluber */
  .fakta { gap: 0; flex-wrap: nowrap; }
  .fakta li { padding: 0; background: none; border: 0; backdrop-filter: none; font-size: 0.8rem; white-space: nowrap; color: rgb(255 255 255 / 0.9); }
  .fakta li svg { display: none; }
  .fakta li + li::before { content: "•"; color: var(--gold-400); margin: 0 8px; }
}
@media (max-width: 360px) {
  .fakta { flex-wrap: wrap; row-gap: 4px; }
}
</style>
