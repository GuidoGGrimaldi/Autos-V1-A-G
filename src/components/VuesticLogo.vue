<template>
  <img
    :height="height"
    src="@/assets/logo-ayga.png"
    alt="AYGA Ajustadores Logo"
    style="max-height: 65px; object-fit: contain"
  />
</template>

<script lang="ts" setup>
const props = withDefaults(
  defineProps<{
    height?: number
  }>(),
  {
    height: 32, // o prueba con 24 si quieres más pequeño
  },
)
</script>
