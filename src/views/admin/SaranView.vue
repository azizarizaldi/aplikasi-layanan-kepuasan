<script setup>
import { computed, ref, watch } from 'vue'
import { useDataStore } from '../../stores/data'
import { useAuthStore } from '../../stores/auth'
import { useUiStore } from '../../stores/ui'
import { repo } from '../../services/repo'
import { fmt } from '../../services/ikm'
import LayananIcon from '../../components/LayananIcon.vue'
import { Check, Phone, Search } from 'lucide-vue-next'

const data = useDataStore()
const auth = useAuthStore()
const ui = useUiStore()

const STATUS = [
  { id: '', label: 'Semua' },
  { id: 'baru', label: 'Baru' },
  { id: 'diproses', label: 'Diproses' },
  { id: 'selesai', label: 'Selesai' },
]
const status = ref('baru')
const cari = ref('')
const pilihId = ref(null)
const catatan = ref('')
const menyimpan = ref(false)
const toast = ref('')

const jumlah = computed(() => {
  const c = { '': 0, baru: 0, diproses: 0, selesai: 0 }
  for (const s of data.saranTerlihat) {
    c[''] += 1
    c[s.status] += 1
  }
  return c
})
const list = computed(() => {
  const q = cari.value.trim().toLowerCase()
  return data.saranTerlihat
    .filter((s) => (!status.value || s.status === status.value) && (!q || s.isi.toLowerCase().includes(q) || data.layananMap[s.layanan_kode]?.nama.toLowerCase().includes(q)))
    .sort((a, b) => b.waktu.localeCompare(a.waktu))
    .slice(0, 200)
})
const pilih = computed(() => data.saran.find((s) => s.id === pilihId.value) || null)
const layananPilih = computed(() => pilih.value && data.layananMap[pilih.value.layanan_kode])
const bolehUbah = computed(() => layananPilih.value && auth.bolehUbahUnit(layananPilih.value.unit_id))

watch(pilih, (s) => (catatan.value = s?.tindak_lanjut || ''), { immediate: true })
watch(list, (l) => {
  if (!l.some((s) => s.id === pilihId.value)) pilihId.value = l[0]?.id || null
}, { immediate: true })

async function simpan(statusBaru) {
  if (!pilih.value) return
  menyimpan.value = true
  try {
    await repo.updateSaran(pilih.value.id, { status: statusBaru, tindak_lanjut: catatan.value.trim(), ditangani_oleh: auth.user.nama })
    await data.muat()
    toast.value = statusBaru === 'selesai' ? 'Saran ditandai selesai' : 'Tindak lanjut disimpan'
    setTimeout(() => (toast.value = ''), 2200)
  } finally {
    menyimpan.value = false
  }
}
</script>

<template>
  <div>
    <div class="bar">
      <div class="chips">
        <button v-for="s in STATUS" :key="s.id" class="chip" :class="{ on: status === s.id }" @click="status = s.id">
          {{ s.label }} <b>({{ jumlah[s.id] }})</b>
        </button>
      </div>
      <div class="kanan">
        <select v-if="!auth.unitTerkunci" v-model="ui.unit" class="input" aria-label="Unit">
          <option value="">Semua unit</option>
          <option v-for="u in data.units" :key="u.id" :value="u.id">{{ u.nama }}</option>
        </select>
        <div class="cari-wrap"><Search :size="18" class="cari-ic" /><input v-model="cari" class="input" type="search" placeholder="Cari isi saran / layanan…" /></div>
      </div>
    </div>
    <p v-if="auth.isPimpinan" class="info small">Anda masuk sebagai pimpinan: dapat membaca semua saran dan tindak lanjutnya (hanya lihat).</p>

    <div class="layout">
      <section class="panel daftar">
        <button v-for="s in list" :key="s.id" class="item" :class="{ on: s.id === pilihId }" @click="pilihId = s.id">
          <div class="atas">
            <b>{{ data.layananMap[s.layanan_kode]?.nama }}</b>
            <span class="badge" :class="'st-' + s.status">{{ s.status }}</span>
          </div>
          <p>{{ s.isi }}</p>
          <small class="muted">{{ fmt.tglJam(s.waktu) }} · {{ s.status_responden }}</small>
        </button>
        <p v-if="!list.length" class="kosong">Tidak ada saran {{ status ? 'berstatus ' + status : '' }}.</p>
      </section>

      <section v-if="pilih" class="panel detail">
        <h3><LayananIcon :nama="layananPilih?.ikon" :size="20" />{{ layananPilih?.nama }} <span class="badge" :class="'st-' + pilih.status">{{ pilih.status }}</span></h3>
        <p class="muted small">{{ data.unitMap[layananPilih?.unit_id]?.nama }} · {{ pilih.status_responden }} · {{ fmt.tglJam(pilih.waktu) }}</p>
        <blockquote>“{{ pilih.isi }}”</blockquote>
        <p v-if="pilih.no_hp" class="small ln"><Phone :size="15" /> Responden bersedia dihubungi: <b>{{ pilih.no_hp }}</b></p>

        <div class="field">
          <label for="tl">Tindak lanjut</label>
          <textarea id="tl" v-model="catatan" class="input" rows="4" :readonly="!bolehUbah" placeholder="Tuliskan tindakan yang dilakukan unit…"></textarea>
          <small v-if="pilih.diperbarui" class="muted">Terakhir diperbarui {{ fmt.tglJam(pilih.diperbarui) }}<template v-if="pilih.ditangani_oleh"> oleh {{ pilih.ditangani_oleh }}</template></small>
        </div>
        <div v-if="bolehUbah" class="aksi">
          <button class="btn btn-k" :disabled="menyimpan" @click="simpan('diproses')">Simpan & tandai diproses</button>
          <button class="btn btn-p" :disabled="menyimpan || !catatan.trim()" @click="simpan('selesai')"><Check :size="18" /> Selesai</button>
        </div>
        <p v-else class="muted small">Hanya admin unit {{ data.unitMap[layananPilih?.unit_id]?.nama }} atau super admin yang dapat mengubah.</p>
      </section>
    </div>
    <div v-if="toast" class="toast">{{ toast }}</div>
  </div>
</template>

<style scoped>
.bar { display: flex; justify-content: space-between; gap: 12px; flex-wrap: wrap; margin-bottom: 14px; }
.kanan { display: flex; gap: 8px; flex-wrap: wrap; }
.kanan .input { padding: 7px 10px; width: auto; min-width: 180px; }
.kanan .cari-wrap .input { padding-left: 38px; }
.kanan .cari-wrap .cari-ic { left: 12px; }
.info { background: var(--biru-muda); color: var(--biru-teks); border-radius: 8px; padding: 8px 12px; }
.layout { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; align-items: start; }
.daftar { padding: 8px; max-height: calc(100vh - 210px); overflow-y: auto; }
.item { display: block; width: 100%; text-align: left; background: none; border: 0; border-radius: 10px; padding: 10px 12px; cursor: pointer; border-bottom: 1px solid var(--garis); }
.item:hover { background: #f6faf8; }
.item.on { background: var(--hijau-muda); }
.atas { display: flex; justify-content: space-between; gap: 8px; align-items: center; }
.item p { margin: 4px 0; font-size: 0.92rem; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }
.detail { position: sticky; top: 76px; }
.detail h3 { justify-content: flex-start; gap: 8px; }
blockquote { margin: 12px 0; background: var(--kuning-muda); border-left: 5px solid var(--kuning); padding: 12px 14px; border-radius: 8px; font-size: 1.05rem; }
.aksi { display: flex; gap: 10px; flex-wrap: wrap; }
@media (max-width: 1000px) { .layout { grid-template-columns: 1fr; } .detail { position: static; } .daftar { max-height: 420px; } }
</style>
