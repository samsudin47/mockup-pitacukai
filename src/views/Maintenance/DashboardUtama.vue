<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import AdminLayout from '@/components/layout/AdminLayout.vue'
import PageBreadcrumb from '@/components/common/PageBreadcrumb.vue'
import MetricCard from '@/components/main/dashboard/ecommerce/metrics/MetricCard.vue'
import {
  Table,
  TableBody,
  TableCell,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { BoltTwoIcon, BoxIcon, GearIcon, TargetIcon } from '@/icons/layout'
import { formatPercent } from '@/lib/machine'
import { fetchMaintenanceSummary } from '@/mock/machines'
import type { MaintenanceSummary } from '@/types/machine'

const loading = ref(true)
const summary = ref<MaintenanceSummary | null>(null)

const stats = computed(() => {
  if (!summary.value) return []
  const data = summary.value
  return [
    {
      title: 'Total Mesin',
      value: data.totalMachines,
      change: `${data.running} running`,
      direction: 'up' as const,
      icon: BoxIcon,
    },
    {
      title: 'Avg OEE',
      value: formatPercent(data.avgOee),
      change: `${formatPercent(data.avgAvailability)} avail`,
      direction: (data.avgOee >= 80 ? 'up' : 'down') as 'up' | 'down',
      icon: TargetIcon,
    },
    {
      title: 'Breakdown',
      value: data.breakdown,
      change: `${data.offline + data.idle} offline`,
      direction: (data.breakdown > 0 ? 'down' : 'up') as 'up' | 'down',
      icon: BoltTwoIcon,
    },
    {
      title: 'Open Work Request',
      value: data.openWorkRequests,
      change: `${data.offline + data.idle} offline`,
      direction: (data.openWorkRequests > 0 ? 'down' : 'up') as 'up' | 'down',
      icon: GearIcon,
    },
  ]
})

onMounted(async () => {
  summary.value = await fetchMaintenanceSummary()
  loading.value = false
})
</script>

<template>
  <AdminLayout>
    <PageBreadcrumb page-title="Dashboard Utama (Summarise)" />

    <div v-if="loading" class="text-sm text-gray-500 dark:text-gray-400">Memuat ringkasan...</div>

    <template v-else-if="summary">
      <div class="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4 md:gap-6">
        <MetricCard
          v-for="stat in stats"
          :key="stat.title"
          :title="stat.title"
          :value="stat.value"
          :change="stat.change"
          :direction="stat.direction"
        >
          <template #icon>
            <component :is="stat.icon" />
          </template>
        </MetricCard>
      </div>

      <div
        class="overflow-hidden rounded-2xl border border-gray-200 bg-white dark:border-gray-800 dark:bg-white/3"
      >
        <div class="border-b border-gray-100 px-5 py-4 dark:border-gray-800">
          <h3 class="text-lg font-semibold text-gray-800 dark:text-white/90">
            Summary per Proses
          </h3>
          <p class="mt-1 text-sm text-gray-500 dark:text-gray-400">
            Mapping status mesin pada setiap tahap produksi SBU HSS
          </p>
        </div>
        <div class="max-w-full overflow-x-auto">
          <Table>
            <TableHeader class="border-b border-gray-100 bg-gray-50 dark:border-white/5 dark:bg-white/2">
              <TableRow>
                <TableCell
                  is-header
                  class="px-5 py-3 text-start text-xs font-medium whitespace-nowrap text-gray-500 sm:px-6 dark:text-gray-400"
                >
                  Proses
                </TableCell>
                <TableCell
                  is-header
                  class="px-4 py-3 text-center text-xs font-medium whitespace-nowrap text-gray-500 dark:text-gray-400"
                >
                  Running
                </TableCell>
                <TableCell
                  is-header
                  class="px-4 py-3 text-center text-xs font-medium whitespace-nowrap text-gray-500 dark:text-gray-400"
                >
                  Offline
                </TableCell>
                <TableCell
                  is-header
                  class="px-4 py-3 text-center text-xs font-medium whitespace-nowrap text-gray-500 dark:text-gray-400"
                >
                  Breakdown
                </TableCell>
                <TableCell
                  is-header
                  class="px-4 py-3 text-end text-xs font-medium whitespace-nowrap text-gray-500 dark:text-gray-400"
                >
                  Availability
                </TableCell>
                <TableCell
                  is-header
                  class="px-4 py-3 text-end text-xs font-medium whitespace-nowrap text-gray-500 dark:text-gray-400"
                >
                  Performance
                </TableCell>
                <TableCell
                  is-header
                  class="px-4 py-3 text-end text-xs font-medium whitespace-nowrap text-gray-500 dark:text-gray-400"
                >
                  Quality
                </TableCell>
                <TableCell
                  is-header
                  class="px-5 py-3 text-end text-xs font-medium whitespace-nowrap text-gray-500 sm:px-6 dark:text-gray-400"
                >
                  OEE
                </TableCell>
              </TableRow>
            </TableHeader>
            <TableBody class="divide-y divide-gray-100 dark:divide-white/5">
              <TableRow
                v-for="process in summary.processes"
                :key="process.processId"
                class="transition hover:bg-gray-50/50 dark:hover:bg-white/2"
              >
                <TableCell
                  class="px-5 py-4 text-start text-sm font-medium whitespace-nowrap text-gray-800 sm:px-6 dark:text-white/90"
                >
                  {{ process.title }}
                </TableCell>
                <TableCell class="px-4 py-4 text-center text-sm text-gray-600 dark:text-gray-300">
                  {{ process.running }}
                </TableCell>
                <TableCell class="px-4 py-4 text-center text-sm text-gray-600 dark:text-gray-300">
                  {{ process.offline + process.idle }}
                </TableCell>
                <TableCell
                  :class="
                    process.breakdown > 0
                      ? 'px-4 py-4 text-center text-sm font-medium text-error-600 dark:text-error-400'
                      : 'px-4 py-4 text-center text-sm text-gray-600 dark:text-gray-300'
                  "
                >
                  {{ process.breakdown }}
                </TableCell>
                <TableCell class="px-4 py-4 text-end text-sm tabular-nums text-gray-600 dark:text-gray-300">
                  {{ formatPercent(process.availability) }}
                </TableCell>
                <TableCell class="px-4 py-4 text-end text-sm tabular-nums text-gray-600 dark:text-gray-300">
                  {{ formatPercent(process.performance) }}
                </TableCell>
                <TableCell class="px-4 py-4 text-end text-sm tabular-nums text-gray-600 dark:text-gray-300">
                  {{ formatPercent(process.quality) }}
                </TableCell>
                <TableCell
                  class="px-5 py-4 text-end text-sm font-semibold tabular-nums text-gray-800 sm:px-6 dark:text-white/90"
                >
                  {{ formatPercent(process.oee) }}
                </TableCell>
              </TableRow>
            </TableBody>
          </Table>
        </div>
      </div>
    </template>
  </AdminLayout>
</template>
