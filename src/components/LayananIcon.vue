<script setup>
import { computed } from 'vue'
import { IKON_LAYANAN, IKON_DEFAULT } from '../data/ikon'

// kotak: tampil di dalam kotak hijau muda (kartu layanan); tanpa kotak: ikon polos inline
const props = defineProps({
  nama: String,
  size: { type: [Number, String], default: 18 },
  kotak: Boolean,
})
const ikon = computed(() => IKON_LAYANAN[props.nama] || IKON_LAYANAN[IKON_DEFAULT])
</script>

<template>
  <span v-if="kotak" class="ikon-kotak"><component :is="ikon" :size="size" :stroke-width="1.75" aria-hidden="true" /></span>
  <component :is="ikon" v-else :size="size" :stroke-width="1.9" class="ikon-inline" aria-hidden="true" />
</template>

<style scoped>
.ikon-kotak { display: inline-grid; place-items: center; flex-shrink: 0; background: var(--hijau-muda); color: var(--hijau); border-radius: 12px; padding: 0.5em; }
.ikon-inline { color: var(--hijau); vertical-align: -0.2em; flex-shrink: 0; }
</style>
