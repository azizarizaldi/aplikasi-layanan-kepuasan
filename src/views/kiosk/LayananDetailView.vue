<script setup>
import { ref, onMounted } from 'vue'
import { useRoute } from 'vue-router'
import { repo } from '../../services/repo'
import { UNITS } from '../../data/seed'
import { ArrowLeft, ClipboardCheck } from 'lucide-vue-next'
import LayananIcon from '../../components/LayananIcon.vue'

const route = useRoute()
const l = ref(null)
const dimuat = ref(false)
const tab = ref('persyaratan')
const unitNama = Object.fromEntries(UNITS.map((u) => [u.id, u.nama]))

onMounted(async () => {
  l.value = await repo.getLayananByKode(route.params.kode)
  dimuat.value = true
})

const TABS = [
  { id: 'persyaratan', label: 'Persyaratan' },
  { id: 'prosedur', label: 'Alur / Prosedur' },
  { id: 'produk', label: 'Hasil Layanan' },
  { id: 'pengaduan', label: 'Pengaduan' },
]
</script>

<template>
  <section v-if="l" class="detail">
    <RouterLink to="/layanan" class="btn btn-g btn-sm back"><ArrowLeft :size="16" /> Semua layanan</RouterLink>
    <div class="judul">
      <LayananIcon :nama="l.ikon" :size="34" kotak />
      <div>
        <h1>{{ l.nama }}</h1>
        <p class="muted">Unit pengelola: {{ unitNama[l.unit_id] }}</p>
      </div>
    </div>

    <div class="kv">
      <div><small>Waktu penyelesaian</small><b>{{ l.waktu }}</b></div>
      <div><small>Biaya</small><b>{{ l.biaya }}</b></div>
      <div><small>Hasil layanan</small><b>{{ l.produk }}</b></div>
    </div>

    <div class="tabs" role="tablist">
      <button v-for="t in TABS" :key="t.id" role="tab" :aria-selected="tab === t.id" :class="{ on: tab === t.id }" @click="tab = t.id">{{ t.label }}</button>
    </div>

    <div class="isi card">
      <ol v-if="tab === 'persyaratan'">
        <li v-for="(s, i) in l.persyaratan" :key="i">{{ s }}</li>
      </ol>
      <ol v-else-if="tab === 'prosedur'" class="alur">
        <li v-for="(s, i) in l.prosedur" :key="i">{{ s }}</li>
      </ol>
      <p v-else-if="tab === 'produk'">{{ l.produk }}</p>
      <p v-else>{{ l.pengaduan }}</p>
    </div>
    <p class="small muted">Isi standar pelayanan bersifat contoh dan akan disesuaikan dengan dokumen resmi madrasah.</p>

    <RouterLink v-if="l.survei_aktif" :to="{ name: 'survei', query: { layanan: l.kode } }" class="btn btn-p nilai"><ClipboardCheck :size="22" /> Nilai layanan ini</RouterLink>
  </section>
  <section v-else-if="dimuat" class="kosong">
    <p>Layanan tidak ditemukan.</p>
    <RouterLink to="/layanan" class="btn btn-o"><ArrowLeft :size="18" /> Kembali</RouterLink>
  </section>
</template>

<style scoped>
.detail { max-width: 780px; width: 100%; margin: 0 auto; }
.back { margin-bottom: 8px; padding-left: 0; }
.judul { display: flex; gap: 14px; align-items: center; margin-bottom: 16px; }
h1 { color: var(--hijau); font-size: 1.6rem; margin: 0; }
.judul p { margin: 2px 0 0; }
.kv { display: grid; grid-template-columns: repeat(3, 1fr); gap: 10px; margin-bottom: 18px; }
.kv div { background: #fff; border: 1px solid var(--garis); border-top: 4px solid var(--kuning); border-radius: 10px; padding: 10px 12px; }
.kv small { display: block; color: var(--abu); font-size: 0.8rem; }
.tabs { display: flex; gap: 4px; border-bottom: 2px solid var(--garis); margin-bottom: 12px; overflow-x: auto; }
.tabs button { border: 0; background: none; padding: 10px 14px; cursor: pointer; color: var(--abu); font-weight: 600; border-bottom: 3px solid transparent; margin-bottom: -2px; white-space: nowrap; }
.tabs button.on { color: var(--hijau); border-bottom-color: var(--hijau); }
.isi { font-size: 1.05rem; margin-bottom: 8px; }
.isi ol { margin: 0; padding-left: 1.4em; }
.isi li { margin-bottom: 6px; }
.nilai { margin-top: 14px; width: 100%; padding: 16px; font-size: 1.1rem; }
@media (max-width: 640px) { .kv { grid-template-columns: 1fr; } }
</style>
