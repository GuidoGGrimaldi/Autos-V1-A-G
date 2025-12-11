<script setup lang="ts">
const props = defineProps<{
  label: string
  value: string | number | null | undefined
}>()
</script>

<template>
  <div class="p-4 rounded-xl shadow border border-gray-200 bg-white dark:bg-gray-800">
    <div class="text-xs text-gray-500 uppercase font-semibold">{{ label }}</div>
    <div class="text-lg font-bold text-gray-800 dark:text-white mt-1">
      {{ value || '-' }}
    </div>
  </div>
</template>
