<script setup lang="ts">
import { GearIcon } from '@/icons/layout'

withDefaults(
  defineProps<{
    title?: string
    description?: string
  }>(),
  {
    title: 'Halaman ini sedang in progress',
    description: 'Fitur sedang dalam pengembangan. Silakan cek kembali nanti.',
  },
)
</script>

<template>
  <div
    class="flex min-h-80 flex-col items-center justify-center rounded-2xl border border-dashed border-gray-200 bg-white px-6 py-16 text-center dark:border-gray-800 dark:bg-white/3"
  >
    <div
      class="mb-5 flex size-16 items-center justify-center rounded-full bg-brand-50 text-brand-600 dark:bg-brand-500/15 dark:text-brand-400"
    >
      <GearIcon class="size-8 animate-[spin_6s_linear_infinite]" />
    </div>
    <h3 class="text-lg font-semibold text-gray-800 dark:text-white/90">
      {{ title }}
    </h3>
    <p class="mt-2 max-w-md text-sm text-gray-500 dark:text-gray-400">
      {{ description }}
    </p>
  </div>
</template>
