// Perhitungan IKM sesuai PermenPAN-RB No. 14 Tahun 2017
export const UNSUR = ['U1', 'U2', 'U3', 'U4', 'U5', 'U6', 'U7', 'U8', 'U9']

export const MUTU = [
  { huruf: 'A', label: 'Sangat Baik', min: 88.31 },
  { huruf: 'B', label: 'Baik', min: 76.61 },
  { huruf: 'C', label: 'Kurang Baik', min: 65.0 },
  { huruf: 'D', label: 'Tidak Baik', min: 0 },
]

export function mutuDari(ikm) {
  if (ikm == null) return null
  return MUTU.find((m) => ikm >= m.min) || MUTU[MUTU.length - 1]
}

/** Puas = mutu A/B, tidak puas = mutu C/D */
export function puasDariMutu(mutu) {
  return mutu ? mutu.huruf === 'A' || mutu.huruf === 'B' : null
}

export function rataResponden(r) {
  let s = 0
  for (const u of UNSUR) s += r.jawaban[u]
  return s / UNSUR.length
}
/**
 * Seorang responden dihitung puas bila rata-rata jawabannya setara mutu A/B,
 * yaitu ≥ 3,0644 (= 76,61 / 25) — aturan yang sama dengan kesimpulan per layanan.
 * Catatan: rata-rata tepat 3,00 (semua 🙂) menurut PermenPAN-RB 14/2017 masih mutu C.
 */
export const BATAS_PUAS = MUTU[1].min / 25
export function respondenPuas(r) {
  return rataResponden(r) >= BATAS_PUAS - 1e-9
}

/**
 * Hitung IKM dari daftar responden.
 * NRR unsur = Σ nilai / n ; NRR tertimbang = NRR × 1/9 ; IKM = Σ tertimbang × 25
 */
export function hitungIKM(list) {
  const n = list.length
  const total = Object.fromEntries(UNSUR.map((u) => [u, 0]))
  let puas = 0
  for (const r of list) {
    for (const u of UNSUR) total[u] += r.jawaban[u]
    if (respondenPuas(r)) puas++
  }
  if (!n) {
    return { n: 0, total, nrr: null, tertimbang: null, ikmDasar: null, ikm: null, mutu: null, puas: 0, tidakPuas: 0, puasPct: null }
  }
  const nrr = {}
  const tertimbang = {}
  let ikmDasar = 0
  for (const u of UNSUR) {
    nrr[u] = total[u] / n
    tertimbang[u] = nrr[u] / UNSUR.length
    ikmDasar += tertimbang[u]
  }
  const ikm = ikmDasar * 25
  return {
    n,
    total,
    nrr,
    tertimbang,
    ikmDasar,
    ikm,
    mutu: mutuDari(ikm),
    puas,
    tidakPuas: n - puas,
    puasPct: (puas / n) * 100,
  }
}

/** Unsur diurutkan dari nilai terendah */
export function unsurTerendah(hasil, kecuali = ['U4']) {
  if (!hasil.nrr) return []
  return UNSUR.filter((u) => !kecuali.includes(u)).sort((a, b) => hasil.nrr[a] - hasil.nrr[b])
}

export function kelompokkan(list, keyFn) {
  const m = new Map()
  for (const r of list) {
    const k = keyFn(r)
    if (!m.has(k)) m.set(k, [])
    m.get(k).push(r)
  }
  return m
}

/** Tren IKM per bulan untuk `bulan` bulan terakhir hingga `akhir`. */
export function trenBulanan(list, akhir = new Date(), bulan = 12) {
  const out = []
  for (let i = bulan - 1; i >= 0; i--) {
    const a = new Date(akhir.getFullYear(), akhir.getMonth() - i, 1)
    const b = new Date(akhir.getFullYear(), akhir.getMonth() - i + 1, 1)
    const isi = list.filter((r) => {
      const w = new Date(r.waktu)
      return w >= a && w < b
    })
    const h = hitungIKM(isi)
    out.push({ label: a.toLocaleDateString('id-ID', { month: 'short' }), tahun: a.getFullYear(), n: h.n, ikm: h.ikm })
  }
  return out
}

// ---------- format ----------
export const fmt = {
  angka(v, d = 2) {
    if (v == null || Number.isNaN(v)) return '–'
    return v.toLocaleString('id-ID', { minimumFractionDigits: d, maximumFractionDigits: d })
  },
  int(v) {
    return (v ?? 0).toLocaleString('id-ID')
  },
  pct(v) {
    if (v == null) return '–'
    return Math.round(v) + '%'
  },
  tgl(iso) {
    return new Date(iso).toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' })
  },
  tglJam(iso) {
    return new Date(iso).toLocaleString('id-ID', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' })
  },
}
