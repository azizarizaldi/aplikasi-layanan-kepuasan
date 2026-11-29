import { defineStore } from 'pinia'
import { repo } from '../services/repo'
import { rentangPeriode, dalamRentang } from '../services/periode'
import { useAuthStore } from './auth'
import { useUiStore } from './ui'

// Cache data untuk halaman admin + filter periode/unit yang dipakai bersama
export const useDataStore = defineStore('data', {
  state: () => ({
    siap: false,
    units: [],
    layanan: [],
    pertanyaan: [],
    responden: [],
    saran: [],
    pengaturan: {},
  }),
  getters: {
    layananMap: (s) => Object.fromEntries(s.layanan.map((l) => [l.kode, l])),
    unitMap: (s) => Object.fromEntries(s.units.map((u) => [u.id, u])),
    pertanyaanMap: (s) => Object.fromEntries(s.pertanyaan.map((p) => [p.kode, p])),

    /** unit aktif: dikunci untuk admin unit, atau pilihan filter */
    unitAktif() {
      const auth = useAuthStore()
      const ui = useUiStore()
      return auth.unitTerkunci || ui.unit || ''
    },
    rentang() {
      const ui = useUiStore()
      return rentangPeriode(ui.periode, new Date(), ui.custom)
    },
    /** layanan yang boleh dilihat (sesuai unit) */
    layananTerlihat() {
      const u = this.unitAktif
      return u ? this.layanan.filter((l) => l.unit_id === u) : this.layanan
    },
    /** responden dalam unit & periode terpilih */
    respondenTerfilter() {
      const kode = new Set(this.layananTerlihat.map((l) => l.kode))
      const r = this.rentang
      return this.responden.filter((x) => kode.has(x.layanan_kode) && dalamRentang(x.waktu, r))
    },
    /** responden dalam unit (semua waktu) — untuk tren */
    respondenUnit() {
      const kode = new Set(this.layananTerlihat.map((l) => l.kode))
      return this.responden.filter((x) => kode.has(x.layanan_kode))
    },
    saranTerlihat() {
      const kode = new Set(this.layananTerlihat.map((l) => l.kode))
      return this.saran.filter((x) => kode.has(x.layanan_kode))
    },
  },
  actions: {
    async muat() {
      const [units, layanan, pertanyaan, responden, saran, pengaturan] = await Promise.all([
        repo.getUnits(),
        repo.getLayanan(),
        repo.getPertanyaan(),
        repo.getResponden(),
        repo.getSaran(),
        repo.getPengaturan(),
      ])
      Object.assign(this, { units, layanan, pertanyaan, responden, saran, pengaturan, siap: true })
    },
  },
})
