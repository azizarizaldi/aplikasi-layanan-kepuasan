import { createRouter, createWebHashHistory } from 'vue-router'
import { useAuthStore } from './stores/auth'

// Hash history (#/...) agar bisa jalan di hosting statis mana pun & server lokal tanpa konfigurasi
export const router = createRouter({
  history: createWebHashHistory(),
  scrollBehavior: () => ({ top: 0 }),
  routes: [
    {
      path: '/',
      component: () => import('./views/kiosk/KioskLayout.vue'),
      children: [
        { path: '', name: 'sambut', component: () => import('./views/kiosk/WelcomeView.vue') },
        { path: 'layanan', name: 'layanan', component: () => import('./views/kiosk/LayananListView.vue') },
        { path: 'layanan/:kode', name: 'layanan-detail', component: () => import('./views/kiosk/LayananDetailView.vue') },
        { path: 'survei', name: 'survei', component: () => import('./views/kiosk/SurveyView.vue') },
        { path: 's/:kode', name: 'survei-qr', component: () => import('./views/kiosk/SurveyView.vue') },
        { path: 'maklumat', name: 'maklumat', component: () => import('./views/kiosk/MaklumatView.vue') },
      ],
    },
    { path: '/admin/login', name: 'login', component: () => import('./views/admin/LoginView.vue') },
    {
      path: '/admin',
      component: () => import('./views/admin/AdminLayout.vue'),
      meta: { auth: true },
      children: [
        { path: '', redirect: { name: 'dashboard' } },
        { path: 'dashboard', name: 'dashboard', component: () => import('./views/admin/DashboardView.vue'), meta: { judul: 'Dashboard' } },
        { path: 'kepuasan', name: 'kepuasan', component: () => import('./views/admin/KepuasanView.vue'), meta: { judul: 'Kepuasan per Layanan' } },
        { path: 'hasil', name: 'hasil', component: () => import('./views/admin/HasilView.vue'), meta: { judul: 'Hasil Survei' } },
        { path: 'saran', name: 'saran', component: () => import('./views/admin/SaranView.vue'), meta: { judul: 'Saran & Pengaduan' } },
        { path: 'laporan', name: 'laporan', component: () => import('./views/admin/LaporanView.vue'), meta: { judul: 'Laporan IKM' } },
        { path: 'master/layanan', name: 'master-layanan', component: () => import('./views/admin/MasterLayananView.vue'), meta: { judul: 'Data Layanan', peran: ['super', 'unit'] } },
        { path: 'master/pertanyaan', name: 'master-pertanyaan', component: () => import('./views/admin/MasterPertanyaanView.vue'), meta: { judul: 'Pertanyaan Survei', peran: ['super'] } },
        { path: 'pengaturan', name: 'pengaturan', component: () => import('./views/admin/PengaturanView.vue'), meta: { judul: 'Pengaturan', peran: ['super'] } },
      ],
    },
    { path: '/:pathMatch(.*)*', redirect: '/' },
  ],
})

router.beforeEach((to) => {
  const auth = useAuthStore()
  if (to.matched.some((r) => r.meta.auth) && !auth.masuk) {
    return { name: 'login', query: { ke: to.fullPath } }
  }
  const peran = to.meta.peran
  if (peran && !peran.includes(auth.peran)) return { name: 'dashboard' }
  if (to.name === 'login' && auth.masuk) return { name: 'dashboard' }
})
