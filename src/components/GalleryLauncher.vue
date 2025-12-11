<template>
  <!-- No renderiza thumbs; solo el visor -->
  <Teleport to="body">
    <SmartGallery
      v-model:visible="open"
      :items="items"
      :start-index="startIndex"
      :viewerOnly="true"
      class="sg--launcher"
    />
  </Teleport>
</template>

<script setup lang="ts">
import { ref, watch, nextTick } from 'vue'
import SmartGallery from '@/components/SmartGallery.vue'

const props = defineProps<{
  items: Array<{ src: string; thumb?: string; title?: string; meta?: any }>
  startIndex?: number
  launchKey?: number | string
}>()

const open = ref(false)
const startIndex = ref(props.startIndex ?? 0)

// Cada vez que cambien items o launchKey, abrir directamente
watch(
  () => [props.items, props.launchKey],
  async () => {
    if (!props.items?.length) return
    startIndex.value = Math.min(props.startIndex ?? 0, props.items.length - 1)
    open.value = false
    await nextTick()
    open.value = true
  },
  { deep: true }
)
</script>

<style scoped>
/* no estilos para evitar choques */
</style>
