<script setup>
import { ref, computed, onMounted, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useAuthStore } from '../../stores/auth'
import { useDataStore } from '../../stores/data'
import { PERAN_LABEL } from '../../data/seed'
import { ExternalLink, FileText, FolderOpen, LayoutDashboard, ListChecks, LogOut, Menu, MessageSquareText, MonitorSmartphone, Settings, Smile, Table2 } from 'lucide-vue-next'

const auth = useAuthStore()
const data = useDataStore()
const route = useRoute()
const router = useRouter()
const menuBuka = ref(false)

onMounted(() => data.muat())
watch(() => route.fullPath, () => (menuBuka.value = false))

const MENU = [
  { to: 'dashboard', ic: LayoutDashboard, label: 'Dashboard' },
  { to: 'kepuasan', ic: Smile, label: 'Kepuasan per Layanan' },
  { to: 'hasil', ic: Table2, label: 'Hasil Survei' },
  { to: 'saran', ic: MessageSquareText, label: 'Saran & Pengaduan', badge: true },
  { to: 'laporan', ic: FileText, label: 'Laporan IKM' },
  { grup: 'Pengelolaan', peran: ['super', 'unit'] },
  { to: 'master-layanan', ic: FolderOpen, label: 'Data Layanan', peran: ['super', 'unit'] },
  { to: 'master-pertanyaan', ic: ListChecks, label: 'Pertanyaan Survei', peran: ['super'] },
  { to: 'pengaturan', ic: Settings, label: 'Pengaturan', peran: ['super'] },
]
const menu = computed(() => MENU.filter((m) => !m.peran || m.peran.includes(auth.peran)))
const saranBaru = computed(() => data.saranTerlihat.filter((s) => s.status === 'baru').length)

function keluar() {
  auth.logout()
  router.replace({ name: 'login' })
}
</script>

<template>
  <div class="admin" :class="{ buka: menuBuka }">
    <aside class="side">
      <div class="brand">
        <img src="../../assets/logo.png" alt="" />
        <div><b>SKM</b><small>MAN 1 Magelang</small></div>
      </div>
      <nav>
        <template v-for="m in menu" :key="m.to || m.grup">
          <div v-if="m.grup" class="grup">{{ m.grup }}</div>
          <RouterLink v-else :to="{ name: m.to }" class="m">
            <component :is="m.ic" :size="19" :stroke-width="1.9" class="ic" />{{ m.label }}
            <span v-if="m.badge && saranBaru" class="nb">{{ saranBaru }}</span>
          </RouterLink>
        </template>
      </nav>
      <RouterLink to="/" class="m kiosk-link" target="_blank"><MonitorSmartphone :size="19" :stroke-width="1.9" class="ic" />Buka Layar Survei <ExternalLink :size="14" /></RouterLink>
    </aside>
    <div class="scrim" @click="menuBuka = false"></div>

    <div class="main">
      <header class="top">
        <button class="hamb" aria-label="Menu" @click="menuBuka = !menuBuka"><Menu :size="24" /></button>
        <h1>{{ route.meta.judul }}</h1>
        <div class="user">
          <div class="who">
            <b>{{ auth.user?.nama }}</b>
            <small>{{ PERAN_LABEL[auth.peran] }}<template v-if="auth.unitTerkunci"> · {{ data.unitMap[auth.unitTerkunci]?.nama }}</template></small>
          </div>
          <button class="btn btn-o btn-sm" @click="keluar"><LogOut :size="16" /> Keluar</button>
        </div>
      </header>
      <div class="content">
        <RouterView v-if="data.siap" />
        <p v-else class="kosong">Memuat data…</p>
      </div>
    </div>
  </div>
</template>

<style scoped>
.admin { display: flex; min-height: 100vh; }
.side { width: 248px; background: var(--hijau-tua); color: #cfe6da; display: flex; flex-direction: column; flex-shrink: 0; position: sticky; top: 0; height: 100vh; overflow-y: auto; }
.brand { display: flex; align-items: center; gap: 10px; padding: 16px; border-bottom: 1px solid rgba(255, 255, 255, 0.1); border-top: 4px solid var(--kuning); }
.brand img { width: 40px; height: 40px; object-fit: contain; }
.brand b { color: #fff; display: block; font-size: 1.05rem; }
.brand small { font-size: 0.8rem; }
nav { padding: 10px 0; flex: 1; }
.grup { font-size: 0.72rem; text-transform: uppercase; letter-spacing: 0.08em; opacity: 0.6; padding: 14px 18px 4px; }
.m { display: flex; align-items: center; gap: 10px; padding: 10px 18px; color: inherit; text-decoration: none; font-size: 0.93rem; border-left: 4px solid transparent; }
.m:hover { background: rgba(255, 255, 255, 0.06); color: #fff; }
.m.router-link-active { background: rgba(255, 255, 255, 0.12); color: #fff; border-left-color: var(--kuning); font-weight: 600; }
.m .ic { flex-shrink: 0; opacity: 0.9; }
.nb { margin-left: auto; background: var(--merah-logo); color: #fff; border-radius: 999px; font-size: 0.72rem; font-weight: 700; padding: 1px 7px; }
.kiosk-link { border-top: 1px solid rgba(255, 255, 255, 0.1); padding: 14px 18px; }
.main { flex: 1; min-width: 0; display: flex; flex-direction: column; }
.top { background: #fff; border-bottom: 1px solid var(--garis); padding: 12px 24px; display: flex; align-items: center; gap: 12px; position: sticky; top: 0; z-index: 10; }
.top h1 { font-size: 1.25rem; margin: 0; flex: 1; }
.user { display: flex; align-items: center; gap: 12px; }
.who { text-align: right; line-height: 1.25; }
.who b { display: block; font-size: 0.9rem; }
.who small { color: var(--abu); font-size: 0.78rem; }
.content { padding: 22px 24px 40px; }
.hamb { display: none; border: 0; background: none; cursor: pointer; padding: 4px; color: var(--hijau); }
.scrim { display: none; }
@media (max-width: 900px) {
  .side { position: fixed; left: 0; top: 0; z-index: 40; transform: translateX(-100%); transition: transform 0.2s; }
  .admin.buka .side { transform: none; }
  .admin.buka .scrim { display: block; position: fixed; inset: 0; background: rgba(0, 0, 0, 0.35); z-index: 30; }
  .hamb { display: grid; place-items: center; }
  .who { display: none; }
  .top { padding: 10px 16px; }
  .content { padding: 16px; }
}
@media print {
  .side, .top, .scrim { display: none !important; }
  .content { padding: 0; }
}
</style>
