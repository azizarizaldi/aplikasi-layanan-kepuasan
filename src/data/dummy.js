// Generator data survei dummy untuk demo. Deterministik (seeded) agar hasil demo konsisten.
import { LAYANAN, PROFIL_OPSI } from './seed'

function mulberry32(seed) {
  return function () {
    seed |= 0
    seed = (seed + 0x6d2b79f5) | 0
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

// Karakter tiap layanan: popularitas (bobot), rata-rata dasar, unsur lemah
const PROFIL_LAYANAN = {
  L16: { bobot: 22, mean: 3.75, lemah: ['U9'] },
  L17: { bobot: 12, mean: 3.45, lemah: ['U3'] },
  L04: { bobot: 14, mean: 3.6, lemah: ['U3'] },
  L05: { bobot: 6, mean: 3.55, lemah: ['U3'] },
  L27: { bobot: 5, mean: 3.7, lemah: [] },
  L19: { bobot: 10, mean: 3.5, lemah: ['U2'] },
  L07: { bobot: 7, mean: 3.05, lemah: ['U2', 'U1'] },
  L06: { bobot: 4, mean: 2.75, lemah: ['U3', 'U8', 'U2'] },
  L12: { bobot: 9, mean: 3.3, lemah: ['U9', 'U3'] },
  L18: { bobot: 5, mean: 3.5, lemah: [] },
  L01: { bobot: 2, mean: 3.3, lemah: ['U1'] },
  L02: { bobot: 2, mean: 3.25, lemah: ['U3'] },
  L15: { bobot: 2, mean: 2.95, lemah: ['U3', 'U8'] },
  L14: { bobot: 2, mean: 3.2, lemah: ['U3'] },
  L20: { bobot: 3, mean: 3.4, lemah: [] },
  L29: { bobot: 3, mean: 3.15, lemah: ['U3'] },
  L10: { bobot: 2, mean: 3.35, lemah: ['U9'] },
  L28: { bobot: 1, mean: 3.2, lemah: ['U2'] },
}
const DEFAULT_PROFIL = { bobot: 1.5, mean: 3.4, lemah: [] }

const SARAN_NEGATIF = {
  U1: ['Persyaratannya mohon diinformasikan lebih jelas dari awal.', 'Syarat yang diminta berbeda dengan info sebelumnya.'],
  U2: ['Alurnya agak membingungkan, mohon dibuat papan petunjuk.', 'Harus bolak-balik ke beberapa ruangan.'],
  U3: ['Prosesnya cukup lama, mohon dipercepat.', 'Mohon diberi perkiraan kapan selesainya.', 'Sudah lewat dari waktu yang dijanjikan, belum ada kabar.'],
  U8: ['Keluhan saya sebelumnya belum ada tanggapan.', 'Mohon ada nomor WhatsApp untuk menanyakan progres.'],
  U9: ['Ruang tunggu kurang kursi saat ramai.', 'Mohon ruang tunggu diberi kipas angin.', 'Toilet di dekat TU perlu diperbaiki.'],
}
const SARAN_POSITIF = [
  'Petugas ramah dan membantu, terima kasih.',
  'Pelayanan cepat, semoga dipertahankan.',
  'Sudah bagus, informasinya jelas.',
  'Terima kasih, pelayanan sangat memuaskan.',
]
const TINDAK_LANJUT = {
  U1: 'Daftar persyaratan sudah dipasang di papan informasi loket dan aplikasi.',
  U2: 'Dibuat papan alur layanan dan petugas mengarahkan pemohon.',
  U3: 'Ditetapkan target waktu dan pemohon diberi tanda terima berisi perkiraan selesai.',
  U8: 'Disediakan nomor WhatsApp layanan untuk menanyakan progres.',
  U9: 'Diajukan penambahan kursi tunggu dan perbaikan fasilitas ke Sarpras.',
}

const UNSUR = ['U1', 'U2', 'U3', 'U4', 'U5', 'U6', 'U7', 'U8', 'U9']

function pick(rnd, arr) {
  return arr[Math.floor(rnd() * arr.length)]
}

function profilAcak(rnd, kategori) {
  const statusMap = {
    siswa: ['Siswa', 'Siswa', 'Orang Tua/Wali', 'Orang Tua/Wali'],
    alumni: ['Alumni'],
    umum: ['Instansi/Umum', 'Mahasiswa', 'Instansi/Umum'],
    gtk: ['GTK'],
  }
  const status = pick(rnd, statusMap[kategori] || PROFIL_OPSI.status)
  const muda = status === 'Siswa'
  return {
    status,
    jk: pick(rnd, PROFIL_OPSI.jk),
    usia: muda ? '< 20' : pick(rnd, ['20–30', '31–40', '41–50', '41–50', '> 50']),
    pendidikan: muda ? 'SMP' : pick(rnd, ['SMA', 'SMA', 'D3', 'S1', 'S1', 'S2+']),
    pekerjaan: muda || status === 'Mahasiswa' ? 'Pelajar/Mahasiswa' : status === 'GTK' ? 'PNS/TNI/Polri' : pick(rnd, ['PNS/TNI/Polri', 'Swasta', 'Wiraswasta', 'Wiraswasta', 'Lainnya']),
    rentan: rnd() < 0.05 ? pick(rnd, ['Disabilitas', 'Lansia', 'Ibu hamil']) : 'Tidak',
  }
}

function uid(rnd) {
  return 'r' + Math.floor(rnd() * 1e12).toString(36) + Math.floor(rnd() * 1e6).toString(36)
}

/** Buat data survei dummy ±12 bulan terakhir sampai hari ini. */
export function buatDataDummy(now = new Date(), seed = 20261129) {
  const rnd = mulberry32(seed)
  const responden = []
  const saran = []

  const daftar = LAYANAN.map((l) => ({ l, p: PROFIL_LAYANAN[l.kode] || DEFAULT_PROFIL }))
  const totalBobot = daftar.reduce((s, d) => s + d.p.bobot, 0)

  const mulai = new Date(now.getFullYear(), now.getMonth() - 11, 1)
  const hari = Math.round((now - mulai) / 86400000)

  for (let d = 0; d <= hari; d++) {
    const tgl = new Date(mulai.getFullYear(), mulai.getMonth(), mulai.getDate() + d)
    const dow = tgl.getDay()
    if (dow === 0) continue // Minggu libur
    const progres = d / hari // pelayanan sedikit membaik dari waktu ke waktu
    const jumlah = dow === 6 ? Math.floor(rnd() * 2) : 3 + Math.floor(rnd() * 5)

    for (let i = 0; i < jumlah; i++) {
      // pilih layanan berdasarkan bobot
      let r = rnd() * totalBobot
      let pilih = daftar[0]
      for (const it of daftar) {
        r -= it.p.bobot
        if (r <= 0) { pilih = it; break }
      }
      const { l, p } = pilih
      const jam = 7 + Math.floor(rnd() * 7)
      const menit = Math.floor(rnd() * 60)
      const waktu = new Date(tgl.getFullYear(), tgl.getMonth(), tgl.getDate(), jam, menit)
      if (waktu > now) continue

      const mood = (rnd() - 0.5) * 1.1 // karakter responden
      const jawaban = {}
      for (const u of UNSUR) {
        let m = p.mean + progres * 0.2 + mood
        if (p.lemah.includes(u)) m -= 0.6
        if (u === 'U4') m = 3.85 // layanan gratis
        const v = Math.round(m + (rnd() - 0.5) * 1.5)
        jawaban[u] = Math.min(4, Math.max(1, v))
      }

      const id = uid(rnd)
      responden.push({
        id,
        waktu: waktu.toISOString(),
        layanan_kode: l.kode,
        perangkat: rnd() < 0.7 ? 'Kiosk Loket' : 'QR / HP',
        ...profilAcak(rnd, l.kategori),
        no_hp: '',
        jawaban,
      })

      // responden yang memberi nilai rendah lebih sering menulis saran
      const terendah = UNSUR.filter((u) => u !== 'U4').sort((a, b) => jawaban[a] - jawaban[b])[0]
      const kecewa = jawaban[terendah] <= 2
      if (rnd() < (kecewa ? 0.4 : 0.1)) {
        const negatif = kecewa && SARAN_NEGATIF[terendah]
        const isi = negatif ? pick(rnd, SARAN_NEGATIF[terendah]) : pick(rnd, SARAN_POSITIF)
        const umurHari = (now - waktu) / 86400000
        let status = 'baru'
        if (!negatif) status = umurHari > 10 ? 'selesai' : 'baru'
        else if (umurHari > 35) status = 'selesai'
        else if (umurHari > 14) status = rnd() < 0.5 ? 'selesai' : 'diproses'
        saran.push({
          id: 's' + id,
          responden_id: id,
          layanan_kode: l.kode,
          waktu: waktu.toISOString(),
          status_responden: responden[responden.length - 1].status,
          isi,
          status,
          tindak_lanjut: status === 'baru' ? '' : negatif ? TINDAK_LANJUT[terendah] || 'Sudah ditindaklanjuti unit terkait.' : 'Terima kasih atas apresiasinya.',
          diperbarui: status === 'baru' ? null : new Date(waktu.getTime() + 2 * 86400000).toISOString(),
        })
      }
    }
  }
  return { responden, saran }
}
