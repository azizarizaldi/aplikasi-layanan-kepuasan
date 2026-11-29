import { defineStore } from 'pinia'

function baca(key, def) {
  try {
    const v = localStorage.getItem(key)
    return v == null ? def : JSON.parse(v)
  } catch {
    return def
  }
}
function tulis(key, v) {
  try {
    localStorage.setItem(key, JSON.stringify(v))
  } catch {}
}

export const useUiStore = defineStore('ui', {
  state: () => ({
    aksesibilitas: baca('skm-a11y', false),
    // filter bersama untuk halaman admin
    periode: 'triwulan',
    custom: { dari: '', sampai: '' },
    unit: '',
  }),
  actions: {
    toggleAksesibilitas() {
      this.aksesibilitas = !this.aksesibilitas
      tulis('skm-a11y', this.aksesibilitas)
    },
  },
})
