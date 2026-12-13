<script setup>
import { ref, onMounted } from 'vue'
import { repo } from '../../services/repo'
import { UNITS } from '../../data/seed'
import { ArrowLeft, Building2, ClipboardList, Clock3, Wallet } from 'lucide-vue-next'
import KioskHero from '../../components/kiosk/KioskHero.vue'
import LayananPicker from '../../components/kiosk/LayananPicker.vue'

const layanan = ref([])
const unitNama = Object.fromEntries(UNITS.map((u) => [u.id, u.nama]))

onMounted(async () => (layanan.value = await repo.getLayanan()))

const FAKTA = [
  { ikon: ClipboardList, teks: 'Persyaratan' },
  { ikon: Clock3, teks: 'Alur & lama proses' },
  { ikon: Wallet, teks: 'Biaya' },
]
const keDetail = (l) => `/layanan/${l.kode}`
</script>

<template>
  <section class="info">
    <div class="atas">
      <RouterLink to="/" class="back"><ArrowLeft :size="18" :stroke-width="2.2" /> <span>Beranda</span></RouterLink>
    </div>

    <KioskHero eyebrow="Info Standar Pelayanan" art="dokumen" :fakta="FAKTA">
      <template #judul>Cek persyaratan <span>sebelum datang</span></template>
      Persyaratan, alur, lama proses, dan biaya setiap layanan di MAN 1 Magelang — semuanya ada di sini.
    </KioskHero>

    <LayananPicker :layanan="layanan" :link-ke="keDetail" cta="Lihat detail layanan">
      <template #meta="{ l }">
        <span class="mt"><Building2 :size="13" /> {{ unitNama[l.unit_id] }}</span>
        <span class="mt"><Clock3 :size="13" /> {{ l.waktu }}</span>
      </template>
    </LayananPicker>
  </section>
</template>

<style scoped>
.info { max-width: 1040px; width: 100%; margin: 0 auto; }
.atas { display: flex; margin-bottom: 14px; }
.back { display: inline-flex; align-items: center; gap: 8px; height: 42px; padding: 0 16px 0 12px; border-radius: 999px; background: #fff; border: 1.5px solid var(--garis); color: var(--hijau); font-weight: 700; font-size: 0.92rem; text-decoration: none; box-shadow: var(--bayang); transition: background 0.15s, border-color 0.15s, transform 0.1s; }
.back:hover { background: var(--green-50); border-color: var(--green-100); }
.back:active { transform: scale(0.96); }
.mt { display: inline-flex; align-items: flex-start; gap: 5px; line-height: 1.3; }
.mt svg { flex-shrink: 0; margin-top: 1px; color: var(--a); opacity: 0.8; }
@media (max-width: 640px) {
  .atas { margin-bottom: 12px; }
  .back { width: 44px; height: 44px; padding: 0; justify-content: center; }
  .back span { display: none; }
}
</style>
