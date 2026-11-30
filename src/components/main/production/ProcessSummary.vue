<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { formatPercent } from '@/lib/machine'
import { fetchMachines, machineReliability } from '@/mock/machines'
import type { Machine, ProcessStepId } from '@/types/machine'

const props = defineProps<{
  processId: ProcessStepId
}>()

const loading = ref(true)
const machines = ref<Machine[]>([])

const summary = computed(() => {
  const list = machines.value
  const runningHours = list.reduce((sum, machine) => sum + machine.oeeInputs.runningHours, 0)
  const plannedHours = list.reduce((sum, machine) => sum + machine.oeeInputs.plannedHours, 0)
  const availability = plannedHours > 0 ? (runningHours / plannedHours) * 100 : 0
  const reliability = list.length
    ? list.reduce((sum, machine) => sum + machineReliability(machine), 0) / list.length
    : 0

  return {
    sheets: list.reduce((sum, machine) => sum + machine.sheetsToday, 0),
    availability: Number(availability.toFixed(1)),
    reliability: Number(reliability.toFixed(1)),
    running: list.filter((machine) => machine.status === 'running').length,
    offline: list.filter((machine) => machine.status === 'offline' || machine.status === 'idle').length,
    breakdown: list.filter((machine) => machine.status === 'breakdown').length,
  }
})

onMounted(async () => {
  machines.value = await fetchMachines(props.processId)
  loading.value = false
})
</script>

<template>
  <div
    v-if="!loading"
    class="mb-5 rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-white/3"
  >
    <div class="flex flex-wrap items-end justify-between gap-4">
      <div>
        <p class="text-2xl font-semibold text-gray-800 dark:text-white/90">
          {{ summary.sheets.toLocaleString('id-ID') }} lembar
        </p>
        <p class="mt-1 text-sm text-gray-500">Produksi</p>
      </div>
      <div class="flex flex-wrap gap-6 text-sm text-gray-500">
        <p>
          Reliability :
          <span class="font-semibold text-gray-800 dark:text-white/90">
            {{ formatPercent(summary.reliability) }}
          </span>
        </p>
        <p>
          Availability :
          <span class="font-semibold text-gray-800 dark:text-white/90">
            {{ formatPercent(summary.availability) }}
          </span>
        </p>
      </div>
    </div>
    <div class="mt-4 flex flex-wrap gap-2 text-xs font-medium">
      <span class="rounded-md bg-success-50 px-2.5 py-1 text-success-700">Running {{ summary.running }}</span>
      <span class="rounded-md bg-warning-50 px-2.5 py-1 text-warning-700">Offline {{ summary.offline }}</span>
      <span class="rounded-md bg-error-50 px-2.5 py-1 text-error-700">Breakdown {{ summary.breakdown }}</span>
    </div>
  </div>
</template>
