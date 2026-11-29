import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'

// base './' agar hasil build bisa dibuka dari subfolder / server lokal sekolah
export default defineConfig({
  plugins: [vue()],
  base: './',
})
