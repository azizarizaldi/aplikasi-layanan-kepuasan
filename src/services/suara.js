// Efek suara dibuat langsung dengan Web Audio API (tanpa file audio → tetap jalan offline).
let ctx = null

function audio() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext
    if (!AC) return null
    ctx = new AC()
  }
  if (ctx.state === 'suspended') ctx.resume()
  return ctx
}

/** Denting naik 4 nada (C–E–G–C) bernuansa lonceng, ±1 detik. Dipanggil dari aksi pengguna (tap). */
export function bunyiSelesai() {
  const c = audio()
  if (!c) return
  const t0 = c.currentTime + 0.02
  const master = c.createGain()
  master.gain.value = 0.22
  master.connect(c.destination)

  const nada = [523.25, 659.25, 783.99, 1046.5]
  nada.forEach((f, i) => {
    const t = t0 + i * 0.11
    const durasi = i === nada.length - 1 ? 1.1 : 0.6
    // nada dasar + overtone tipis agar terdengar seperti lonceng
    for (const [mult, vol, tipe] of [[1, 1, 'sine'], [2, 0.18, 'triangle']]) {
      const o = c.createOscillator()
      const g = c.createGain()
      o.type = tipe
      o.frequency.value = f * mult
      g.gain.setValueAtTime(0.0001, t)
      g.gain.exponentialRampToValueAtTime(vol, t + 0.012)
      g.gain.exponentialRampToValueAtTime(0.0001, t + durasi)
      o.connect(g)
      g.connect(master)
      o.start(t)
      o.stop(t + durasi + 0.05)
    }
  })
}
