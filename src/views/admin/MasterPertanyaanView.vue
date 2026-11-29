<script setup>
import { ref } from 'vue'
import { useDataStore } from '../../stores/data'
import { repo } from '../../services/repo'
import { PERTANYAAN } from '../../data/seed'
import RatingFace from '../../components/RatingFace.vue'

const data = useDataStore()
const form = ref(JSON.parse(JSON.stringify(data.pertanyaan)))
const toast = ref('')

async function simpan() {
  await repo.savePertanyaan(form.value)
  await data.muat()
  toast.value = 'Pertanyaan disimpan'
  setTimeout(() => (toast.value = ''), 2200)
}
function kembalikan() {
  if (confirm('Kembalikan semua teks pertanyaan ke bawaan?')) form.value = JSON.parse(JSON.stringify(PERTANYAAN))
}
</script>

<template>
  <div>
    <p class="muted small info">
      Sembilan unsur mengikuti PermenPAN-RB No. 14 Tahun 2017 dan tidak dapat dihapus. Teks pertanyaan dan label jawaban boleh
      disesuaikan agar mudah dipahami. Nilai tetap dihitung 1–4 sesuai urutan pilihan.
    </p>
    <div v-for="p in form" :key="p.kode" class="panel q">
      <div class="hd"><span class="kode">{{ p.kode }}</span><b>{{ p.unsur }}</b></div>
      <div class="field"><label>Teks pertanyaan</label><input v-model="p.teks" class="input" /></div>
      <div class="labels">
        <div v-for="(l, i) in p.label" :key="i" class="field">
          <label class="ln"><RatingFace :nilai="i + 1" :size="20" /> Nilai {{ i + 1 }}</label>
          <input v-model="p.label[i]" class="input" />
        </div>
      </div>
    </div>
    <div class="aksi">
      <button class="btn btn-o" @click="kembalikan">Kembalikan ke bawaan</button>
      <button class="btn btn-p" @click="simpan">Simpan perubahan</button>
    </div>
    <div v-if="toast" class="toast">{{ toast }}</div>
  </div>
</template>

<style scoped>
.info { max-width: 760px; }
.q { margin-bottom: 12px; }
.hd { display: flex; gap: 10px; align-items: center; margin-bottom: 10px; }
.kode { background: var(--hijau); color: #fff; font-weight: 700; border-radius: 8px; padding: 2px 8px; font-size: 0.85rem; }
.labels { display: grid; grid-template-columns: repeat(4, 1fr); gap: 10px; }
.labels .field { margin-bottom: 0; }
.aksi { display: flex; justify-content: flex-end; gap: 10px; position: sticky; bottom: 0; background: var(--latar); padding: 12px 0; }
@media (max-width: 760px) { .labels { grid-template-columns: 1fr 1fr; } }
</style>
