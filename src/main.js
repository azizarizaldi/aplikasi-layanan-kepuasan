import { createApp } from 'vue'
import { createPinia } from 'pinia'
import App from './App.vue'
import { router } from './router'
import '@fontsource-variable/plus-jakarta-sans' // font dibundel lokal agar tetap jalan offline
import './styles/base.css'

createApp(App).use(createPinia()).use(router).mount('#app')

// Splash screen (markup & CSS ada di index.html): hilang setelah halaman pertama & font siap.
// Layar pengunjung tampil minimal 1,4 detik agar animasi utuh; panel admin tanpa jeda tambahan.
const splash = document.getElementById('splash')
if (splash) {
  const minimal = location.hash.startsWith('#/admin') ? 0 : 1400
  const fontSiap = Promise.race([document.fonts?.ready ?? Promise.resolve(), new Promise((r) => setTimeout(r, 1500))])
  Promise.all([router.isReady(), fontSiap]).then(() => {
    setTimeout(() => {
      splash.classList.add('hilang')
      setTimeout(() => splash.remove(), 600)
    }, Math.max(0, minimal - performance.now()))
  })
}
