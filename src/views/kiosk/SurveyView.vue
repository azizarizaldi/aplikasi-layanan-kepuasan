<script setup>
import { ref, reactive, computed, onMounted, onBeforeUnmount, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { repo } from '../../services/repo'
import { PROFIL_OPSI } from '../../data/seed'
import { ArrowLeft, Backpack, BookOpen, BriefcaseBusiness, Building2, CircleCheckBig, Clock3, GraduationCap, Hand, MessageSquareText, Phone, Send, ShieldCheck, Users } from 'lucide-vue-next'
import LayananIcon from '../../components/LayananIcon.vue'
import RatingFace from '../../components/RatingFace.vue'
import KioskHero from '../../components/kiosk/KioskHero.vue'
import LayananPicker from '../../components/kiosk/LayananPicker.vue'
import { bunyiSelesai } from '../../services/suara'

const route = useRoute()
const router = useRouter()

// Profil responden: satu pertanyaan per layar (pola sama dengan penilaian), sentuh = lanjut.
const PROFIL_TANYA = [
  {
    key: 'status',
    teks: 'Anda datang sebagai?',
    ikon: { Siswa: Backpack, 'Orang Tua/Wali': Users, Alumni: GraduationCap, GTK: BriefcaseBusiness, 'Instansi/Umum': Building2, Mahasiswa: BookOpen },
  },
  { key: 'jk', teks: 'Jenis kelamin Anda?' },
  { key: 'usia', teks: 'Berapa usia Anda?' },
  { key: 'pendidikan', teks: 'Apa pendidikan terakhir Anda?' },
  { key: 'pekerjaan', teks: 'Apa pekerjaan Anda?' },
  { key: 'rentan', teks: 'Apakah Anda termasuk kelompok berikut?' },
]
// Teks tampilan (nilai yang disimpan tetap sama dengan PROFIL_OPSI)
const TAMPIL = {
  GTK: 'Guru / Tenaga Kependidikan',
  'Orang Tua/Wali': 'Orang Tua / Wali',
  'Instansi/Umum': 'Instansi / Umum',
  '< 20': 'Di bawah 20 tahun',
  '20–30': '20 – 30 tahun',
  '31–40': '31 – 40 tahun',
  '41–50': '41 – 50 tahun',
  '> 50': 'Di atas 50 tahun',
  SD: 'SD / MI',
  SMP: 'SMP / MTs',
  SMA: 'SMA / MA / SMK',
  D3: 'Diploma (D1–D3)',
  S1: 'Sarjana (S1 / D4)',
  'S2+': 'Pascasarjana (S2 / S3)',
  'PNS/TNI/Polri': 'PNS / TNI / Polri',
  Swasta: 'Pegawai Swasta',
  'Pelajar/Mahasiswa': 'Pelajar / Mahasiswa',
  Tidak: 'Tidak termasuk',
}
// Jawaban yang sudah pasti dari status → pertanyaannya dilewati
const OTOMATIS = {
  Siswa: { pendidikan: 'SMP', pekerjaan: 'Pelajar/Mahasiswa' },
  Mahasiswa: { pekerjaan: 'Pelajar/Mahasiswa' },
}

const dimuat = ref(false)
const layananList = ref([])
const pertanyaan = ref([])
const pengaturan = ref({ resetSelesaiDetik: 10, timeoutDetik: 60 })

// mode QR: dibuka dari HP lewat /s/:kode → tidak ada timeout & auto reset
const modeQR = computed(() => route.name === 'survei-qr')
const kodeTerkunci = computed(() => route.params.kode || route.query.layanan || '')

const step = ref('layanan') // layanan | profil | q | saran | selesai
const qi = ref(0)
const mengirim = ref(false)
const galat = ref('')
const form = reactive({
  layanan_kode: '',
  profil: { status: '', jk: '', usia: '', pendidikan: '', pekerjaan: '', rentan: 'Tidak' },
  jawaban: {},
  saran: '',
  no_hp: '',
})

const FAKTA = [
  { ikon: Clock3, teks: '± 1 menit' },
  { ikon: ShieldCheck, teks: 'Tanpa nama' },
  { ikon: Hand, teks: 'Cukup sentuh' },
]
const layananDipilih = computed(() => layananList.value.find((l) => l.kode === form.layanan_kode))
const pi = ref(0)
const profilAktif = computed(() => PROFIL_TANYA.filter((t) => !OTOMATIS[form.profil.status]?.[t.key]))
const pt = computed(() => profilAktif.value[pi.value])
const q = computed(() => pertanyaan.value[qi.value])

const LANGKAH = ['Layanan', 'Tentang Anda', 'Penilaian', 'Saran']
const langkahAktif = computed(() => ({ layanan: 0, profil: 1, q: 2, saran: 3, selesai: 4 })[step.value])

onMounted(async () => {
  const [l, p, s] = await Promise.all([repo.getLayanan({ hanyaSurveiAktif: true }), repo.getPertanyaan(), repo.getPengaturan()])
  layananList.value = l
  pertanyaan.value = p
  pengaturan.value = s
  if (kodeTerkunci.value && l.some((x) => x.kode === kodeTerkunci.value)) {
    form.layanan_kode = kodeTerkunci.value
    step.value = 'profil'
  }
  dimuat.value = true
})

// ---------- navigasi ----------
function pilihLayanan(kode) {
  form.layanan_kode = kode
  setTimeout(() => (step.value = 'profil'), 180)
}
function kembali() {
  if (step.value === 'profil') {
    if (pi.value > 0) return pi.value--
    if (kodeTerkunci.value) return router.push(modeQR.value ? { name: 'layanan-detail', params: { kode: form.layanan_kode } } : '/')
    step.value = 'layanan'
  } else if (step.value === 'q') {
    if (qi.value > 0) qi.value--
    else {
      step.value = 'profil'
      pi.value = profilAktif.value.length - 1
    }
  } else if (step.value === 'saran') {
    step.value = 'q'
    qi.value = pertanyaan.value.length - 1
  } else router.push('/')
}
let tJawab
const diisiOtomatis = new Set()
function pilihProfil(nilai) {
  const key = pt.value.key
  if (key === 'status' && form.profil.status !== nilai) {
    for (const k of diisiOtomatis) form.profil[k] = ''
    diisiOtomatis.clear()
    for (const [k, v] of Object.entries(OTOMATIS[nilai] || {})) {
      form.profil[k] = v
      diisiOtomatis.add(k)
    }
  }
  form.profil[key] = nilai
  clearTimeout(tJawab)
  tJawab = setTimeout(() => {
    if (pi.value < profilAktif.value.length - 1) pi.value++
    else {
      qi.value = 0
      step.value = 'q'
    }
  }, 280)
}
function jawab(nilai) {
  form.jawaban[q.value.kode] = nilai
  clearTimeout(tJawab)
  tJawab = setTimeout(() => {
    if (qi.value < pertanyaan.value.length - 1) qi.value++
    else step.value = 'saran'
  }, 280)
}

async function kirim(denganSaran = true) {
  if (mengirim.value) return
  mengirim.value = true
  galat.value = ''
  try {
    await repo.submitSurvei({
      layanan_kode: form.layanan_kode,
      profil: { ...form.profil },
      jawaban: { ...form.jawaban },
      saran: denganSaran ? form.saran : '',
      no_hp: denganSaran ? form.no_hp : '',
      perangkat: modeQR.value ? 'QR / HP' : 'Kiosk Loket',
    })
    step.value = 'selesai'
    if (pengaturan.value.suaraSelesai !== false) bunyiSelesai()
  } catch (e) {
    galat.value = 'Gagal menyimpan, silakan coba lagi.'
  } finally {
    mengirim.value = false
  }
}

// ---------- timeout tidak aktif & auto reset ----------
const sisaReset = ref(0)
const peringatan = ref(false)
let terakhirAktif = Date.now()
let tik
function aktif() {
  terakhirAktif = Date.now()
  peringatan.value = false
}
function selesaiKeAwal() {
  router.replace('/')
}
onMounted(() => {
  window.addEventListener('pointerdown', aktif)
  window.addEventListener('keydown', aktif)
  tik = setInterval(() => {
    if (modeQR.value) return
    if (step.value === 'selesai') {
      sisaReset.value--
      if (sisaReset.value <= 0) selesaiKeAwal()
      return
    }
    const diam = (Date.now() - terakhirAktif) / 1000
    const batas = pengaturan.value.timeoutDetik || 60
    peringatan.value = diam > batas - 10
    if (diam > batas) router.replace('/') // data survei yang belum terkirim dibuang
  }, 1000)
})
onBeforeUnmount(() => {
  clearInterval(tik)
  clearTimeout(tJawab)
  window.removeEventListener('pointerdown', aktif)
  window.removeEventListener('keydown', aktif)
})
watch(step, (s) => {
  if (s === 'selesai') sisaReset.value = pengaturan.value.resetSelesaiDetik || 10
})
</script>

<template>
  <section v-if="dimuat" class="survey" :class="{ lebar: step === 'layanan' }">
    <!-- HP: tombol kembali di atas, gaya aplikasi -->
    <div v-if="step !== 'selesai'" class="topbar-hp">
      <button class="back-hp" aria-label="Kembali" @click="kembali"><ArrowLeft :size="20" :stroke-width="2.2" /></button>
      <div class="tb-tx">
        <small>Langkah {{ langkahAktif + 1 }} dari {{ LANGKAH.length }}</small>
        <b>{{ LANGKAH[langkahAktif] }}</b>
      </div>
    </div>

    <!-- progres -->
    <div v-if="step !== 'selesai'" class="progres">
      <div v-for="(n, i) in LANGKAH" :key="n" class="lk" :class="{ on: i <= langkahAktif, now: i === langkahAktif }">
        <i></i><span>{{ i + 1 }}. {{ n }}</span>
      </div>
    </div>

    <!-- 1. pilih layanan -->
    <div v-if="step === 'layanan'" class="step">
      <KioskHero eyebrow="Survei Kepuasan Masyarakat" :fakta="FAKTA">
        <template #judul>Layanan apa yang baru saja <span>Anda terima?</span></template>
        Sentuh salah satu layanan di bawah untuk mulai menilai. Pendapat Anda membantu kami melayani lebih baik.
      </KioskHero>
      <LayananPicker :layanan="layananList" :terpilih="form.layanan_kode" cta="Nilai layanan ini" @pilih="pilihLayanan" />
      <div class="nav nav-solo"><button class="btn btn-o" @click="kembali"><ArrowLeft :size="18" /> Kembali</button></div>
    </div>

    <!-- 2. profil -->
    <div v-else-if="step === 'profil' && pt" class="step tanya">
      <div class="menilai"><LayananIcon :nama="layananDipilih?.ikon" :size="16" /> Menilai <b>{{ layananDipilih?.nama }}</b></div>
      <div class="q-meta">Tentang Anda · {{ pi + 1 }} dari {{ profilAktif.length }} · tanpa nama</div>
      <div class="q-dots"><i v-for="(t, i) in profilAktif" :key="t.key" :class="{ on: i <= pi }"></i></div>
      <h2 class="q-text">{{ pt.teks }}</h2>
      <div class="pilih" :class="'n' + PROFIL_OPSI[pt.key].length" role="radiogroup" :aria-label="pt.teks">
        <button v-for="o in PROFIL_OPSI[pt.key]" :key="o" class="kartu" role="radio" :aria-checked="form.profil[pt.key] === o" :class="{ sel: form.profil[pt.key] === o, ikon: pt.ikon }" @click="pilihProfil(o)">
          <component :is="pt.ikon[o]" v-if="pt.ikon" :size="30" :stroke-width="1.75" class="k-ic" />
          <span>{{ TAMPIL[o] || o }}</span>
        </button>
      </div>
      <p class="muted hint">Sentuh salah satu pilihan untuk lanjut otomatis</p>
      <div class="nav nav-solo"><button class="btn btn-o" @click="kembali"><ArrowLeft :size="18" /> Kembali</button></div>
    </div>

    <!-- 3. pertanyaan -->
    <div v-else-if="step === 'q' && q" class="step tanya">
      <div class="menilai"><LayananIcon :nama="layananDipilih?.ikon" :size="16" /> Menilai <b>{{ layananDipilih?.nama }}</b></div>
      <div class="q-meta">Pertanyaan {{ qi + 1 }} dari {{ pertanyaan.length }} · <span class="unsur">{{ q.unsur }}</span></div>
      <div class="q-dots"><i v-for="(p, i) in pertanyaan" :key="p.kode" :class="{ on: i <= qi }"></i></div>
      <h2 class="q-text">{{ q.teks }}</h2>
      <div class="emo-row" role="radiogroup" :aria-label="q.teks">
        <button v-for="(lbl, i) in q.label" :key="i" class="emo" role="radio" :aria-checked="form.jawaban[q.kode] === i + 1" :class="{ sel: form.jawaban[q.kode] === i + 1 }" @click="jawab(i + 1)">
          <RatingFace :nilai="i + 1" :size="64" class="e" />{{ lbl }}
        </button>
      </div>
      <p class="muted hint">Sentuh salah satu pilihan untuk lanjut otomatis</p>
      <div class="nav nav-solo"><button class="btn btn-o" @click="kembali"><ArrowLeft :size="18" /> Sebelumnya</button></div>
    </div>

    <!-- 4. saran -->
    <div v-else-if="step === 'saran'" class="step saran">
      <h2>Ada saran atau keluhan untuk kami?</h2>
      <p class="muted sub">Opsional, boleh dilewati.</p>
      <div class="saran-card">
        <div class="field">
          <label for="saran" class="lb-ic"><MessageSquareText :size="17" /> Saran / kritik</label>
          <textarea id="saran" v-model="form.saran" class="input" rows="4" maxlength="1000" placeholder="Tulis saran Anda di sini…"></textarea>
          <span class="hitung">{{ form.saran.length }}/1000</span>
        </div>
        <div class="field">
          <label for="hp" class="lb-ic"><Phone :size="17" /> No. HP / WhatsApp</label>
          <input id="hp" v-model="form.no_hp" class="input" type="tel" inputmode="tel" maxlength="20" placeholder="08xx-xxxx-xxxx" />
          <span class="ket">Opsional, isi bila ingin kami hubungi.</span>
        </div>
      </div>
      <p v-if="galat" class="galat">{{ galat }}</p>
      <div class="nav nav-saran">
        <button class="btn btn-o btn-kembali" @click="kembali"><ArrowLeft :size="18" /> Kembali</button>
        <div class="aksi">
          <button class="btn btn-g" :disabled="mengirim" @click="kirim(false)">Lewati & kirim</button>
          <button class="btn btn-p" :disabled="mengirim || !form.saran.trim()" @click="kirim(true)"><Send :size="18" /> Kirim</button>
        </div>
      </div>
    </div>

    <!-- 5. selesai -->
    <div v-else-if="step === 'selesai'" class="step selesai">
      <div class="big"><CircleCheckBig :size="56" :stroke-width="2" /></div>
      <h2>Terima kasih!</h2>
      <p>Penilaian Anda untuk <b>{{ layananDipilih?.nama }}</b> sudah kami terima dan akan menjadi bahan perbaikan layanan.</p>
      <template v-if="!modeQR">
        <p class="pill">Kembali ke layar awal dalam {{ sisaReset }} detik…</p>
        <button class="btn btn-o" @click="selesaiKeAwal">Kembali sekarang</button>
      </template>
      <p v-else class="muted">Anda boleh menutup halaman ini.</p>
    </div>

    <div v-if="peringatan && step !== 'selesai'" class="idle" role="alert">Masih di sana? Sentuh layar untuk melanjutkan survei.</div>
  </section>
</template>

<style scoped>
.survey { flex: 1; display: flex; flex-direction: column; max-width: 900px; width: 100%; margin: 0 auto; }
.survey.lebar { max-width: 1040px; }
.progres { display: grid; grid-template-columns: repeat(4, 1fr); gap: 8px; margin-bottom: 22px; }
.lk i { display: block; height: 6px; border-radius: 6px; background: var(--garis); margin-bottom: 6px; }
.lk span { font-size: 0.8rem; color: var(--abu); }
.lk.on i { background: var(--hijau-logo); }
.lk.now span { color: var(--hijau); font-weight: 700; }
.step { flex: 1; display: flex; flex-direction: column; }
h2 { font-size: 1.5rem; margin-bottom: 10px; }
.sub { margin: -4px 0 12px; }
.menilai { display: inline-flex; align-items: center; gap: 6px; background: var(--hijau-muda); color: var(--hijau); border-radius: 999px; padding: 5px 14px; margin-bottom: 14px; font-size: 0.88rem; }
.menilai b { color: var(--teks); }
/* kartu pilihan profil — ukuran seragam, rata tengah */
.pilih { display: flex; flex-wrap: wrap; justify-content: center; gap: 14px; width: 100%; max-width: 780px; }
.kartu { flex: 0 1 236px; min-height: 76px; background: #fff; border: 2px solid var(--garis); border-radius: 16px; padding: 14px 16px; cursor: pointer; font-weight: 600; font-size: 1.08rem; line-height: 1.3; display: flex; align-items: center; justify-content: center; gap: 10px; transition: transform 0.1s, border-color 0.15s, background 0.15s; }
.kartu.ikon { flex-direction: column; min-height: 112px; gap: 8px; }
.kartu .k-ic { color: var(--hijau); }
.kartu:hover { border-color: var(--hijau-logo); transform: translateY(-2px); }
.kartu.sel { border-color: var(--hijau); background: var(--hijau-muda); box-shadow: 0 0 0 3px var(--hijau) inset; }
.pilih.n2 .kartu { flex-basis: 280px; min-height: 96px; font-size: 1.2rem; }
.pilih.n4 .kartu { flex-basis: 178px; }
.nav { display: flex; justify-content: space-between; align-items: center; gap: 10px; margin-top: auto; padding-top: 16px; flex-wrap: wrap; }
.tanya { align-items: center; text-align: center; }
/* blok pertanyaan berada di tengah vertikal antara progres dan tombol navigasi */
.tanya > .menilai { margin-top: auto; }
.q-meta { color: var(--abu); font-size: 0.95rem; }
.unsur { background: var(--hijau-muda); color: var(--hijau); font-weight: 700; border-radius: 999px; padding: 2px 10px; }
.q-dots { display: flex; gap: 6px; margin: 12px 0 22px; }
.q-dots i { width: 28px; height: 6px; border-radius: 6px; background: var(--garis); }
.q-dots i.on { background: var(--hijau-logo); }
.q-text { font-size: clamp(1.4rem, 3vw, 2rem); max-width: 720px; margin-bottom: 26px; }
.emo-row { display: grid; grid-template-columns: repeat(4, 1fr); gap: 14px; width: 100%; max-width: 760px; }
.emo { background: #fff; border: 2px solid var(--garis); border-radius: 18px; padding: 20px 8px; cursor: pointer; font-weight: 600; font-size: 1rem; line-height: 1.3; transition: transform 0.1s, border-color 0.15s; }
.emo .e { display: block; margin: 0 auto 10px; transition: transform 0.15s; }
.emo:hover .e, .emo.sel .e { transform: scale(1.08); }
.emo:hover { border-color: var(--hijau-logo); transform: translateY(-2px); }
.emo.sel { border-color: var(--hijau); background: var(--hijau-muda); box-shadow: 0 0 0 3px var(--hijau) inset; }
.hint { margin-top: 18px; }
.tanya .nav { width: 100%; }
.galat { color: var(--merah); font-weight: 600; }
.selesai { align-items: center; justify-content: center; text-align: center; gap: 4px; }
.selesai .big { width: 104px; height: 104px; border-radius: 50%; display: grid; place-items: center; background: var(--hijau-muda); color: var(--hijau); margin-bottom: 10px; }
.selesai h2 { color: var(--hijau); font-size: 2.2rem; }
.selesai p { max-width: 520px; font-size: 1.1rem; }
.pill { background: var(--hijau-muda); color: var(--hijau); border-radius: 999px; padding: 6px 16px; font-size: 0.95rem !important; font-weight: 600; }
.idle { position: fixed; left: 50%; bottom: 80px; transform: translateX(-50%); background: var(--kuning); color: var(--teks); font-weight: 700; padding: 12px 20px; border-radius: 12px; box-shadow: var(--bayang); z-index: 20; }
@media (max-width: 640px) {
  .emo-row { grid-template-columns: 1fr; gap: 8px; }
  .emo { display: flex; align-items: center; gap: 14px; padding: 12px 16px; text-align: left; border-radius: 14px; }
  .emo .e { width: 40px; height: 40px; margin: 0; }
  .progres span { display: none; }
  .pilih { gap: 10px; }
  .kartu, .pilih.n2 .kartu, .pilih.n4 .kartu { flex: 0 1 calc(50% - 5px); min-height: 68px; font-size: 1rem; padding: 12px; }
  .kartu.ikon { min-height: 96px; }
}
/* ---------- topbar HP & step saran ---------- */
.topbar-hp { display: none; }
.saran-card { background: #fff; border: 1px solid var(--garis); border-radius: 18px; padding: 18px 18px 4px; box-shadow: var(--bayang); }
.lb-ic { display: inline-flex; align-items: center; gap: 7px; }
.lb-ic svg { color: var(--hijau); }
.saran .field { position: relative; }
.hitung { align-self: flex-end; font-size: 0.75rem; color: var(--abu); margin-top: -2px; }
.ket { font-size: 0.8rem; color: var(--abu); }
.aksi { display: flex; gap: 10px; }

@media (max-width: 640px) {
  .topbar-hp { display: flex; align-items: center; gap: 12px; margin-bottom: 12px; }
  .back-hp { flex-shrink: 0; width: 44px; height: 44px; border-radius: 50%; display: grid; place-items: center; background: #fff; border: 1.5px solid var(--garis); color: var(--hijau); box-shadow: var(--bayang); cursor: pointer; transition: background 0.15s, transform 0.1s; }
  .back-hp:active { transform: scale(0.94); background: var(--green-50); }
  .tb-tx { display: flex; flex-direction: column; line-height: 1.2; }
  .tb-tx small { font-size: 0.75rem; color: var(--abu); font-weight: 600; }
  .tb-tx b { font-size: 1rem; color: var(--teks); }
  .progres { margin-bottom: 18px; }
  /* tombol kembali bawah tidak dipakai di HP */
  .nav-solo, .btn-kembali { display: none; }
  .tanya > .menilai { margin-top: 8px; }
  .tanya .hint { margin-bottom: auto; padding-bottom: 16px; }

  .saran h2 { font-size: 1.4rem; }
  .saran-card { padding: 16px 14px 2px; border-radius: 16px; }
  .saran .input { font-size: 16px; } /* cegah zoom otomatis iOS */
  .nav-saran { padding-top: 18px; }
  .aksi { width: 100%; flex-direction: column-reverse; gap: 8px; }
  .aksi .btn { width: 100%; min-height: 52px; font-size: 1.02rem; border-radius: 14px; }
}
</style>
