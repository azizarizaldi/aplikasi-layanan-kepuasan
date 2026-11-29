<script setup>
import { ref, computed, onMounted } from 'vue'
import { repo } from '../../services/repo'
import { KATEGORI, UNITS } from '../../data/seed'
import { ArrowLeft, Search } from 'lucide-vue-next'
import LayananIcon from '../../components/LayananIcon.vue'
import { kelompokPerKategori } from '../../services/layanan'

const layanan = ref([])
const cari = ref('')
const kat = ref('')
const unitNama = Object.fromEntries(UNITS.map((u) => [u.id, u.nama]))

onMounted(async () => (layanan.value = await repo.getLayanan()))

const tampil = computed(() => {
  const q = cari.value.trim().toLowerCase()
  return layanan.value.filter((l) => (!kat.value || l.kategori === kat.value) && (!q || l.nama.toLowerCase().includes(q)))
})
const grup = computed(() => kelompokPerKategori(tampil.value))
</script>

<template>
  <section>
    <div class="hd">
      <div>
        <h1>Info Standar Pelayanan</h1>
        <p class="muted">Persyaratan, alur, lama proses, dan biaya setiap layanan di MAN 1 Magelang.</p>
      </div>
      <RouterLink to="/" class="btn btn-o"><ArrowLeft :size="18" /> Kembali</RouterLink>
    </div>
    <div class="cari-wrap"><Search :size="20" class="cari-ic" /><input v-model="cari" class="input cari" type="search" placeholder="Cari layanan…" aria-label="Cari layanan" /></div>
    <div class="chips" style="margin: 12px 0 18px">
      <button class="chip" :class="{ on: !kat }" @click="kat = ''">Semua</button>
      <button v-for="k in KATEGORI" :key="k.id" class="chip" :class="{ on: kat === k.id }" @click="kat = k.id">{{ k.nama }}</button>
    </div>
    <section v-for="g in grup" :key="g.id">
      <h3 v-if="grup.length > 1" class="grup-judul">{{ g.nama }} <span>{{ g.items.length }}</span></h3>
      <div class="grid">
        <RouterLink v-for="l in g.items" :key="l.kode" :to="`/layanan/${l.kode}`" class="item">
          <LayananIcon :nama="l.ikon" :size="22" kotak />
          <div>
            <b>{{ l.nama }}</b>
            <small>{{ unitNama[l.unit_id] }} · {{ l.waktu }}</small>
          </div>
        </RouterLink>
      </div>
    </section>
    <p v-if="!tampil.length" class="kosong">Layanan tidak ditemukan.</p>
  </section>
</template>

<style scoped>
.hd { display: flex; justify-content: space-between; align-items: flex-start; gap: 12px; flex-wrap: wrap; }
h1 { color: var(--hijau); font-size: 1.7rem; margin-bottom: 2px; }
.hd p { margin: 0 0 14px; }
.cari { font-size: 1.05rem; padding: 12px 14px 12px 44px; }
.grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(250px, 1fr)); gap: 10px; }
.item { display: flex; gap: 12px; align-items: center; background: #fff; border: 1.5px solid var(--garis); border-radius: 12px; padding: 10px 14px; min-height: 68px; text-decoration: none; color: var(--teks); transition: border-color 0.15s, box-shadow 0.15s; }
.item:hover { border-color: var(--hijau-logo); box-shadow: var(--bayang); }
.item b { display: block; line-height: 1.3; }
.item small { color: var(--abu); }
</style>
