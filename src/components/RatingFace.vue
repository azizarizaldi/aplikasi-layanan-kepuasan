<script setup>
import { computed } from 'vue'

// Wajah penilaian skala 1–4 (pengganti emoji agar tampil sama di semua perangkat).
// Warna bertingkat dari palet logo: merah → oranye → hijau muda → hijau.
const props = defineProps({
  nilai: { type: Number, required: true },
  size: { type: [Number, String], default: 48 },
})

const WARNA_WAJAH = ['#e0463c', '#f0952a', '#72b83c', '#0f9d58']

const warna = computed(() => WARNA_WAJAH[props.nilai - 1] || '#9aa8a2')
const MULUT = {
  1: 'M15 34.5 Q24 26 33 34.5',
  2: 'M16.5 33 Q24 29.5 31.5 33', // cemberut tipis: negatif ringan, bukan netral
  3: 'M15.5 29.5 Q24 37 32.5 29.5',
}
</script>

<template>
  <svg :width="size" :height="size" viewBox="0 0 48 48" aria-hidden="true" class="wajah">
    <circle cx="24" cy="24" r="22" :fill="warna" />
    <circle cx="24" cy="24" r="22" fill="none" stroke="rgba(0,0,0,.08)" stroke-width="1" />
    <!-- mata -->
    <template v-if="nilai === 4">
      <path d="M13.5 20.5 Q17 16.5 20.5 20.5 M27.5 20.5 Q31 16.5 34.5 20.5" fill="none" stroke="#fff" stroke-width="2.8" stroke-linecap="round" />
    </template>
    <template v-else>
      <circle cx="17" cy="19.5" r="2.8" fill="#fff" />
      <circle cx="31" cy="19.5" r="2.8" fill="#fff" />
    </template>
    <!-- mulut -->
    <path v-if="nilai === 4" d="M13.5 27 Q24 41 34.5 27 Z" fill="#fff" stroke="#fff" stroke-width="2" stroke-linejoin="round" />
    <path v-else :d="MULUT[nilai]" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" />
  </svg>
</template>

<style scoped>
.wajah { display: inline-block; flex-shrink: 0; vertical-align: middle; }
</style>
