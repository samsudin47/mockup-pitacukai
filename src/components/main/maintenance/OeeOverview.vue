<script setup lang="ts">
import { computed } from 'vue'
import DetailTabFilters from './DetailTabFilters.vue'
import OeeRadialChart from './OeeRadialChart.vue'
import MetricBar from './MetricBar.vue'
import type { PeriodOeeSummary } from '@/lib/detailFilters'
import { formatHours, formatPercent, sheetsPerHour } from '@/lib/machine'

const startDate = defineModel<string>('startDate', { required: true })
const endDate = defineModel<string>('endDate', { required: true })
const shift = defineModel<string>('shift', { required: true })

const props = defineProps<{
  summary: PeriodOeeSummary
}>()

const rejectSheets = computed(() =>
  Math.max(0, props.summary.totalSheets - props.summary.goodSheets),
)

const throughput = computed(() =>
  sheetsPerHour(props.summary.totalSheets, props.summary.runningHours),
)

const factors = computed(() => [
  {
    key: 'A',
    title: 'Availability',
    subtitle: 'Ketersediaan',
    value: props.summary.availability,
    formula: 'Run Time ÷ Planned Time',
    detail: `${formatHours(props.summary.runningHours)} ÷ ${formatHours(props.summary.plannedHours)}`,
    tip: 'Turun jika ada downtime, setup, atau tunggu material.',
  },
  {
    key: 'P',
    title: 'Performance',
    subtitle: 'Performa',
    value: props.summary.performance,
    formula: '(Output × Ideal Cycle) ÷ Run Time',
    detail: `${props.summary.totalSheets.toLocaleString('id-ID')} lbr × ${props.summary.idealCycleTimeSec}s ÷ run time`,
    tip: 'Turun jika mesin lambat atau micro-stoppage.',
  },
  {
    key: 'Q',
    title: 'Quality',
    subtitle: 'Kualitas',
    value: props.summary.quality,
    formula: 'Good Count ÷ Total Count',
    detail: `${props.summary.goodSheets.toLocaleString('id-ID')} ÷ ${props.summary.totalSheets.toLocaleString('id-ID')} lbr`,
    tip: 'Turun jika ada reject atau rework.',
  },
])
</script>

<template>
  <div class="rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-white/3">
    <div class="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
      <div>
        <h3 class="text-lg font-semibold text-gray-800 dark:text-white/90">OEE Mesin</h3>
      </div>
    </div>

    <div class="mt-4">
      <DetailTabFilters
        v-model:start-date="startDate"
        v-model:end-date="endDate"
        v-model:shift="shift"
        :show-operator="false"
      />
    </div>

    <div class="mt-4 grid gap-3 sm:grid-cols-3">
      <div
        class="rounded-xl border border-gray-100 bg-gray-50 p-4 dark:border-gray-800 dark:bg-white/3"
      >
        <p class="text-xs text-gray-500 dark:text-gray-400">Produksi / jam</p>
        <p class="mt-1 text-lg font-semibold text-gray-800 dark:text-white/90">
          {{ throughput.toLocaleString('id-ID') }}
          <span class="text-sm font-normal text-gray-500">lbr/jam</span>
        </p>
      </div>
      <div
        class="rounded-xl border border-gray-100 bg-gray-50 p-4 dark:border-gray-800 dark:bg-white/3"
      >
        <p class="text-xs text-gray-500 dark:text-gray-400">Lembar bagus</p>
        <p class="mt-1 text-lg font-semibold text-gray-800 dark:text-white/90">
          {{ summary.goodSheets.toLocaleString('id-ID') }}
        </p>
      </div>
      <div
        class="rounded-xl border border-gray-100 bg-gray-50 p-4 dark:border-gray-800 dark:bg-white/3"
      >
        <p class="text-xs text-gray-500 dark:text-gray-400">Reject / rework</p>
        <p class="mt-1 text-lg font-semibold text-gray-800 dark:text-white/90">
          {{ rejectSheets.toLocaleString('id-ID') }}
        </p>
      </div>
    </div>

    <div class="mt-5 grid gap-5 lg:grid-cols-5">
      <div class="lg:col-span-2">
        <OeeRadialChart :value="summary.oee" />
        <p class="mt-1 text-center text-sm text-gray-500 dark:text-gray-400">
          Hasil akhir:
          <span class="font-semibold text-gray-800 dark:text-white/90">
            {{ formatPercent(summary.oee) }}
          </span>
        </p>
        <p class="mt-1 text-center text-xs text-gray-400 dark:text-gray-500">
          {{ formatPercent(summary.availability) }} × {{ formatPercent(summary.performance) }} ×
          {{ formatPercent(summary.quality) }}
        </p>
      </div>

      <div class="space-y-3 lg:col-span-3">
        <div
          v-for="factor in factors"
          :key="factor.key"
          class="rounded-xl border border-gray-100 p-4 dark:border-gray-800"
        >
          <div class="mb-3 flex items-start gap-3">
            <span
              class="flex size-8 shrink-0 items-center justify-center rounded-lg bg-gray-100 text-sm font-bold text-gray-800 dark:bg-gray-800 dark:text-white/90"
            >
              {{ factor.key }}
            </span>
            <div class="min-w-0 flex-1">
              <div class="flex flex-wrap items-baseline justify-between gap-2">
                <div>
                  <p class="font-semibold text-gray-800 dark:text-white/90">{{ factor.title }}</p>
                  <p class="text-xs text-gray-500 dark:text-gray-400">{{ factor.subtitle }}</p>
                </div>
                <p class="text-lg font-bold text-gray-800 dark:text-white/90">
                  {{ formatPercent(factor.value) }}
                </p>
              </div>
              <MetricBar :label="factor.formula" :value="factor.value" class="mt-2" />
              <p class="mt-2 text-xs text-gray-500 dark:text-gray-400">{{ factor.detail }}</p>
              <p class="mt-1 text-xs text-gray-400 dark:text-gray-500">{{ factor.tip }}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
