<script setup>
import { ref } from 'vue'
import { useUiStore } from '../stores/ui'
import { useAuthStore } from '../stores/auth'
import { useDataStore } from '../stores/data'
import { PERIODE_OPSI } from '../services/periode'
import { RefreshCw } from 'lucide-vue-next'

defineProps({ tanpaUnit: Boolean })
const ui = useUiStore()
const auth = useAuthStore()
const data = useDataStore()
const memuat = ref(false)

async function muatUlang() {
  memuat.value = true
  await data.muat()
  memuat.value = false
}
</script>

<template>
  <div class="filter">
    <label class="f">
      <span>Periode</span>
      <select v-model="ui.periode" class="input">
        <option v-for="p in PERIODE_OPSI" :key="p.id" :value="p.id">{{ p.label }}</option>
      </select>
    </label>
    <template v-if="ui.periode === 'custom'">
      <label class="f"><span>Dari</span><input v-model="ui.custom.dari" type="date" class="input" /></label>
      <label class="f"><span>Sampai</span><input v-model="ui.custom.sampai" type="date" class="input" /></label>
    </template>
    <label v-if="!tanpaUnit && !auth.unitTerkunci" class="f">
      <span>Unit</span>
      <select v-model="ui.unit" class="input">
        <option value="">Semua unit</option>
        <option v-for="u in data.units" :key="u.id" :value="u.id">{{ u.nama }}</option>
      </select>
    </label>
    <slot />
    <div class="ket">
      <span class="muted small">{{ data.rentang.label }}</span>
      <button class="btn btn-g btn-sm" :disabled="memuat" title="Ambil data terbaru" @click="muatUlang"><RefreshCw :size="15" :class="{ putar: memuat }" /> {{ memuat ? 'Memuat…' : 'Muat ulang' }}</button>
    </div>
  </div>
</template>

<style scoped>
.filter { display: flex; flex-wrap: wrap; gap: 10px; align-items: flex-end; margin-bottom: 18px; }
.f { display: flex; flex-direction: column; gap: 4px; font-size: 0.8rem; font-weight: 600; color: var(--abu); }
.f .input { padding: 7px 10px; min-width: 150px; font-weight: 400; color: var(--teks); }
.ket { margin-left: auto; display: flex; align-items: center; gap: 8px; }
.putar { animation: putar 0.8s linear infinite; }
@keyframes putar { to { transform: rotate(360deg); } }
@media print { .filter { display: none; } }
</style>
