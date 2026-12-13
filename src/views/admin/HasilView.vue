<script setup>
import { computed, ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import { useDataStore } from '../../stores/data'
import { UNSUR, rataResponden, respondenPuas, fmt } from '../../services/ikm'
import { PROFIL_OPSI } from '../../data/seed'
import FilterBar from '../../components/FilterBar.vue'
import LayananIcon from '../../components/LayananIcon.vue'
import RatingFace from '../../components/RatingFace.vue'
import { Accessibility, ArrowLeft, ArrowRight, Download, MessageSquareText, X } from 'lucide-vue-next'

const data = useDataStore()
const route = useRoute()
const PER_HAL = 25

const layanan = ref(route.query.layanan || '')
const status = ref('')
const kepuasan = ref('')
const hal = ref(1)
const detail = ref(null)
watch([layanan, status, kepuasan, () => data.rentang, () => data.unitAktif], () => (hal.value = 1))

const list = computed(() =>
  data.respondenTerfilter
    .filter((r) => (!layanan.value || r.layanan_kode === layanan.value) && (!status.value || r.status === status.value))
    .filter((r) => !kepuasan.value || (kepuasan.value === 'puas') === respondenPuas(r))
    .sort((a, b) => b.waktu.localeCompare(a.waktu)),
)
const jmlHal = computed(() => Math.max(1, Math.ceil(list.value.length / PER_HAL)))
const tampil = computed(() => list.value.slice((hal.value - 1) * PER_HAL, hal.value * PER_HAL))
const saranMap = computed(() => Object.fromEntries(data.saran.map((s) => [s.responden_id, s])))

function eksporCSV() {
  const kolom = ['Waktu', 'Kode Layanan', 'Layanan', 'Perangkat', 'Status', 'Jenis Kelamin', 'Usia', 'Pendidikan', 'Pekerjaan', 'Kelompok Rentan', ...UNSUR, 'Rata-rata', 'Saran']
  const esc = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`
  const baris = list.value.map((r) =>
    [fmt.tglJam(r.waktu), r.layanan_kode, data.layananMap[r.layanan_kode]?.nama, r.perangkat, r.status, r.jk, r.usia, r.pendidikan, r.pekerjaan, r.rentan, ...UNSUR.map((u) => r.jawaban[u]), rataResponden(r).toFixed(2).replace('.', ','), saranMap.value[r.id]?.isi]
      .map(esc)
      .join(';'),
  )
  const blob = new Blob(['﻿' + [kolom.map(esc).join(';'), ...baris].join('\r\n')], { type: 'text/csv;charset=utf-8' })
  const a = document.createElement('a')
  a.href = URL.createObjectURL(blob)
  a.download = `hasil-survei-${data.rentang.dari}_${data.rentang.sampai}.csv`
  a.click()
  setTimeout(() => URL.revokeObjectURL(a.href), 1000)
}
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
      <label class="f">
        <span>Responden</span>
        <select v-model="status" class="input">
          <option value="">Semua</option>
          <option v-for="s in PROFIL_OPSI.status" :key="s" :value="s">{{ s }}</option>
        </select>
      </label>
      <label class="f">
        <span>Kepuasan</span>
        <select v-model="kepuasan" class="input">
          <option value="">Semua</option>
          <option value="puas">Puas</option>
          <option value="tidak">Tidak puas</option>
        </select>
      </label>
    </FilterBar>

    <section class="panel">
      <h3>
        {{ fmt.int(list.length) }} jawaban
        <button class="btn btn-o btn-sm" :disabled="!list.length" @click="eksporCSV"><Download :size="16" /> Unduh CSV (Excel)</button>
      </h3>
      <div class="tbl-wrap">
        <table class="tbl">
          <thead>
            <tr><th>Waktu</th><th>Layanan</th><th>Responden</th><th>Lewat</th><th v-for="u in UNSUR" :key="u" class="num" :title="data.pertanyaanMap[u]?.unsur">{{ u }}</th><th class="num">Rata²</th><th>Saran</th></tr>
          </thead>
          <tbody>
            <tr v-for="r in tampil" :key="r.id" class="klik" @click="detail = r">
              <td class="small nowrap">{{ fmt.tglJam(r.waktu) }}</td>
              <td>{{ data.layananMap[r.layanan_kode]?.nama }}</td>
              <td class="small">{{ r.status }}</td>
              <td class="small muted nowrap">{{ r.perangkat }}</td>
              <td v-for="u in UNSUR" :key="u" class="num" :class="'n' + r.jawaban[u]">{{ r.jawaban[u] }}</td>
              <td class="num"><span class="badge" :class="respondenPuas(r) ? 'st-puas' : 'st-tidak'">{{ fmt.angka(rataResponden(r)) }}</span></td>
              <td><MessageSquareText v-if="saranMap[r.id]" :size="17" class="ic-saran" aria-label="Ada saran" /></td>
            </tr>
          </tbody>
        </table>
        <p v-if="!list.length" class="kosong">Tidak ada jawaban sesuai filter.</p>
      </div>
      <div v-if="jmlHal > 1" class="pager">
        <button class="btn btn-o btn-sm" :disabled="hal <= 1" @click="hal--"><ArrowLeft :size="16" /> Sebelumnya</button>
        <span class="small muted">Halaman {{ hal }} dari {{ jmlHal }}</span>
        <button class="btn btn-o btn-sm" :disabled="hal >= jmlHal" @click="hal++">Berikutnya <ArrowRight :size="16" /></button>
      </div>
    </section>

    <div v-if="detail" class="modal-bg" @click.self="detail = null">
      <div class="modal" role="dialog" aria-modal="true">
        <div class="modal-hd">
          <h3 class="ln"><LayananIcon :nama="data.layananMap[detail.layanan_kode]?.ikon" :size="20" />{{ data.layananMap[detail.layanan_kode]?.nama }}</h3>
          <button class="btn btn-g btn-sm" aria-label="Tutup" @click="detail = null"><X :size="18" /></button>
        </div>
        <div class="modal-bd">
          <p class="muted small">{{ fmt.tglJam(detail.waktu) }} · {{ detail.perangkat }}</p>
          <div class="profil">
            <span>{{ detail.status }}</span><span>{{ detail.jk }}</span><span>Usia {{ detail.usia }}</span><span>{{ detail.pendidikan }}</span><span>{{ detail.pekerjaan }}</span>
            <span v-if="detail.rentan !== 'Tidak'" class="rentan"><Accessibility :size="14" /> {{ detail.rentan }}</span>
          </div>
          <table class="tbl">
            <tbody>
              <tr v-for="u in UNSUR" :key="u">
                <td class="muted" style="width: 46px">{{ u }}</td>
                <td>{{ data.pertanyaanMap[u]?.unsur }}</td>
                <td class="nowrap"><span class="ln"><RatingFace :nilai="detail.jawaban[u]" :size="22" />{{ data.pertanyaanMap[u]?.label[detail.jawaban[u] - 1] }}</span></td>
                <td class="num"><b>{{ detail.jawaban[u] }}</b></td>
              </tr>
            </tbody>
          </table>
          <div v-if="saranMap[detail.id]" class="saran">
            <b>Saran:</b> “{{ saranMap[detail.id].isi }}”
            <div v-if="saranMap[detail.id].no_hp" class="small muted">No. HP: {{ saranMap[detail.id].no_hp }}</div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.f { display: flex; flex-direction: column; gap: 4px; font-size: 0.8rem; font-weight: 600; color: var(--abu); }
.f .input { padding: 7px 10px; min-width: 150px; max-width: 240px; font-weight: 400; color: var(--teks); }
.nowrap { white-space: nowrap; }
td.n1 { color: var(--merah); font-weight: 700; }
td.n2 { color: var(--emas); font-weight: 600; }
.pager { display: flex; justify-content: space-between; align-items: center; margin-top: 12px; gap: 8px; }
.profil { display: flex; flex-wrap: wrap; gap: 6px; margin-bottom: 12px; }
.profil span { background: var(--latar); border-radius: 999px; padding: 3px 10px; font-size: 0.85rem; }
.profil .rentan { background: var(--biru-muda); color: var(--biru-teks); font-weight: 600; display: inline-flex; align-items: center; gap: 4px; }
.ic-saran { color: var(--hijau); }
.saran { background: var(--kuning-muda); border-left: 4px solid var(--kuning); border-radius: 8px; padding: 10px 12px; margin-top: 12px; }
</style>
