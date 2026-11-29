<script setup>
defineProps({ mutu: Object, panjang: Boolean })
</script>

<template>
  <span v-if="mutu" class="badge" :class="'mutu-' + mutu.huruf">{{ mutu.huruf }}<template v-if="panjang"> · {{ mutu.label }}</template></span>
  <span v-else class="muted">–</span>
</template>
