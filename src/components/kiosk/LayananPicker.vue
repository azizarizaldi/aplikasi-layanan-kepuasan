<script setup>
import { ref, computed, onBeforeUnmount } from 'vue'
import { RouterLink } from 'vue-router'
import { ArrowRight, Backpack, BriefcaseBusiness, Building2, GraduationCap, LayoutGrid, Search, X } from 'lucide-vue-next'
import LayananIcon from '../LayananIcon.vue'
import { KATEGORI } from '../../data/seed'
import { kelompokPerKategori } from '../../services/layanan'

// Daftar layanan layar pengunjung: kotak cari (menempel di bawah KioskHero), kartu kategori, dan tile per kelompok.
// linkKe(l) → tile menjadi tautan; tanpa itu tile berupa tombol yang memancarkan `pilih`.
// Slot #meta="{ l }": baris info tambahan di bawah nama layanan.
const props = defineProps({
  layanan: { type: Array, default: () => [] },
  terpilih: { type: String, default: '' },
  cta: { type: String, default: '' },
  linkKe: { type: Function, default: null },
})
const emit = defineEmits(['pilih'])

const cari = ref('')
const kat = ref('')
const tampil = computed(() => {
  const q = cari.value.trim().toLowerCase()
  return props.layanan.filter((l) => (!kat.value || l.kategori === kat.value) && (!q || l.nama.toLowerCase().includes(q)))
})
const grup = computed(() => kelompokPerKategori(tampil.value))

const IKON_KAT = { siswa: Backpack, alumni: GraduationCap, umum: Building2, gtk: BriefcaseBusiness }
const KAT_TAB = computed(() => {
  const n = {}
  for (const l of props.layanan) n[l.kategori] = (n[l.kategori] || 0) + 1
  return [
    { id: '', nama: 'Semua Layanan', ikon: LayoutGrid, n: props.layanan.length, cls: 'k-semua' },
    ...KATEGORI.map((k) => ({ id: k.id, nama: k.nama, ikon: IKON_KAT[k.id], n: n[k.id] || 0, cls: 'k-' + k.id })),
  ]
})

// layar sempit (HP): placeholder cari dipendekkan agar tidak terpotong
const mq = typeof window !== 'undefined' ? window.matchMedia('(max-width: 640px)') : null
const sempit = ref(!!mq?.matches)
const ubahSempit = (e) => (sempit.value = e.matches)
mq?.addEventListener('change', ubahSempit)
onBeforeUnmount(() => mq?.removeEventListener('change', ubahSempit))

const tileAttr = (l) => (props.linkKe ? { to: props.linkKe(l) } : { type: 'button', onClick: () => emit('pilih', l.kode) })
</script>

<template>
  <div class="picker">
    <div class="cari">
      <Search :size="20" class="cari-ic" />
      <input v-model="cari" type="search" :placeholder="sempit ? 'Cari layanan…' : 'Ketik nama layanan, mis. legalisir…'" aria-label="Cari layanan" />
      <button v-if="cari" type="button" class="cari-x" aria-label="Hapus pencarian" @click="cari = ''"><X :size="18" /></button>
    </div>

    <div class="kat" role="tablist" aria-label="Kategori layanan">
      <button v-for="k in KAT_TAB" :key="k.id" type="button" class="kat-btn" role="tab" :aria-selected="kat === k.id" :class="[k.cls, { on: kat === k.id }]" @click="kat = k.id">
        <span class="kat-ic"><component :is="k.ikon" :size="19" /></span>
        <span class="kat-lb">{{ k.nama }}</span>
        <span class="kat-n">{{ k.n }} layanan</span>
      </button>
    </div>

    <section v-for="g in grup" :key="g.id + kat" class="grup" :class="'k-' + g.id">
      <h3 v-if="grup.length > 1" class="g-judul">
        <span class="g-ic"><component :is="IKON_KAT[g.id]" :size="17" /></span>{{ g.nama }} <small>{{ g.items.length }}</small>
      </h3>
      <div class="svc-grid">
        <component :is="linkKe ? RouterLink : 'button'" v-for="(l, i) in g.items" :key="l.kode" v-bind="tileAttr(l)" class="svc" :style="{ '--i': Math.min(i, 14) }" :class="{ sel: terpilih === l.kode }">
          <span class="svc-wm" aria-hidden="true"><LayananIcon :nama="l.ikon" :size="120" /></span>
          <span class="svc-top">
            <span class="svc-ic"><LayananIcon :nama="l.ikon" :size="26" /></span>
            <span class="svc-go" aria-hidden="true"><ArrowRight :size="17" :stroke-width="2.4" /></span>
          </span>
          <span class="nm">{{ l.nama }}</span>
          <span v-if="$slots.meta" class="meta"><slot name="meta" :l="l" /></span>
          <span v-if="cta" class="cta">{{ cta }}</span>
        </component>
      </div>
    </section>

    <div v-if="!tampil.length" class="kosong">
      <p>Layanan <b v-if="cari">“{{ cari }}”</b> tidak ditemukan.</p>
      <button type="button" class="btn btn-o btn-sm" @click="(cari = ''), (kat = '')">Tampilkan semua layanan</button>
    </div>
  </div>
</template>

<style scoped>
/* warna per kategori: hijau & emas (website) + biru & merah (logo madrasah) */
.k-semua { --a: var(--green-900); --a-bg: var(--green-50); --a-bd: #cfe7da; --g: linear-gradient(135deg, var(--green-600), var(--green-950)); --sh: rgb(7 53 39 / 0.45); }
.k-siswa { --a: var(--green-700); --a-bg: var(--green-50); --a-bd: #cfe7da; --g: linear-gradient(135deg, var(--green-500), var(--green-800)); --sh: rgb(14 92 65 / 0.45); }
.k-alumni { --a: var(--gold-700); --a-bg: var(--gold-50); --a-bd: var(--gold-200); --g: linear-gradient(135deg, var(--gold-400), var(--gold-600)); --sh: rgb(168 130 26 / 0.45); }
.k-umum { --a: #0a6a99; --a-bg: #ebf7fc; --a-bd: #c4e6f5; --g: linear-gradient(135deg, #2aa9dd, #0a6a99); --sh: rgb(10 106 153 / 0.4); }
.k-gtk { --a: #a8322c; --a-bg: #fdefed; --a-bd: #f6cfca; --g: linear-gradient(135deg, #ec6a5e, #b8322c); --sh: rgb(184 50 44 / 0.4); }

/* cari menempel di tepi bawah hero */
.cari { position: relative; z-index: 2; width: calc(100% - 56px); margin: -29px auto 22px; }
.cari-ic { position: absolute; left: 20px; top: 50%; transform: translateY(-50%); color: var(--hijau); pointer-events: none; }
.cari input { width: 100%; height: 58px; border: 1.5px solid #fff; border-radius: 999px; padding: 0 54px; background: #fff; font-size: 1.02rem; box-shadow: 0 16px 34px -14px rgb(7 53 39 / 0.35), 0 2px 6px rgb(7 53 39 / 0.06); transition: border-color 0.15s, box-shadow 0.15s; }
.cari input::-webkit-search-cancel-button { display: none; }
.cari input:focus { outline: none; border-color: var(--gold-400); box-shadow: 0 16px 34px -14px rgb(7 53 39 / 0.35), 0 0 0 4px var(--gold-200); }
.cari-x { position: absolute; right: 11px; top: 50%; transform: translateY(-50%); width: 36px; height: 36px; border-radius: 50%; border: 0; background: var(--green-50); color: var(--hijau); display: grid; place-items: center; cursor: pointer; }

/* kartu kategori */
.kat { display: grid; grid-template-columns: repeat(5, 1fr); gap: 10px; margin-bottom: 6px; }
.kat-btn { display: grid; grid-template-columns: auto 1fr; grid-template-rows: auto auto; column-gap: 10px; align-items: center; text-align: left; padding: 12px; border-radius: 16px; background: #fff; border: 1.5px solid var(--garis); cursor: pointer; transition: border-color 0.2s, box-shadow 0.2s, background 0.2s, transform 0.2s var(--ease); }
.kat-ic { grid-row: span 2; width: 40px; height: 40px; border-radius: 12px; display: grid; place-items: center; color: #fff; background: var(--g); box-shadow: 0 6px 14px -6px var(--sh); }
.kat-lb { font-weight: 700; font-size: 0.86rem; line-height: 1.2; color: var(--teks); }
.kat-n { font-size: 0.74rem; color: var(--abu); font-weight: 600; }
.kat-btn:hover { border-color: var(--a-bd); transform: translateY(-2px); }
.kat-btn.on { background: var(--a-bg); border-color: var(--a); box-shadow: 0 0 0 3px var(--a-bd); }
.kat-btn.on .kat-n { color: var(--a); }

/* judul kelompok */
.g-judul { display: flex; align-items: center; gap: 10px; font-size: 1.05rem; font-weight: 800; color: var(--teks); margin: 26px 0 12px; }
.g-judul small { font-size: 0.75rem; font-weight: 700; color: var(--a); background: var(--a-bg); border: 1px solid var(--a-bd); border-radius: 999px; padding: 1px 9px; }
.g-judul::after { content: ""; flex: 1; height: 2px; border-radius: 2px; background: linear-gradient(90deg, var(--a-bd), transparent); }
.g-ic { width: 34px; height: 34px; border-radius: 10px; display: grid; place-items: center; color: #fff; background: var(--g); box-shadow: 0 6px 14px -6px var(--sh); }
.grup:first-of-type .g-judul { margin-top: 14px; }

/* tile layanan */
.svc-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(225px, 1fr)); gap: 14px; }
.svc {
  position: relative; overflow: hidden; isolation: isolate; display: flex; flex-direction: column; align-items: flex-start; gap: 10px;
  min-height: 172px; padding: 18px; text-align: left; cursor: pointer; border-radius: 20px; border: 1px solid var(--garis);
  background: linear-gradient(160deg, #fff 55%, var(--a-bg) 100%); box-shadow: var(--bayang);
  color: var(--teks); text-decoration: none; font: inherit;
  transition: transform 0.35s var(--ease), box-shadow 0.35s var(--ease), border-color 0.2s;
  animation: muncul 0.5s var(--ease) both; animation-delay: calc(var(--i) * 35ms);
  -webkit-tap-highlight-color: transparent;
}
/* strip warna di atas, terisi penuh saat disentuh */
.svc::before { content: ""; position: absolute; top: 0; left: 18px; right: 18px; height: 4px; border-radius: 0 0 4px 4px; background: var(--g); transform: scaleX(0.2); transform-origin: left; transition: transform 0.4s var(--ease); }
.svc-wm { position: absolute; z-index: -1; right: -22px; bottom: -26px; color: var(--a); opacity: 0.07; transform: rotate(-14deg); transition: transform 0.5s var(--ease), opacity 0.3s; }
.svc-wm > .ikon-inline { color: inherit; }
.svc-top { display: flex; justify-content: space-between; align-items: flex-start; width: 100%; }
.svc-ic { width: 54px; height: 54px; border-radius: 16px; display: grid; place-items: center; color: #fff; background: var(--g); box-shadow: 0 10px 20px -8px var(--sh); transition: transform 0.35s var(--ease); }
.svc-ic > .ikon-inline { color: inherit; }
.svc-go { width: 34px; height: 34px; border-radius: 50%; display: grid; place-items: center; background: var(--a-bg); color: var(--a); border: 1px solid var(--a-bd); transition: background 0.25s, color 0.25s, transform 0.35s var(--ease); }
.nm { font-weight: 700; font-size: 1.02rem; line-height: 1.3; color: var(--teks); margin-top: 4px; }
.meta { display: flex; flex-direction: column; gap: 3px; font-size: 0.8rem; color: var(--abu); }
.cta { margin-top: auto; font-size: 0.8rem; font-weight: 700; color: var(--a); letter-spacing: 0.01em; }

.svc:hover, .svc:focus-visible, .svc.sel { transform: translateY(-6px); border-color: var(--a-bd); box-shadow: 0 22px 40px -18px var(--sh), 0 2px 6px rgb(7 53 39 / 0.06); }
.svc:hover::before, .svc.sel::before { transform: scaleX(1); }
.svc:hover .svc-wm, .svc.sel .svc-wm { opacity: 0.14; transform: rotate(-4deg) scale(1.12); }
.svc:hover .svc-ic, .svc.sel .svc-ic { transform: rotate(-8deg) scale(1.06); }
.svc:hover .svc-go, .svc.sel .svc-go { background: var(--a); border-color: var(--a); color: #fff; transform: translateX(3px) rotate(-45deg); }
.svc:active { transform: scale(0.97); transition-duration: 0.1s; }
.svc.sel { box-shadow: 0 0 0 3px var(--a), 0 22px 40px -18px var(--sh); }

.kosong { text-align: center; color: var(--abu); padding: 28px 12px; }
.kosong p { margin: 0 0 10px; }

@keyframes muncul { from { opacity: 0; transform: translateY(14px) scale(0.98); } to { opacity: 1; transform: none; } }
@media (prefers-reduced-motion: reduce) {
  .svc, .svc-ic, .svc-go, .svc-wm, .svc::before { animation: none; transition: none; }
}

@media (max-width: 860px) {
  .kat { display: flex; overflow-x: auto; scrollbar-width: none; margin: 0 -16px 6px; padding: 2px 16px 8px; }
  .kat::-webkit-scrollbar { display: none; }
  .kat-btn { flex: 0 0 168px; }
}
@media (max-width: 640px) {
  .cari { width: calc(100% - 24px); margin: -27px auto 16px; }
  .cari input { height: 54px; font-size: 16px; padding: 0 48px; }
  .cari-ic { left: 17px; }

  /* kategori jadi pill satu baris yang bisa digeser */
  .kat { gap: 8px; margin-bottom: 2px; -webkit-mask-image: linear-gradient(90deg, #000 85%, transparent); mask-image: linear-gradient(90deg, #000 85%, transparent); }
  .kat-btn { flex: 0 0 auto; display: inline-flex; align-items: center; gap: 8px; padding: 6px 14px 6px 6px; border-radius: 999px; }
  .kat-ic { width: 32px; height: 32px; border-radius: 50%; }
  .kat-ic svg { width: 16px; height: 16px; }
  .kat-lb { font-size: 0.85rem; white-space: nowrap; }
  .kat-n { display: none; }
  .kat-btn.on { box-shadow: 0 0 0 2px var(--a-bd); }

  .g-judul { font-size: 0.98rem; gap: 8px; margin: 22px 0 10px; }
  .g-ic { width: 30px; height: 30px; border-radius: 9px; }
  .grup:first-of-type .g-judul { margin-top: 12px; }

  .svc-grid { grid-template-columns: repeat(2, 1fr); gap: 10px; }
  .svc { min-height: 146px; padding: 14px 12px 12px 14px; gap: 8px; border-radius: 18px; }
  .svc::before { left: 14px; right: 14px; }
  .svc-ic { width: 44px; height: 44px; border-radius: 13px; }
  .svc-ic svg { width: 22px; height: 22px; }
  .svc-go { width: 30px; height: 30px; }
  .svc-go svg { width: 15px; height: 15px; }
  .svc-wm { right: -30px; bottom: -34px; }
  .nm { font-size: 0.9rem; line-height: 1.28; margin-top: 2px; }
  .meta { font-size: 0.74rem; }
  .cta { font-size: 0.74rem; }
}
@media (max-width: 360px) {
  .svc-grid { grid-template-columns: 1fr; }
  .svc { min-height: 0; }
}
</style>
