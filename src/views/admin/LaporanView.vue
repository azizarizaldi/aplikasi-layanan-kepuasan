<script setup>
import { computed, ref } from 'vue'
import { useDataStore } from '../../stores/data'
import { dalamRentang } from '../../services/periode'
import { UNSUR, MUTU, hitungIKM, kelompokkan, unsurTerendah, fmt } from '../../services/ikm'
import { PROFIL_OPSI, PROFIL_LABEL } from '../../data/seed'
import FilterBar from '../../components/FilterBar.vue'
import MutuBadge from '../../components/MutuBadge.vue'
import { Printer } from 'lucide-vue-next'

const data = useDataStore()
const layanan = ref('')

const list = computed(() => data.respondenTerfilter.filter((r) => !layanan.value || r.layanan_kode === layanan.value))
const h = computed(() => hitungIKM(list.value))
const lyn = computed(() => data.layananMap[layanan.value])
const cakupan = computed(() => (lyn.value ? lyn.value.nama : data.unitAktif ? `Unit ${data.unitMap[data.unitAktif]?.nama}` : 'Seluruh layanan'))

const perLayanan = computed(() => {
  const g = kelompokkan(list.value, (r) => r.layanan_kode)
  return [...g.entries()].map(([k, v]) => ({ l: data.layananMap[k], h: hitungIKM(v) })).filter((x) => x.l).sort((a, b) => b.h.ikm - a.h.ikm)
})
const profil = computed(() =>
  ['status', 'jk', 'usia', 'pendidikan', 'pekerjaan'].map((k) => ({
    k,
    item: PROFIL_OPSI[k].map((o) => {
      const n = list.value.filter((r) => r[k] === o).length
      return { o, n, pct: h.value.n ? (n / h.value.n) * 100 : 0 }
    }),
  })),
)
const saran = computed(() => {
  const kode = new Set(list.value.map((r) => r.layanan_kode))
  const s = data.saran.filter((x) => kode.has(x.layanan_kode) && dalamRentang(x.waktu, data.rentang) && (!layanan.value || x.layanan_kode === layanan.value))
  return { total: s.length, selesai: s.filter((x) => x.status === 'selesai').length, proses: s.filter((x) => x.status === 'diproses').length }
})
const lemah = computed(() => unsurTerendah(h.value).slice(0, 3))
const hariIni = new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })
const cetak = () => window.print()
</script>

<template>
  <div>
    <FilterBar>
      <label class="f">
        <span>Layanan</span>
        <select v-model="layanan" class="input">
          <option value="">Semua layanan</option>
          <option v-for="l in data.layananTerlihat" :key="l.kode" :value="l.kode">{{ l.nama }}</option>
        </select>
      </label>
      <button class="btn btn-p" :disabled="!h.n" @click="cetak"><Printer :size="18" /> Cetak / Simpan PDF</button>
    </FilterBar>

    <article class="kertas">
      <header class="kop">
        <img src="../../assets/logo.png" alt="" />
        <div>
          <div class="kemenag">KEMENTERIAN AGAMA REPUBLIK INDONESIA</div>
          <b>{{ data.pengaturan.namaMadrasah?.toUpperCase() }}</b>
          <small>{{ data.pengaturan.alamat }}</small>
        </div>
      </header>

      <h2>LAPORAN HASIL SURVEI KEPUASAN MASYARAKAT</h2>
      <p class="sub">{{ cakupan }} · {{ data.rentang.label }} · {{ fmt.int(h.n) }} responden</p>

      <template v-if="h.n">
        <h4>A. Nilai per Unsur Pelayanan</h4>
        <div class="tbl-wrap">
          <table class="tbl rapat">
            <thead><tr><th>Keterangan</th><th v-for="u in UNSUR" :key="u" class="num">{{ u }}</th></tr></thead>
            <tbody>
              <tr><td>Σ Nilai per unsur</td><td v-for="u in UNSUR" :key="u" class="num">{{ fmt.int(h.total[u]) }}</td></tr>
              <tr><td>NRR per unsur</td><td v-for="u in UNSUR" :key="u" class="num">{{ fmt.angka(h.nrr[u], 3) }}</td></tr>
              <tr><td>NRR tertimbang</td><td v-for="u in UNSUR" :key="u" class="num">{{ fmt.angka(h.tertimbang[u], 3) }}</td></tr>
            </tbody>
          </table>
        </div>
        <p class="small muted ket">
          <template v-for="(u, i) in UNSUR" :key="u">{{ u }} {{ data.pertanyaanMap[u]?.unsur }}{{ i < 8 ? ' · ' : '' }}</template>
        </p>

        <div class="hasil">
          <div><small>IKM unit pelayanan</small><b class="tnum">{{ fmt.angka(h.ikmDasar, 3) }} × 25 = {{ fmt.angka(h.ikm) }}</b></div>
          <div><small>Mutu pelayanan</small><b><MutuBadge :mutu="h.mutu" panjang /></b></div>
          <div><small>Responden puas</small><b class="tnum">{{ fmt.pct(h.puasPct) }}</b></div>
        </div>
        <table class="tbl rapat mutu-tbl">
          <thead><tr><th>Mutu</th><th>Rentang nilai IKM</th><th>Kinerja unit pelayanan</th></tr></thead>
          <tbody>
            <tr v-for="(m, i) in MUTU" :key="m.huruf" :class="{ aktif: h.mutu?.huruf === m.huruf }">
              <td><b>{{ m.huruf }}</b></td>
              <td>{{ fmt.angka(m.huruf === 'D' ? 25 : m.min) }} – {{ i === 0 ? '100,00' : fmt.angka(MUTU[i - 1].min - 0.01) }}</td>
              <td>{{ m.label }}</td>
            </tr>
          </tbody>
        </table>

        <h4>B. Profil Responden</h4>
        <div class="profil">
          <table v-for="p in profil" :key="p.k" class="tbl rapat">
            <thead><tr><th colspan="2">{{ PROFIL_LABEL[p.k] === 'Saya adalah' ? 'Status' : PROFIL_LABEL[p.k] }}</th></tr></thead>
            <tbody>
              <tr v-for="it in p.item" :key="it.o"><td>{{ it.o }}</td><td class="num">{{ it.n }} ({{ fmt.pct(it.pct) }})</td></tr>
            </tbody>
          </table>
        </div>

        <template v-if="!layanan">
          <h4>C. Rekap per Layanan</h4>
          <table class="tbl rapat">
            <thead><tr><th>No</th><th>Layanan</th><th class="num">Responden</th><th class="num">IKM</th><th>Mutu</th></tr></thead>
            <tbody>
              <tr v-for="(x, i) in perLayanan" :key="x.l.kode">
                <td>{{ i + 1 }}</td><td>{{ x.l.nama }}</td><td class="num">{{ fmt.int(x.h.n) }}</td><td class="num">{{ fmt.angka(x.h.ikm) }}</td><td><MutuBadge :mutu="x.h.mutu" /></td>
              </tr>
            </tbody>
          </table>
        </template>

        <h4>{{ layanan ? 'C' : 'D' }}. Saran, Pengaduan & Rencana Tindak Lanjut</h4>
        <p>
          Selama periode ini masuk <b>{{ saran.total }}</b> saran/pengaduan; <b>{{ saran.selesai }}</b> telah selesai ditindaklanjuti
          dan <b>{{ saran.proses }}</b> sedang diproses. Unsur dengan nilai terendah yang menjadi prioritas perbaikan:
        </p>
        <ol>
          <li v-for="u in lemah" :key="u"><b>{{ data.pertanyaanMap[u]?.unsur }}</b> (NRR {{ fmt.angka(h.nrr[u]) }})</li>
        </ol>

        <div class="ttd">
          <div></div>
          <div>
            Magelang, {{ hariIni }}<br />Kepala {{ data.pengaturan.namaMadrasah }}
            <div class="garis">( ..................................... )</div>
          </div>
        </div>
      </template>
      <p v-else class="kosong">Belum ada data survei untuk periode / layanan ini.</p>
    </article>
  </div>
</template>

<style scoped>
.f { display: flex; flex-direction: column; gap: 4px; font-size: 0.8rem; font-weight: 600; color: var(--abu); }
.f .input { padding: 7px 10px; min-width: 150px; max-width: 260px; font-weight: 400; color: var(--teks); }
.kertas { background: #fff; max-width: 900px; margin: 0 auto; padding: 36px 44px; border: 1px solid var(--garis); box-shadow: var(--bayang); font-size: 0.92rem; }
.kop { display: flex; align-items: center; gap: 16px; border-bottom: 3px double var(--teks); padding-bottom: 12px; margin-bottom: 18px; }
.kop img { width: 70px; height: 70px; object-fit: contain; }
.kop div { flex: 1; text-align: center; line-height: 1.35; }
.kemenag { font-size: 0.85rem; font-weight: 600; }
.kop b { display: block; font-size: 1.3rem; color: var(--hijau); }
.kop small { color: var(--abu); }
h2 { text-align: center; font-size: 1.15rem; margin: 0; }
.sub { text-align: center; color: var(--abu); margin: 4px 0 18px; }
h4 { margin: 20px 0 8px; font-size: 0.98rem; color: var(--hijau); }
.rapat th, .rapat td { padding: 5px 7px; }
.ket { margin: 6px 0 12px; }
.hasil { display: grid; grid-template-columns: 1.4fr 1fr 1fr; gap: 10px; margin: 12px 0; }
.hasil div { border: 1px solid var(--garis); border-radius: 10px; padding: 10px 12px; }
.hasil small { display: block; color: var(--abu); font-size: 0.78rem; }
.hasil b { font-size: 1.1rem; }
.mutu-tbl { max-width: 460px; }
.mutu-tbl tr.aktif td { background: var(--hijau-muda); font-weight: 700; }
.profil { display: grid; grid-template-columns: repeat(3, 1fr); gap: 10px; }
.ttd { display: grid; grid-template-columns: 1fr 1fr; margin-top: 30px; text-align: center; }
.garis { margin-top: 70px; }
@media (max-width: 760px) { .kertas { padding: 20px; } .profil, .hasil { grid-template-columns: 1fr; } }
@media print {
  .kertas { border: 0; box-shadow: none; padding: 0; max-width: none; font-size: 11pt; }
  .tbl th { background: #eef4f1 !important; }
  h4 { break-after: avoid; }
  table { break-inside: avoid; }
}
</style>
