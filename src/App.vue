<script setup>
import { watchEffect } from 'vue'
import { useRoute } from 'vue-router'
import { useUiStore } from './stores/ui'

const ui = useUiStore()
const route = useRoute()
// Mode aksesibilitas hanya berlaku di halaman pengunjung, bukan panel admin
watchEffect(() => {
  const kiosk = !route.path.startsWith('/admin')
  document.documentElement.classList.toggle('a11y', kiosk && ui.aksesibilitas)
})
</script>

<template>
  <RouterView />
</template>
