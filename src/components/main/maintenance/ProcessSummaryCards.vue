<script setup lang="ts">
import { computed, type Component } from 'vue'
import MetricCard from '@/components/main/dashboard/ecommerce/metrics/MetricCard.vue'
import { BoltTwoIcon, BoxIcon, ClockIcon, TargetIcon } from '@/icons/layout'
import { formatPercent } from '@/lib/machine'
import type { Machine } from '@/types/machine'

const props = defineProps<{
  machines: Machine[]
  processTitle: string
}>()

const summary = computed(() => {
  const list = props.machines
  const avg = (key: 'availability' | 'performance' | 'quality' | 'oee') =>
    list.length ? list.reduce((sum, machine) => sum + machine[key], 0) / list.length : 0

  return {
    total: list.length,
    running: list.filter((machine) => machine.status === 'running').length,
    offline: list.filter(
      (machine) => machine.status === 'offline' || machine.status === 'idle',
    ).length,
    breakdown: list.filter((machine) => machine.status === 'breakdown').length,
    oee: Number(avg('oee').toFixed(1)),
    availability: Number(avg('availability').toFixed(1)),
  }
})

const cards = computed(() => {
  const data = summary.value
  return [
    {
      title: 'Running',
      value: data.running,
      change: `${data.total} total mesin`,
      direction: 'up' as const,
      icon: BoxIcon as Component,
    },
    {
      title: 'Offline',
      value: data.offline,
      change: `${data.total} total mesin`,
      direction: (data.offline > 0 ? 'down' : 'up') as 'up' | 'down',
      icon: ClockIcon as Component,
    },
    {
      title: 'Downtime',
      value: data.breakdown,
      change: data.breakdown > 0 ? 'Perlu tindakan' : 'Aman',
      direction: (data.breakdown > 0 ? 'down' : 'up') as 'up' | 'down',
      icon: BoltTwoIcon as Component,
    },
    {
      title: 'OEE avg',
      value: formatPercent(data.oee),
      change: `A ${formatPercent(data.availability)}`,
      direction: (data.oee >= 80 ? 'up' : 'down') as 'up' | 'down',
      icon: TargetIcon as Component,
    },
  ]
})
</script>

<template>
  <div
    class="mb-6 rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-white/3 md:p-6"
  >
    <div class="mb-5">
      <h3 class="text-lg font-semibold text-gray-800 dark:text-white/90">
        Info Proses · {{ processTitle }}
      </h3>
      <p class="mt-1 text-sm text-gray-500 dark:text-gray-400">
        Ringkasan status mesin pada tahap yang dipilih
      </p>
    </div>

    <div class="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4 md:gap-6">
      <MetricCard
        v-for="card in cards"
        :key="card.title"
        :title="card.title"
        :value="card.value"
        :change="card.change"
        :direction="card.direction"
      >
        <template #icon>
          <component :is="card.icon" />
        </template>
      </MetricCard>
    </div>
  </div>
</template>
