import { defineStore } from 'pinia'
import { AKUN_DEMO } from '../data/seed'

const KEY = 'skm-auth'

function bacaSesi() {
  try {
    return JSON.parse(sessionStorage.getItem(KEY) || 'null')
  } catch {
    return null
  }
}

export const useAuthStore = defineStore('auth', {
  state: () => ({ user: bacaSesi() }),
  getters: {
    masuk: (s) => !!s.user,
    peran: (s) => s.user?.peran || null,
    isSuper: (s) => s.user?.peran === 'super',
    isPimpinan: (s) => s.user?.peran === 'pimpinan',
    /** unit yang dibatasi (admin unit), null = semua unit */
    unitTerkunci: (s) => (s.user?.peran === 'unit' ? s.user.unit_id : null),
  },
  actions: {
    login(username, password) {
      const a = AKUN_DEMO.find((x) => x.username === username.trim().toLowerCase() && x.password === password)
      if (!a) throw new Error('Username atau password salah')
      const { password: _, ...user } = a
      this.user = user
      try {
        sessionStorage.setItem(KEY, JSON.stringify(user))
      } catch {}
      return user
    },
    logout() {
      this.user = null
      try {
        sessionStorage.removeItem(KEY)
      } catch {}
    },
    /** Boleh mengubah data milik unit tertentu? (pimpinan hanya baca) */
    bolehUbahUnit(unitId) {
      if (this.isSuper) return true
      return this.peran === 'unit' && this.user.unit_id === unitId
    },
  },
})
