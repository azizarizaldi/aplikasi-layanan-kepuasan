<script setup>
import { computed } from 'vue'
import { useDataStore } from '../../stores/data'
import { hitungIKM, kelompokkan, trenBulanan, unsurTerendah, fmt, puasDariMutu } from '../../services/ikm'
import FilterBar from '../../components/FilterBar.vue'
import MutuBadge from '../../components/MutuBadge.vue'
import PuasBadge from '../../components/PuasBadge.vue'
import UnsurBars from '../../components/UnsurBars.vue'
import TrenChart from '../../components/TrenChart.vue'
import LayananIcon from '../../components/LayananIcon.vue'
import { ArrowRight, TriangleAlert } from 'lucide-vue-next'

const data = useDataStore()

const hasil = computed(() => hitungIKM(data.respondenTerfilter))
const perLayanan = computed(() => {
  const g = kelompokkan(data.respondenTerfilter, (r) => r.layanan_kode)
  return [...g.entries()]
    .map(([kode, list]) => ({ l: data.layananMap[kode], h: hitungIKM(list) }))
    .filter((x) => x.l)
    .sort((a, b) => b.h.ikm - a.h.ikm)
})
const tidakPuas = computed(() => perLayanan.value.filter((x) => puasDariMutu(x.h.mutu) === false))
const saranBaru = computed(() => data.saranTerlihat.filter((s) => s.status === 'baru').length)
const saranProses = computed(() => data.saranTerlihat.filter((s) => s.status === 'diproses').length)
const tren = computed(() => trenBulanan(data.respondenUnit, new Date(), 12))
const terlemah = computed(() => unsurTerendah(hasil.value)[0])

const profil = computed(() => {
  const n = data.respondenTerfilter.length || 1
  const g = kelompokkan(data.respondenTerfilter, (r) => r.status)
  return [...g.entries()].map(([k, v]) => ({ k, pct: (v.length / n) * 100 })).sort((a, b) => b.pct - a.pct)
})
</script>

<template>
  <div>
    <FilterBar />

    <div class="kpis">
      <div class="kpi utama">
        <small>Nilai IKM</small>
        <b class="tnum">{{ fmt.angka(hasil.ikm) }}</b>
        <div class="row"><MutuBadge :mutu="hasil.mutu" panjang /><PuasBadge :mutu="hasil.mutu" /></div>
      </div>
      <div class="kpi">
        <small>Responden</small>
        <b class="tnum">{{ fmt.int(hasil.n) }}</b>
        <span class="muted small">{{ fmt.pct(hasil.puasPct) }} merasa puas</span>
      </div>
      <RouterLink :to="{ name: 'saran' }" class="kpi link">
        <small>Saran baru</small>
        <b class="tnum" :class="{ merah: saranBaru }">{{ saranBaru }}</b>
        <span class="muted small">{{ saranProses }} sedang diproses</span>
      </RouterLink>
      <RouterLink :to="{ name: 'kepuasan' }" class="kpi link">
        <small>Layanan tidak puas</small>
        <b class="tnum" :class="{ merah: tidakPuas.length }">{{ tidakPuas.length }}</b>
        <span class="muted small">dari {{ perLayanan.length }} layanan yang dinilai</span>
      </RouterLink>
    </div>

    <div v-if="tidakPuas.length" class="alert">
      <TriangleAlert :size="18" class="alert-ic" />
      <b>Perlu perhatian:</b>
      pengunjung <b>tidak puas</b> dengan
      <template v-for="(x, i) in tidakPuas" :key="x.l.kode">
        <RouterLink :to="{ name: 'kepuasan', query: { kode: x.l.kode } }">{{ x.l.nama }}</RouterLink>{{ i < tidakPuas.length - 1 ? ', ' : '' }}
      </template>.
    </div>

    <div class="grid2">
      <section class="panel">
        <h3>Nilai per Unsur <span v-if="terlemah" class="small muted">Terlemah: {{ data.pertanyaanMap[terlemah]?.unsur }}</span></h3>
        <UnsurBars :hasil="hasil" />
      </section>
      <section class="panel">
        <h3>Tren IKM Bulanan <span class="small muted">12 bulan terakhir</span></h3>
        <TrenChart :data="tren" />
        <div class="profil">
          <small class="muted">Responden periode ini:</small>
          <span v-for="p in profil" :key="p.k" class="badge" style="background: var(--latar)">{{ p.k }} {{ fmt.pct(p.pct) }}</span>
        </div>
      </section>
    </div>

    <section class="panel">
      <h3>Kepuasan per Layanan <RouterLink :to="{ name: 'kepuasan' }" class="btn btn-g btn-sm">Lihat detail <ArrowRight :size="16" /></RouterLink></h3>
      <div class="tbl-wrap">
        <table class="tbl">
          <thead>
            <tr><th>Layanan</th><th>Unit</th><th class="num">Responden</th><th style="width: 22%">Puas / Tidak puas</th><th class="num">IKM</th><th>Mutu</th><th>Kesimpulan</th><th>Unsur terendah</th></tr>
          </thead>
          <tbody>
            <tr v-for="x in perLayanan" :key="x.l.kode" class="klik" @click="$router.push({ name: 'kepuasan', query: { kode: x.l.kode } })">
              <td><span class="ln"><LayananIcon :nama="x.l.ikon" />{{ x.l.nama }}</span></td>
              <td class="muted">{{ data.unitMap[x.l.unit_id]?.nama }}</td>
              <td class="num">{{ fmt.int(x.h.n) }}</td>
              <td>
                <div class="split"><i class="p" :style="{ width: x.h.puasPct + '%' }"></i><i class="t" :style="{ width: 100 - x.h.puasPct + '%' }"></i></div>
                <small class="muted">{{ fmt.pct(x.h.puasPct) }} puas</small>
              </td>
              <td class="num">{{ fmt.angka(x.h.ikm) }}</td>
              <td><MutuBadge :mutu="x.h.mutu" /></td>
              <td><PuasBadge :mutu="x.h.mutu" /></td>
              <td class="muted small">{{ data.pertanyaanMap[unsurTerendah(x.h)[0]]?.unsur }}</td>
            </tr>
          </tbody>
        </table>
        <p v-if="!perLayanan.length" class="kosong">Belum ada survei pada periode ini.</p>
      </div>
    </section>
  </div>
</template>

<style scoped>
.kpis { display: grid; grid-template-columns: repeat(4, 1fr); gap: 14px; margin-bottom: 16px; }
.kpi { background: #fff; border: 1px solid var(--garis); border-radius: var(--radius); padding: 14px 16px; display: flex; flex-direction: column; gap: 4px; box-shadow: var(--bayang); text-decoration: none; color: inherit; }
.kpi small { color: var(--abu); font-weight: 600; font-size: 0.8rem; text-transform: uppercase; letter-spacing: 0.04em; }
.kpi b { font-size: 2rem; line-height: 1.1; }
.kpi b.merah { color: var(--merah); }
.kpi.utama { border-top: 5px solid var(--kuning); }
.kpi.utama b { color: var(--hijau); font-size: 2.4rem; }
.kpi.link:hover { border-color: var(--hijau-logo); }
.row { display: flex; gap: 6px; flex-wrap: wrap; }
.alert { background: var(--merah-muda); border-left: 5px solid var(--merah); border-radius: 10px; padding: 10px 14px; margin-bottom: 16px; }
.alert a { color: var(--merah); font-weight: 700; }
.alert-ic { color: var(--merah); vertical-align: -0.25em; margin-right: 4px; }
.grid2 { display: grid; grid-template-columns: 1fr 1.2fr; gap: 16px; margin-bottom: 16px; }
.profil { display: flex; flex-wrap: wrap; gap: 6px; align-items: center; margin-top: 10px; }
@media (max-width: 1100px) { .kpis { grid-template-columns: repeat(2, 1fr); } .grid2 { grid-template-columns: 1fr; } }
@media (max-width: 520px) { .kpis { grid-template-columns: 1fr; } }
</style>
