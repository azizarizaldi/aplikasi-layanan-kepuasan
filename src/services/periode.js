// Pilihan periode laporan / dashboard
export const PERIODE_OPSI = [
  { id: 'bulan', label: 'Bulan ini' },
  { id: 'triwulan', label: 'Triwulan ini' },
  { id: 'semester', label: 'Semester ini' },
  { id: 'tahun', label: 'Tahun ini' },
  { id: '12bulan', label: '12 bulan terakhir' },
  { id: 'custom', label: 'Pilih tanggal…' },
]

function iso(d) {
  const p = (n) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`
}

/** Hasilkan {dari, sampai, label} (tanggal 'YYYY-MM-DD', sampai inklusif). */
export function rentangPeriode(id, now = new Date(), custom = {}) {
  const y = now.getFullYear()
  const m = now.getMonth()
  let a
  let b
  let label
  switch (id) {
    case 'bulan':
      a = new Date(y, m, 1)
      b = new Date(y, m + 1, 0)
      label = a.toLocaleDateString('id-ID', { month: 'long', year: 'numeric' })
      break
    case 'triwulan': {
      const q = Math.floor(m / 3)
      a = new Date(y, q * 3, 1)
      b = new Date(y, q * 3 + 3, 0)
      label = `Triwulan ${['I', 'II', 'III', 'IV'][q]} ${y}`
      break
    }
    case 'semester': {
      const s = m < 6 ? 0 : 1
      a = new Date(y, s * 6, 1)
      b = new Date(y, s * 6 + 6, 0)
      label = `Semester ${s ? 'II (Juli – Desember)' : 'I (Januari – Juni)'} ${y}`
      break
    }
    case 'tahun':
      a = new Date(y, 0, 1)
      b = new Date(y, 11, 31)
      label = `Tahun ${y}`
      break
    case 'custom': {
      const dari = custom.dari || iso(new Date(y, m, 1))
      const sampai = custom.sampai || iso(now)
      const f = (s) => new Date(s + 'T00:00:00').toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })
      return { dari, sampai, label: `${f(dari)} – ${f(sampai)}` }
    }
    case '12bulan':
    default:
      a = new Date(y, m - 11, 1)
      b = new Date(y, m + 1, 0)
      label = '12 bulan terakhir'
  }
  return { dari: iso(a), sampai: iso(b), label }
}

export function dalamRentang(waktuIso, { dari, sampai }) {
  const t = new Date(waktuIso)
  const a = new Date(dari + 'T00:00:00')
  const b = new Date(sampai + 'T23:59:59.999')
  return t >= a && t <= b
}
