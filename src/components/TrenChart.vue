<script setup>
import { computed, ref } from 'vue'
import { fmt } from '../services/ikm'

// data: [{label, tahun, n, ikm}]
const props = defineProps({ data: Array })
const W = 640
const H = 220
const P = { l: 36, r: 14, t: 14, b: 28 }
const hover = ref(null)

const yMin = computed(() => {
  const v = props.data.filter((d) => d.ikm != null).map((d) => d.ikm)
  return Math.max(0, Math.floor(Math.min(70, ...v) / 5) * 5)
})
const yMax = 100
const x = (i) => P.l + (i * (W - P.l - P.r)) / Math.max(1, props.data.length - 1)
const y = (v) => P.t + ((yMax - v) * (H - P.t - P.b)) / (yMax - yMin.value)
const titik = computed(() => props.data.map((d, i) => ({ ...d, x: x(i), y: d.ikm == null ? null : y(d.ikm) })))
const garis = computed(() => titik.value.filter((t) => t.y != null).map((t) => `${t.x},${t.y}`).join(' '))
const grid = computed(() => {
  const out = []
  for (let v = yMin.value; v <= yMax; v += 5) out.push(v)
  return out
})
</script>

<template>
  <div class="tren">
    <svg :viewBox="`0 0 ${W} ${H}`" role="img" aria-label="Tren IKM bulanan">
      <!-- zona mutu A & B -->
      <rect :x="P.l" :y="y(100)" :width="W - P.l - P.r" :height="y(88.31) - y(100)" fill="#e2f5eb" />
      <rect :x="P.l" :y="y(88.31)" :width="W - P.l - P.r" :height="y(76.61) - y(88.31)" fill="#eef8fd" />
      <text :x="W - P.r - 4" :y="y(100) + 12" text-anchor="end" class="zona">Mutu A</text>
      <text :x="W - P.r - 4" :y="y(88.31) + 12" text-anchor="end" class="zona">Mutu B</text>
      <g v-for="v in grid" :key="v">
        <line :x1="P.l" :x2="W - P.r" :y1="y(v)" :y2="y(v)" stroke="#e3ebe7" />
        <text :x="P.l - 6" :y="y(v) + 4" text-anchor="end" class="ax">{{ v }}</text>
      </g>
      <polyline :points="garis" fill="none" stroke="#05734f" stroke-width="2.5" stroke-linejoin="round" />
      <g v-for="(t, i) in titik" :key="i">
        <text :x="t.x" :y="H - 8" text-anchor="middle" class="ax">{{ t.label }}</text>
        <circle v-if="t.y != null" :cx="t.x" :cy="t.y" :r="hover === i ? 6 : 4" fill="#00b16c" stroke="#fff" stroke-width="2" />
        <rect :x="t.x - 20" :y="P.t" width="40" :height="H - P.t - P.b" fill="transparent" @mouseenter="hover = i" @mouseleave="hover = null" />
      </g>
    </svg>
    <div v-if="hover != null && titik[hover]" class="tip" :style="{ left: (titik[hover].x / W) * 100 + '%' }">
      <b>{{ titik[hover].label }} {{ titik[hover].tahun }}</b><br />
      IKM {{ fmt.angka(titik[hover].ikm) }} · {{ fmt.int(titik[hover].n) }} responden
    </div>
  </div>
</template>

<style scoped>
.tren { position: relative; }
svg { width: 100%; height: auto; display: block; }
.ax { font-size: 11px; fill: #5b6b64; }
.zona { font-size: 10px; fill: #05734f; opacity: 0.7; }
.tip { position: absolute; top: 0; transform: translateX(-50%); background: var(--hijau-tua); color: #fff; font-size: 0.78rem; padding: 6px 10px; border-radius: 8px; pointer-events: none; white-space: nowrap; }
</style>
