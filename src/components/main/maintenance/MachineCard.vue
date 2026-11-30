<script setup lang="ts">
import { RouterLink } from 'vue-router'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  formatHours,
  formatPercent,
  getMachineStatusClass,
  getMachineStatusColor,
  getMachineStatusLabel,
} from '@/lib/machine'
import type { Machine } from '@/types/machine'
import { cn } from '@/utils/cn'

defineProps<{
  machine: Machine
  highlight?: boolean
}>()
</script>

<template>
  <div
    :class="
      cn(
        'rounded-2xl border bg-white p-5 transition-shadow dark:bg-white/3',
        getMachineStatusClass(machine.status),
        highlight && 'ring-2 ring-brand-500 shadow-md',
      )
    "
  >
    <div class="flex items-start justify-between gap-2">
      <div>
        <h3 class="text-base font-semibold text-gray-800 dark:text-white/90">
          {{ machine.name }}
        </h3>
        <p class="mt-1 text-sm text-gray-500 dark:text-gray-400">
          {{ machine.code }} · {{ machine.building }}
        </p>
      </div>
      <Badge :color="getMachineStatusColor(machine.status)" size="sm">
        {{ getMachineStatusLabel(machine.status) }}
      </Badge>
    </div>

    <div class="mt-4 space-y-2 text-sm">
      <div class="flex justify-between">
        <span class="text-gray-500 dark:text-gray-400">OEE (A × P × Q)</span>
        <span class="font-medium text-gray-800 dark:text-white/90">
          {{ formatPercent(machine.oee) }}
        </span>
      </div>
      <div class="flex justify-between text-xs text-gray-400 dark:text-gray-500">
        <span>A {{ formatPercent(machine.availability) }}</span>
        <span>P {{ formatPercent(machine.performance) }}</span>
        <span>Q {{ formatPercent(machine.quality) }}</span>
      </div>
      <div class="flex justify-between">
        <span class="text-gray-500 dark:text-gray-400">Running hari ini</span>
        <span class="font-medium text-gray-800 dark:text-white/90">
          {{ formatHours(machine.runningHoursToday) }}
        </span>
      </div>
      <div class="flex justify-between">
        <span class="text-gray-500 dark:text-gray-400">Operator</span>
        <span class="font-medium text-gray-800 dark:text-white/90">
          {{ machine.operatorName ?? 'Belum ada' }}
        </span>
      </div>
    </div>

    <div class="mt-5 flex justify-end">
      <Button size="sm" variant="outline" as-child>
        <RouterLink :to="`/list-mesin/${machine.id}`">Detail</RouterLink>
      </Button>
    </div>
  </div>
</template>
