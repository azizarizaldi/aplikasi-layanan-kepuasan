<script setup>
import { ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useAuthStore } from '../../stores/auth'
import { AKUN_DEMO, PERAN_LABEL } from '../../data/seed'
import { ArrowLeft, LogIn } from 'lucide-vue-next'

const auth = useAuthStore()
const route = useRoute()
const router = useRouter()
const username = ref('')
const password = ref('')
const galat = ref('')

function masuk() {
  galat.value = ''
  try {
    auth.login(username.value, password.value)
    router.replace(route.query.ke || { name: 'dashboard' })
  } catch (e) {
    galat.value = e.message
  }
}
function isi(a) {
  username.value = a.username
  password.value = a.password
}
</script>

<template>
  <div class="login-wrap">
    <form class="login" @submit.prevent="masuk">
      <img src="../../assets/logo.png" alt="Logo MAN 1 Magelang" />
      <h1>Panel Admin</h1>
      <p class="muted">Survei Kepuasan Layanan · MAN 1 Magelang</p>
      <div class="field">
        <label for="u">Username</label>
        <input id="u" v-model="username" class="input" autocomplete="username" required />
      </div>
      <div class="field">
        <label for="p">Password</label>
        <input id="p" v-model="password" class="input" type="password" autocomplete="current-password" required />
      </div>
      <p v-if="galat" class="galat">{{ galat }}</p>
      <button class="btn btn-p" style="width: 100%"><LogIn :size="18" /> Masuk</button>
      <RouterLink to="/" class="btn btn-g btn-sm" style="width: 100%; margin-top: 8px"><ArrowLeft :size="16" /> Ke halaman survei</RouterLink>

      <div class="demo">
        <b>Akun demo</b> <span class="muted">(klik untuk mengisi)</span>
        <button v-for="a in AKUN_DEMO" :key="a.username" type="button" @click="isi(a)">
          <span>{{ a.nama }}</span><small>{{ PERAN_LABEL[a.peran] }} · {{ a.username }} / {{ a.password }}</small>
        </button>
      </div>
    </form>
  </div>
</template>

<style scoped>
.login-wrap { min-height: 100vh; display: grid; place-items: center; padding: 24px 16px; background: linear-gradient(160deg, var(--hijau-tua), var(--hijau) 55%, var(--hijau-logo)); }
.login { background: #fff; border-radius: 18px; padding: 28px; width: min(400px, 100%); box-shadow: 0 20px 50px rgba(0, 0, 0, 0.25); border-top: 6px solid var(--kuning); }
.login img { width: 72px; height: 72px; object-fit: contain; display: block; margin: 0 auto 8px; }
h1 { text-align: center; color: var(--hijau); font-size: 1.5rem; margin: 0; }
.login > p { text-align: center; margin: 2px 0 20px; font-size: 0.9rem; }
.galat { color: var(--merah); font-weight: 600; margin: 0 0 10px; }
.demo { margin-top: 20px; border-top: 1px dashed var(--garis); padding-top: 14px; font-size: 0.85rem; }
.demo button { display: flex; flex-direction: column; width: 100%; text-align: left; border: 1px solid var(--garis); background: #f8fbf9; border-radius: 8px; padding: 6px 10px; margin-top: 6px; cursor: pointer; }
.demo button:hover { border-color: var(--hijau-logo); }
.demo small { color: var(--abu); }
</style>
