<script setup>
import { computed } from 'vue'
import { puasDariMutu } from '../services/ikm'
import RatingFace from './RatingFace.vue'

const props = defineProps({ mutu: Object })
const puas = computed(() => puasDariMutu(props.mutu))
</script>

<template>
  <span v-if="puas === true" class="badge st-puas"><RatingFace :nilai="mutu.huruf === 'A' ? 4 : 3" :size="15" /> Puas</span>
  <span v-else-if="puas === false" class="badge st-tidak"><RatingFace :nilai="mutu.huruf === 'C' ? 2 : 1" :size="15" /> Tidak puas</span>
  <span v-else class="muted small">Belum ada data</span>
</template>
