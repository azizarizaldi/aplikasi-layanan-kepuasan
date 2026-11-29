// Adapter data lokal (Fase 1 / demo): data disimpan di localStorage browser.
// Fase 2 cukup membuat apiAdapter dengan method yang sama (memanggil backend), UI tidak berubah.
import { LAYANAN, PERTANYAAN, PENGATURAN, UNITS } from '../data/seed'
import { buatDataDummy } from '../data/dummy'

const KEY = 'skm-man1-demo-v2'

function salin(v) {
  return v == null ? v : JSON.parse(JSON.stringify(v))
}

function dataAwal() {
  const { responden, saran } = buatDataDummy(new Date())
  return {
    versi: 2,
    dibuat: new Date().toISOString(),
    pengaturan: salin(PENGATURAN),
    layanan: salin(LAYANAN),
    pertanyaan: salin(PERTANYAAN),
    responden,
    saran,
  }
}

let db = null

function muat() {
  if (db) return db
  try {
    const raw = localStorage.getItem(KEY)
    if (raw) db = JSON.parse(raw)
  } catch {
    db = null
  }
  if (!db || db.versi !== 2) {
    db = dataAwal()
    simpan()
  }
  return db
}

function simpan() {
  try {
    localStorage.setItem(KEY, JSON.stringify(db))
  } catch {
    // penyimpanan penuh / diblokir: data tetap ada selama tab terbuka
  }
}

function idBaru(prefix) {
  if (globalThis.crypto?.randomUUID) return prefix + crypto.randomUUID()
  return prefix + Date.now().toString(36) + Math.random().toString(36).slice(2)
}

export const localAdapter = {
  // ---------- master ----------
  async getUnits() {
    return salin(UNITS)
  },
  async getPengaturan() {
    return salin(muat().pengaturan)
  },
  async savePengaturan(data) {
    muat().pengaturan = { ...db.pengaturan, ...salin(data) }
    simpan()
    return salin(db.pengaturan)
  },
  async getLayanan({ hanyaSurveiAktif = false } = {}) {
    const list = muat().layanan
    return salin(hanyaSurveiAktif ? list.filter((l) => l.survei_aktif) : list)
  },
  async getLayananByKode(kode) {
    return salin(muat().layanan.find((l) => l.kode === kode) || null)
  },
  async saveLayanan(data, kodeLama = null) {
    const list = muat().layanan
    const cari = kodeLama || data.kode
    const i = list.findIndex((l) => l.kode === cari)
    if (kodeLama !== data.kode && list.some((l) => l.kode === data.kode)) {
      throw new Error(`Kode ${data.kode} sudah dipakai layanan lain`)
    }
    if (i >= 0) list[i] = salin(data)
    else list.push(salin(data))
    // ikut ubah kode di data survei bila kode diganti
    if (kodeLama && kodeLama !== data.kode) {
      for (const r of db.responden) if (r.layanan_kode === kodeLama) r.layanan_kode = data.kode
      for (const s of db.saran) if (s.layanan_kode === kodeLama) s.layanan_kode = data.kode
    }
    simpan()
    return salin(data)
  },
  async deleteLayanan(kode) {
    const d = muat()
    if (d.responden.some((r) => r.layanan_kode === kode)) {
      throw new Error('Layanan sudah punya data survei. Nonaktifkan survei saja agar data lama tetap tersimpan.')
    }
    d.layanan = d.layanan.filter((l) => l.kode !== kode)
    simpan()
  },
  async getPertanyaan() {
    return salin(muat().pertanyaan)
  },
  async savePertanyaan(list) {
    muat().pertanyaan = salin(list)
    simpan()
    return salin(db.pertanyaan)
  },

  // ---------- survei ----------
  async submitSurvei({ layanan_kode, profil, jawaban, saran, no_hp, perangkat }) {
    const d = muat()
    const id = idBaru('r')
    const waktu = new Date().toISOString()
    const r = { id, waktu, layanan_kode, perangkat: perangkat || 'Kiosk Loket', ...profil, no_hp: no_hp || '', jawaban: { ...jawaban } }
    d.responden.push(r)
    if (saran && saran.trim()) {
      d.saran.push({
        id: 's' + id,
        responden_id: id,
        layanan_kode,
        waktu,
        status_responden: profil.status,
        isi: saran.trim(),
        no_hp: no_hp || '',
        status: 'baru',
        tindak_lanjut: '',
        diperbarui: null,
      })
    }
    simpan()
    return { id }
  },
  async getResponden() {
    return salin(muat().responden)
  },

  // ---------- saran ----------
  async getSaran() {
    return salin(muat().saran)
  },
  async updateSaran(id, perubahan) {
    const s = muat().saran.find((x) => x.id === id)
    if (!s) throw new Error('Saran tidak ditemukan')
    Object.assign(s, salin(perubahan), { diperbarui: new Date().toISOString() })
    simpan()
    return salin(s)
  },

  // ---------- demo ----------
  async resetDemo() {
    db = dataAwal()
    simpan()
  },
}
