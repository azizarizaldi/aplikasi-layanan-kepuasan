<script setup>
import { ref } from 'vue'
import { useDataStore } from '../../stores/data'
import { repo } from '../../services/repo'
import { fmt } from '../../services/ikm'
import { bunyiSelesai } from '../../services/suara'
import { Volume2 } from 'lucide-vue-next'

const data = useDataStore()
const form = ref({ suaraSelesai: true, ...data.pengaturan })
const toast = ref('')
const reset = ref(false)

function beriTahu(t) {
  toast.value = t
  setTimeout(() => (toast.value = ''), 2200)
}
async function simpan() {
  form.value.resetSelesaiDetik = Math.max(3, Number(form.value.resetSelesaiDetik) || 10)
  form.value.timeoutDetik = Math.max(20, Number(form.value.timeoutDetik) || 60)
  await repo.savePengaturan(form.value)
  await data.muat()
  beriTahu('Pengaturan disimpan')
}
async function resetDemo() {
  if (!confirm('Hapus semua data survei dan kembalikan ke data contoh awal?')) return
  reset.value = true
  await repo.resetDemo()
  await data.muat()
  form.value = { ...data.pengaturan }
  reset.value = false
  beriTahu('Data demo dikembalikan')
}
</script>

<template>
  <div class="wrap">
    <form class="panel" @submit.prevent="simpan">
      <h3>Identitas & Kiosk</h3>
      <div class="field"><label for="nm">Nama madrasah</label><input id="nm" v-model="form.namaMadrasah" class="input" /></div>
      <div class="field"><label for="al">Alamat (untuk kop laporan)</label><input id="al" v-model="form.alamat" class="input" /></div>
      <div class="g2">
        <div class="field">
          <label for="rs">Kembali ke layar awal setelah selesai (detik)</label>
          <input id="rs" v-model.number="form.resetSelesaiDetik" type="number" min="3" class="input" />
        </div>
        <div class="field">
          <label for="to">Batal otomatis bila tidak disentuh (detik)</label>
          <input id="to" v-model.number="form.timeoutDetik" type="number" min="20" class="input" />
        </div>
      </div>
      <div class="suara">
        <label class="toggle"><input v-model="form.suaraSelesai" type="checkbox" /> Bunyikan suara saat survei selesai dikirim</label>
        <button type="button" class="btn btn-o btn-sm" @click="bunyiSelesai()"><Volume2 :size="16" /> Coba bunyi</button>
      </div>
      <button class="btn btn-p">Simpan</button>
    </form>

    <section class="panel">
      <h3>Data Demo</h3>
      <p class="small">
        Versi demo menyimpan data di browser perangkat ini. Saat ini ada <b>{{ fmt.int(data.responden.length) }}</b> jawaban survei
        dan <b>{{ fmt.int(data.saran.length) }}</b> saran (termasuk data contoh).
      </p>
      <p class="small muted">Pada versi produksi (Fase 2), data tersimpan di server lokal madrasah sehingga tablet, HP, dan laptop admin memakai data yang sama.</p>
      <button class="btn btn-m" :disabled="reset" @click="resetDemo">Kembalikan ke data contoh awal</button>
    </section>
    <div v-if="toast" class="toast">{{ toast }}</div>
  </div>
</template>

<style scoped>
.wrap { display: grid; gap: 16px; max-width: 760px; }
.g2 { display: grid; grid-template-columns: 1fr 1fr; gap: 0 12px; }
.suara { display: flex; align-items: center; justify-content: space-between; gap: 12px; flex-wrap: wrap; margin: 4px 0 18px; padding: 12px 14px; background: var(--latar); border-radius: 10px; }
@media (max-width: 640px) { .g2 { grid-template-columns: 1fr; } }
</style>
