<script setup lang="ts">
import { computed } from 'vue'
import PerformanceTrendChart from './PerformanceTrendChart.vue'
import { formatHours } from '@/lib/machine'
import type { MachinePerformancePoint, RunningHoursLog } from '@/types/machine'

const props = defineProps<{
  logs: RunningHoursLog[]
  points: MachinePerformancePoint[]
}>()

const totalHours = computed(() =>
  Number(props.logs.reduce((sum, log) => sum + log.runningHours, 0).toFixed(1)),
)

const totalSheets = computed(() => props.logs.reduce((sum, log) => sum + log.sheets, 0))

const sessionCount = computed(() => props.logs.length)
</script>

<template>
  <div class="rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-white/3">
    <h3 class="text-lg font-semibold text-gray-800 dark:text-white/90">Running Hours</h3>

    <div class="mt-5 grid gap-4 sm:grid-cols-3">
      <div
        class="rounded-xl border border-brand-100 bg-brand-50 p-4 dark:border-brand-500/20 dark:bg-brand-500/10"
      >
        <p class="text-sm text-brand-700 dark:text-brand-300">Total jam running</p>
        <p class="mt-1 text-3xl font-semibold text-gray-800 dark:text-white/90">
          {{ formatHours(totalHours) }}
        </p>
      </div>

      <div class="rounded-xl border border-gray-100 p-4 dark:border-gray-800">
        <p class="text-sm text-gray-500 dark:text-gray-400">Lembar diproduksi</p>
        <p class="mt-1 text-2xl font-semibold text-gray-800 dark:text-white/90">
          {{ totalSheets.toLocaleString('id-ID') }}
        </p>
      </div>

      <div class="rounded-xl border border-gray-100 p-4 dark:border-gray-800">
        <p class="text-sm text-gray-500 dark:text-gray-400">Sesi typing</p>
        <p class="mt-1 text-2xl font-semibold text-gray-800 dark:text-white/90">
          {{ sessionCount }}
        </p>
      </div>
    </div>

    <div class="mt-6">
      <h4 class="text-base font-semibold text-gray-800 dark:text-white/90">
        Trend OEE (A · P · Q) & Produksi
      </h4>
      <div
        v-if="points.length === 0"
        class="mt-4 rounded-xl border border-dashed border-gray-200 px-4 py-8 text-center text-sm text-gray-500 dark:border-gray-800 dark:text-gray-400"
      >
        Tidak ada data trend untuk filter ini.
      </div>
      <div v-else class="mt-4">
        <PerformanceTrendChart :points="points" />
      </div>
    </div>
  </div>
</template>
