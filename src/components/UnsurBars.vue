<script setup>
import { computed } from 'vue'
import { UNSUR, fmt } from '../services/ikm'
import { useDataStore } from '../stores/data'

// urut: 'kode' (U1..U9) atau 'rendah' (terendah dulu)
const props = defineProps({ hasil: Object, urut: { type: String, default: 'kode' }, batas: Number })
const data = useDataStore()

const baris = computed(() => {
  if (!props.hasil?.nrr) return []
  let list = UNSUR.map((u) => ({ u, v: props.hasil.nrr[u], nama: data.pertanyaanMap[u]?.unsur || u }))
  if (props.urut === 'rendah') list.sort((a, b) => a.v - b.v)
  if (props.batas) list = list.slice(0, props.batas)
  return list
})
// nilai < 2,8 merah, < 3,2 kuning
const kelas = (v) => (v < 2.8 ? 'bad' : v < 3.2 ? 'warn' : '')
</script>

<template>
  <div v-if="baris.length">
    <div v-for="b in baris" :key="b.u" class="bar-row">
      <span class="lb" :title="b.nama">{{ b.u }} {{ b.nama }}</span>
      <div class="track"><div class="fill" :class="kelas(b.v)" :style="{ width: (b.v / 4) * 100 + '%' }"></div></div>
      <span class="val">{{ fmt.angka(b.v) }}</span>
    </div>
    <p class="small muted leg">Skala 1–4 · <span class="dot g"></span>baik ≥ 3,20 · <span class="dot y"></span>perlu perhatian · <span class="dot r"></span>&lt; 2,80 lemah</p>
  </div>
  <p v-else class="kosong">Belum ada data pada periode ini.</p>
</template>

<style scoped>
.leg { margin: 8px 0 0; display: flex; align-items: center; gap: 4px; flex-wrap: wrap; }
.dot { width: 9px; height: 9px; border-radius: 50%; display: inline-block; margin-left: 4px; }
.dot.g { background: var(--hijau-logo); }
.dot.y { background: var(--gold-500); }
.dot.r { background: var(--merah-logo); }
</style>
