<script setup>
import { ref, onMounted, onBeforeUnmount } from 'vue'
import { useRouter } from 'vue-router'
import { Accessibility, RotateCw } from 'lucide-vue-next'
import { useUiStore } from '../../stores/ui'
import { repo } from '../../services/repo'

const ui = useUiStore()
const router = useRouter()

// Pintu rahasia operator: sentuh logo 5x dalam 3 detik → halaman login admin.
// Satu kali sentuh tetap kembali ke layar sambut.
let ketukan = []
let menujuAdmin = false
function ketukLogo() {
  if (menujuAdmin) return // abaikan ketukan berlebih saat sedang membuka halaman login
  const now = Date.now()
  ketukan = ketukan.filter((t) => now - t < 3000)
  ketukan.push(now)
  if (ketukan.length >= 5) {
    ketukan = []
    menujuAdmin = true
    router.push('/admin/login').finally(() => setTimeout(() => (menujuAdmin = false), 1500))
  } else if (router.currentRoute.value.path !== '/') {
    router.push('/')
  }
}
const sekarang = ref(new Date())
const nama = ref('MAN 1 Magelang')
let t

// Kursor disembunyikan di layar pengunjung (kiosk sentuh). Muncul sebentar hanya saat mouse
// digerakkan (mis. demo di laptop), lalu hilang lagi setelah 2 detik diam atau saat layar disentuh.
const tanpaKursor = ref(true)
let tKursor
function gerakPointer(e) {
  if (e.pointerType !== 'mouse') return
  tanpaKursor.value = false
  clearTimeout(tKursor)
  tKursor = setTimeout(() => (tanpaKursor.value = true), 2000)
}
function sentuh(e) {
  if (e.pointerType === 'mouse') return
  clearTimeout(tKursor)
  tanpaKursor.value = true
}

onMounted(async () => {
  window.addEventListener('pointermove', gerakPointer)
  window.addEventListener('pointerdown', sentuh)
  t = setInterval(() => (sekarang.value = new Date()), 1000)
  nama.value = (await repo.getPengaturan()).namaMadrasah || nama.value
})
onBeforeUnmount(() => {
  clearInterval(t)
  clearTimeout(tKursor)
  window.removeEventListener('pointermove', gerakPointer)
  window.removeEventListener('pointerdown', sentuh)
})

const tahun = new Date().getFullYear()
const muatUlang = () => window.location.reload()
const tgl = () => sekarang.value.toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })
const jam = () => sekarang.value.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit', second: '2-digit' })
</script>

<template>
  <div class="kiosk" :class="{ 'tanpa-kursor': tanpaKursor }">
    <header class="k-head">
      <button type="button" class="k-brand" @click="ketukLogo">
        <img src="../../assets/logo.png" alt="Logo MAN 1 Magelang" />
        <div>
          <b>{{ nama }}</b>
          <small>Survei Kepuasan Layanan</small>
        </div>
      </button>
      <div class="k-kanan">
        <button type="button" class="k-refresh" title="Muat ulang halaman" aria-label="Muat ulang halaman" @click="muatUlang">
          <RotateCw :size="18" :stroke-width="2" />
        </button>
        <span class="k-sep" aria-hidden="true"></span>
        <div class="k-clock">
          <span>{{ tgl() }}</span>
          <b>{{ jam() }}</b>
        </div>
      </div>
    </header>

    <main class="k-main">
      <RouterView />
    </main>

    <footer class="k-foot">
      <button class="a11y-btn" :class="{ on: ui.aksesibilitas }" @click="ui.toggleAksesibilitas()" :aria-pressed="ui.aksesibilitas">
        <Accessibility :size="18" :stroke-width="2.2" /> Mode Aksesibilitas {{ ui.aksesibilitas ? 'AKTIF' : '' }}
      </button>
      <nav>
        <RouterLink to="/layanan">Info Layanan</RouterLink>
        <span class="dot" aria-hidden="true">·</span>
        <RouterLink to="/maklumat">Maklumat Pelayanan</RouterLink>
        <span class="dot dot-copy" aria-hidden="true">·</span>
        <small class="k-copy">© {{ tahun }} {{ nama }}</small>
      </nav>
    </footer>
  </div>
</template>

<style scoped>
.kiosk { min-height: 100vh; display: flex; flex-direction: column; }
.tanpa-kursor, .tanpa-kursor :deep(*) { cursor: none !important; }
.k-head {
  /* sama dengan header website: hijau tua madrasah + garis emas */
  background: linear-gradient(120deg, var(--green-900) 0%, var(--green-800) 55%, var(--green-700) 100%);
  border-bottom: 3px solid var(--gold-500);
  color: #fff; display: flex; align-items: center; justify-content: space-between; gap: 16px; padding: 12px 24px;
}
.k-brand { display: flex; align-items: center; gap: 12px; color: #fff; text-decoration: none; background: none; border: 0; padding: 0; cursor: default; text-align: left; outline: none; -webkit-tap-highlight-color: transparent; user-select: none; }
.k-brand img { width: 52px; height: 52px; object-fit: contain; filter: drop-shadow(0 1px 2px rgba(0,0,0,.25)); }
.k-brand b { display: block; font-size: 1.2rem; letter-spacing: 0.01em; }
.k-brand small { display: block; opacity: 0.9; font-size: 0.85rem; }
.k-kanan { display: flex; align-items: center; gap: 14px; }
/* refresh: utilitas operator → ikon polos yang menyatu dengan header, bukan tombol menonjol */
.k-refresh { width: 36px; height: 36px; border-radius: 50%; display: grid; place-items: center; background: transparent; border: 0; color: rgba(255, 255, 255, 0.75); cursor: pointer; transition: background 0.15s, color 0.15s; }
.k-refresh:hover { background: rgba(255, 255, 255, 0.14); color: #fff; }
.k-sep { width: 1px; height: 32px; background: rgba(255, 255, 255, 0.28); }
.k-refresh:active svg { transform: rotate(120deg); transition: transform 0.2s; }
.k-clock { text-align: right; line-height: 1.25; }
.k-clock span { display: block; font-size: 0.85rem; opacity: 0.9; }
.k-clock b { color: var(--gold-200); font-size: 1.35rem; font-variant-numeric: tabular-nums; }
.k-main { flex: 1; display: flex; flex-direction: column; padding: 24px 20px; width: 100%; max-width: 1080px; margin: 0 auto; }
.k-foot { display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 10px; padding: 12px 24px; background: #fff; border-top: 1px solid var(--garis); font-size: 0.88rem; }
.k-copy { color: var(--abu); font-size: inherit; opacity: 0.85; }
.k-foot nav { display: flex; align-items: center; gap: 10px; flex-wrap: wrap; }
.k-foot .dot { color: var(--garis); font-weight: 700; }
.k-foot nav a { color: var(--abu); text-decoration: none; }
.k-foot nav a:hover, .k-foot nav a.router-link-exact-active { color: var(--hijau); }
.a11y-btn { display: inline-flex; align-items: center; gap: 6px; border: 0; color: var(--biru-teks); background: var(--biru-muda); border-radius: 999px; padding: 8px 16px; font-weight: 600; font-size: 0.88rem; cursor: pointer; transition: background 0.15s; }
.a11y-btn:hover { background: #cdeefb; }
.a11y-btn.on { background: var(--biru-teks); color: #fff; }
@media (max-width: 640px) {
  .k-head { padding: 10px 16px; }
  .k-brand img { width: 40px; height: 40px; }
  .k-brand b { font-size: 1rem; }
  .k-clock span { display: none; }
  .k-main { padding: 16px; }
  .k-foot { padding: 10px 16px; justify-content: center; }
  .k-foot nav { justify-content: center; }
  .k-kanan { gap: 8px; }
  .k-sep { display: none; }
  .dot-copy { display: none; }
  .k-copy { flex-basis: 100%; text-align: center; }
  .k-brand small { display: none; }
}
</style>
