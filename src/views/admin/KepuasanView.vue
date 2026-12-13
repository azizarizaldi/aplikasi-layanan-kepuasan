<script setup>
import { computed, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useDataStore } from '../../stores/data'
import { dalamRentang } from '../../services/periode'
import { hitungIKM, kelompokkan, fmt, puasDariMutu } from '../../services/ikm'
import FilterBar from '../../components/FilterBar.vue'
import MutuBadge from '../../components/MutuBadge.vue'
import PuasBadge from '../../components/PuasBadge.vue'
import UnsurBars from '../../components/UnsurBars.vue'
import LayananIcon from '../../components/LayananIcon.vue'
import RatingFace from '../../components/RatingFace.vue'
import { ArrowRight } from 'lucide-vue-next'

const data = useDataStore()
const route = useRoute()
const router = useRouter()
const urut = ref('puas')

const semua = computed(() => {
  const g = kelompokkan(data.respondenTerfilter, (r) => r.layanan_kode)
  return data.layananTerlihat.map((l) => ({ l, h: hitungIKM(g.get(l.kode) || []) }))
})
const daftar = computed(() => {
  const ada = semua.value.filter((x) => x.h.n)
  const fns = {
    puas: (a, b) => b.h.ikm - a.h.ikm,
    tidak: (a, b) => a.h.ikm - b.h.ikm,
    responden: (a, b) => b.h.n - a.h.n,
  }
  return ada.sort(fns[urut.value])
})
const belumDinilai = computed(() => semua.value.filter((x) => !x.h.n))
const ringkas = computed(() => {
  const p = daftar.value.filter((x) => puasDariMutu(x.h.mutu)).length
  return { puas: p, tidak: daftar.value.length - p }
})

const kodeAktif = computed(() => route.query.kode || daftar.value.find((x) => puasDariMutu(x.h.mutu) === false)?.l.kode || daftar.value[0]?.l.kode)
const aktif = computed(() => semua.value.find((x) => x.l.kode === kodeAktif.value))
function pilih(kode) {
  router.replace({ query: { ...route.query, kode } })
}
const saranAktif = computed(() =>
  data.saran
    .filter((s) => s.layanan_kode === kodeAktif.value && dalamRentang(s.waktu, data.rentang))
    .sort((a, b) => b.waktu.localeCompare(a.waktu))
    .slice(0, 4),
)
</script>

<template>
  <div>
    <FilterBar>
      <label class="f">
        <span>Urutkan</span>
        <select v-model="urut" class="input">
          <option value="puas">Paling puas</option>
          <option value="tidak">Paling tidak puas</option>
          <option value="responden">Responden terbanyak</option>
        </select>
      </label>
    </FilterBar>

    <div class="ringkas">
      <span class="badge st-puas"><RatingFace :nilai="4" :size="16" /> {{ ringkas.puas }} layanan puas</span>
      <span class="badge st-tidak"><RatingFace :nilai="1" :size="16" /> {{ ringkas.tidak }} layanan tidak puas</span>
      <span v-if="belumDinilai.length" class="badge" style="background: var(--latar)">{{ belumDinilai.length }} belum ada penilaian</span>
      <span class="muted small">Puas = mutu A (Sangat Baik) / B (Baik) · Tidak puas = mutu C (Kurang Baik) / D (Tidak Baik) · Per orang: puas bila rata-rata jawabannya ≥ 3,06 dari 4</span>
    </div>

    <div class="layout">
      <section class="panel">
        <h3>Semua layanan <span class="small muted">klik untuk lihat detail</span></h3>
        <div class="tbl-wrap">
          <table class="tbl">
            <thead><tr><th>Layanan</th><th class="num">Resp.</th><th style="width: 26%">Puas / Tidak</th><th class="num">Nilai</th><th>Kesimpulan</th></tr></thead>
            <tbody>
              <tr v-for="x in daftar" :key="x.l.kode" class="klik" :class="{ aktif: x.l.kode === kodeAktif, merah: puasDariMutu(x.h.mutu) === false }" @click="pilih(x.l.kode)">
                <td><span class="ln"><LayananIcon :nama="x.l.ikon" />{{ x.l.nama }}</span></td>
                <td class="num">{{ fmt.int(x.h.n) }}</td>
                <td>
                  <div class="split"><i class="p" :style="{ width: x.h.puasPct + '%' }"></i><i class="t" :style="{ width: 100 - x.h.puasPct + '%' }"></i></div>
                  <small class="muted">{{ fmt.pct(x.h.puasPct) }} puas</small>
                </td>
                <td class="num">{{ fmt.angka(x.h.ikm) }} <MutuBadge :mutu="x.h.mutu" /></td>
                <td><PuasBadge :mutu="x.h.mutu" /></td>
              </tr>
            </tbody>
          </table>
          <p v-if="!daftar.length" class="kosong">Belum ada penilaian pada periode ini.</p>
        </div>
      </section>

      <section v-if="aktif" class="panel detail">
        <h3 class="judul-detail"><LayananIcon :nama="aktif.l.ikon" :size="22" kotak />{{ aktif.l.nama }}</h3>
        <p class="muted small sub">{{ data.unitMap[aktif.l.unit_id]?.nama }} · {{ fmt.int(aktif.h.n) }} responden · {{ data.rentang.label }}</p>

        <template v-if="aktif.h.n">
          <div class="verdict" :class="puasDariMutu(aktif.h.mutu) ? 'ok' : 'bad'">
            <RatingFace :nilai="{ A: 4, B: 3, C: 2, D: 1 }[aktif.h.mutu.huruf]" :size="52" />
            <div>
              <b>Pengunjung {{ puasDariMutu(aktif.h.mutu) ? 'PUAS' : 'TIDAK PUAS' }}</b>
              <span>Nilai {{ fmt.angka(aktif.h.ikm) }} · Mutu {{ aktif.h.mutu.huruf }} ({{ aktif.h.mutu.label }})</span>
            </div>
          </div>
          <div class="split besar"><i class="p" :style="{ width: aktif.h.puasPct + '%' }"></i><i class="t" :style="{ width: 100 - aktif.h.puasPct + '%' }"></i></div>
          <div class="split-ket">
            <span class="hijau">{{ fmt.int(aktif.h.puas) }} orang puas ({{ fmt.pct(aktif.h.puasPct) }})</span>
            <span class="merah">{{ fmt.int(aktif.h.tidakPuas) }} orang tidak puas ({{ fmt.pct(100 - aktif.h.puasPct) }})</span>
          </div>

          <h4>Yang paling dikeluhkan</h4>
          <UnsurBars :hasil="aktif.h" urut="rendah" />

          <h4>Saran terbaru</h4>
          <div v-for="s in saranAktif" :key="s.id" class="saran">
            “{{ s.isi }}”
            <small class="muted">{{ s.status_responden }} · {{ fmt.tgl(s.waktu) }} · <span class="badge" :class="'st-' + s.status">{{ s.status }}</span></small>
          </div>
          <p v-if="!saranAktif.length" class="muted small">Tidak ada saran tertulis pada periode ini.</p>
          <RouterLink :to="{ name: 'hasil', query: { layanan: aktif.l.kode } }" class="btn btn-o btn-sm" style="margin-top: 10px">Lihat semua jawaban <ArrowRight :size="16" /></RouterLink>
        </template>
        <p v-else class="kosong">Belum ada penilaian untuk layanan ini pada periode terpilih.</p>
      </section>
    </div>
  </div>
</template>

<style scoped>
.f { display: flex; flex-direction: column; gap: 4px; font-size: 0.8rem; font-weight: 600; color: var(--abu); }
.f .input { padding: 7px 10px; min-width: 150px; font-weight: 400; color: var(--teks); }
.ringkas { display: flex; gap: 8px; align-items: center; flex-wrap: wrap; margin-bottom: 14px; }
.ringkas .badge { font-size: 0.85rem; padding: 4px 12px; }
.layout { display: grid; grid-template-columns: 1.35fr 1fr; gap: 16px; align-items: start; }
tr.merah td { background: #fff7f6; }
tr.aktif td { background: var(--hijau-muda) !important; }
.detail { position: sticky; top: 76px; }
.detail h3 { margin-bottom: 4px; justify-content: flex-start; gap: 10px; }
.sub { margin: 0 0 12px; }
.detail h4 { font-size: 0.9rem; margin: 18px 0 8px; }
.verdict { display: flex; align-items: center; gap: 12px; border-radius: 12px; padding: 12px 14px; margin-bottom: 12px; }
.verdict b { display: block; font-size: 1.2rem; }
.verdict span { font-size: 0.85rem; }
.verdict.ok { background: var(--green-100); color: var(--green-700); }
.verdict.bad { background: var(--merah-muda); color: var(--merah); }
.split.besar { height: 14px; }
.split-ket { display: flex; justify-content: space-between; font-size: 0.85rem; margin-top: 4px; gap: 8px; }
.hijau { color: var(--green-700); }
.merah { color: var(--merah); }
.saran { background: var(--latar); border-radius: 10px; padding: 8px 12px; margin-bottom: 6px; font-size: 0.92rem; }
.saran small { display: block; margin-top: 2px; }
@media (max-width: 1100px) { .layout { grid-template-columns: 1fr; } .detail { position: static; } }
</style>
