<script setup lang="ts">
import { formatPercent } from '@/lib/machine'
import { cn } from '@/utils/cn'

defineProps<{
  label: string
  value: number
  class?: string
}>()
</script>

<template>
  <div :class="cn('space-y-1.5', $props.class)">
    <div class="flex items-center justify-between gap-3 text-sm">
      <span class="truncate text-gray-500 dark:text-gray-400">{{ label }}</span>
      <span class="shrink-0 font-medium text-gray-800 dark:text-white/90">{{
        formatPercent(value)
      }}</span>
    </div>
    <div class="h-2 overflow-hidden rounded-full bg-gray-100 dark:bg-gray-800">
      <div
        class="h-full rounded-full bg-brand-500 transition-all"
        :style="{ width: `${Math.min(value, 100)}%` }"
      />
    </div>
  </div>
</template>
