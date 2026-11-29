<script setup>
import { computed, ref } from 'vue'
import { useDataStore } from '../../stores/data'
import { useAuthStore } from '../../stores/auth'
import { repo } from '../../services/repo'
import { KATEGORI } from '../../data/seed'
import { IKON_LAYANAN } from '../../data/ikon'
import LayananIcon from '../../components/LayananIcon.vue'
import { Pencil, Plus, Search, Trash2, X } from 'lucide-vue-next'

const data = useDataStore()
const auth = useAuthStore()
const katNama = Object.fromEntries(KATEGORI.map((k) => [k.id, k.nama]))

const cari = ref('')
const edit = ref(null) // { form, kodeLama }
const galat = ref('')
const toast = ref('')

const list = computed(() => {
  const q = cari.value.trim().toLowerCase()
  return data.layananTerlihat.filter((l) => !q || l.nama.toLowerCase().includes(q) || l.kode.toLowerCase().includes(q))
})
const kosongkan = () => ({
  kode: '',
  nama: '',
  unit_id: auth.unitTerkunci || data.units[0]?.id,
  kategori: 'siswa',
  ikon: 'FileText',
  waktu: '',
  biaya: 'Gratis (tidak dipungut biaya)',
  produk: '',
  persyaratan: [],
  prosedur: [],
  pengaduan: '',
  survei_aktif: true,
})

function buka(l) {
  galat.value = ''
  const f = l ? JSON.parse(JSON.stringify(l)) : kosongkan()
  edit.value = { form: { ...f, persyaratanTeks: f.persyaratan.join('\n'), prosedurTeks: f.prosedur.join('\n') }, kodeLama: l?.kode || null }
}
function beriTahu(t) {
  toast.value = t
  setTimeout(() => (toast.value = ''), 2200)
}

async function simpan() {
  const { persyaratanTeks, prosedurTeks, ...f } = edit.value.form
  f.kode = f.kode.trim().toUpperCase()
  f.nama = f.nama.trim()
  if (!f.kode || !f.nama) return (galat.value = 'Kode dan nama layanan wajib diisi')
  f.persyaratan = persyaratanTeks.split('\n').map((s) => s.trim()).filter(Boolean)
  f.prosedur = prosedurTeks.split('\n').map((s) => s.trim()).filter(Boolean)
  try {
    await repo.saveLayanan(f, edit.value.kodeLama)
    await data.muat()
    edit.value = null
    beriTahu('Layanan disimpan')
  } catch (e) {
    galat.value = e.message
  }
}
async function toggleSurvei(l) {
  await repo.saveLayanan({ ...l, survei_aktif: !l.survei_aktif }, l.kode)
  await data.muat()
  beriTahu(`Survei ${l.nama} ${!l.survei_aktif ? 'diaktifkan' : 'dinonaktifkan'}`)
}
async function hapus(l) {
  if (!confirm(`Hapus layanan "${l.nama}"?`)) return
  try {
    await repo.deleteLayanan(l.kode)
    await data.muat()
    beriTahu('Layanan dihapus')
  } catch (e) {
    alert(e.message)
  }
}
</script>

<template>
  <div>
    <div class="bar">
      <div class="cari-wrap" style="flex: 1; max-width: 340px"><Search :size="18" class="cari-ic" /><input v-model="cari" class="input" type="search" placeholder="Cari kode / nama layanan…" /></div>
      <button v-if="auth.isSuper" class="btn btn-p" @click="buka(null)"><Plus :size="18" /> Tambah layanan</button>
    </div>
    <p class="small muted">Layanan yang <b>survei-nya nonaktif</b> tetap tampil di Info Standar Pelayanan, tetapi tidak muncul di pilihan survei.</p>

    <section class="panel">
      <div class="tbl-wrap">
        <table class="tbl">
          <thead><tr><th>Kode</th><th>Layanan</th><th>Unit</th><th>Kelompok</th><th>Waktu</th><th>Survei</th><th></th></tr></thead>
          <tbody>
            <tr v-for="l in list" :key="l.kode">
              <td class="muted">{{ l.kode }}</td>
              <td><span class="ln"><LayananIcon :nama="l.ikon" />{{ l.nama }}</span></td>
              <td class="small">{{ data.unitMap[l.unit_id]?.nama }}</td>
              <td class="small muted">{{ katNama[l.kategori] }}</td>
              <td class="small">{{ l.waktu }}</td>
              <td>
                <label class="toggle"><input type="checkbox" :checked="l.survei_aktif" @change="toggleSurvei(l)" /><span class="small">{{ l.survei_aktif ? 'Aktif' : 'Nonaktif' }}</span></label>
              </td>
              <td class="aksi">
                <button class="btn btn-o btn-sm" @click="buka(l)"><Pencil :size="15" /> Ubah</button>
                <button v-if="auth.isSuper" class="btn btn-g btn-sm" @click="hapus(l)"><Trash2 :size="15" /> Hapus</button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </section>

    <div v-if="edit" class="modal-bg" @click.self="edit = null">
      <form class="modal" role="dialog" aria-modal="true" @submit.prevent="simpan">
        <div class="modal-hd">
          <h3>{{ edit.kodeLama ? 'Ubah layanan' : 'Tambah layanan' }}</h3>
          <button type="button" class="btn btn-g btn-sm" aria-label="Tutup" @click="edit = null"><X :size="18" /></button>
        </div>
        <div class="modal-bd">
          <div class="g3">
            <div class="field"><label>Kode</label><input v-model="edit.form.kode" class="input" :readonly="!auth.isSuper" maxlength="8" /></div>
            <div class="field"><label>Ikon</label><div class="ikon-pilih"><LayananIcon :nama="edit.form.ikon" :size="20" kotak /><select v-model="edit.form.ikon" class="input"><option v-for="n in Object.keys(IKON_LAYANAN)" :key="n" :value="n">{{ n }}</option></select></div></div>
            <div class="field"><label>Kelompok pengguna</label>
              <select v-model="edit.form.kategori" class="input"><option v-for="k in KATEGORI" :key="k.id" :value="k.id">{{ k.nama }}</option></select>
            </div>
          </div>
          <div class="field"><label>Nama layanan</label><input v-model="edit.form.nama" class="input" /></div>
          <div class="g2">
            <div class="field"><label>Unit pengelola</label>
              <select v-model="edit.form.unit_id" class="input" :disabled="!auth.isSuper"><option v-for="u in data.units" :key="u.id" :value="u.id">{{ u.nama }}</option></select>
            </div>
            <div class="field"><label>Waktu penyelesaian</label><input v-model="edit.form.waktu" class="input" placeholder="mis. 3 hari kerja" /></div>
            <div class="field"><label>Biaya</label><input v-model="edit.form.biaya" class="input" /></div>
            <div class="field"><label>Produk / hasil layanan</label><input v-model="edit.form.produk" class="input" /></div>
          </div>
          <div class="g2">
            <div class="field"><label>Persyaratan <span class="muted small">(satu per baris)</span></label><textarea v-model="edit.form.persyaratanTeks" class="input" rows="5"></textarea></div>
            <div class="field"><label>Alur / prosedur <span class="muted small">(satu per baris)</span></label><textarea v-model="edit.form.prosedurTeks" class="input" rows="5"></textarea></div>
          </div>
          <div class="field"><label>Kanal pengaduan</label><input v-model="edit.form.pengaduan" class="input" /></div>
          <label class="toggle"><input v-model="edit.form.survei_aktif" type="checkbox" /> Tampilkan di pilihan survei</label>
          <p v-if="galat" class="galat">{{ galat }}</p>
        </div>
        <div class="modal-ft">
          <button type="button" class="btn btn-o" @click="edit = null">Batal</button>
          <button class="btn btn-p">Simpan</button>
        </div>
      </form>
    </div>
    <div v-if="toast" class="toast">{{ toast }}</div>
  </div>
</template>

<style scoped>
.bar { display: flex; justify-content: space-between; gap: 10px; margin-bottom: 8px; flex-wrap: wrap; }
.aksi { white-space: nowrap; text-align: right; }
.g2 { display: grid; grid-template-columns: 1fr 1fr; gap: 0 12px; }
.g3 { display: grid; grid-template-columns: 1fr 1fr 2fr; gap: 0 12px; }
.galat { color: var(--merah); font-weight: 600; margin: 10px 0 0; }
.ikon-pilih { display: flex; gap: 8px; align-items: center; }
@media (max-width: 640px) { .g2, .g3 { grid-template-columns: 1fr; } }
</style>
