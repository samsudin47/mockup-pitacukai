<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import AdminLayout from '@/components/layout/AdminLayout.vue'
import PageBreadcrumb from '@/components/common/PageBreadcrumb.vue'
import MetricCard from '@/components/main/dashboard/ecommerce/metrics/MetricCard.vue'
import { PerformanceTrendChart } from '@/components/main/maintenance'
import { Badge } from '@/components/ui/badge'
import { Table, TableBody, TableCell, TableHeader, TableRow } from '@/components/ui/table'
import { AlertIcon, BoxIcon, TargetIcon, TruckDeliveryIcon } from '@/icons/layout'
import { formatPercent } from '@/lib/machine'
import { fetchOeeTrend, fetchProductionDashboard } from '@/mock/production'
import type { MachinePerformancePoint } from '@/types/machine'
import type { ProductionDashboard } from '@/types/production'

const loading = ref(true)
const dashboard = ref<ProductionDashboard | null>(null)
const trend = ref<MachinePerformancePoint[]>([])

const cards = computed(() => {
  const data = dashboard.value
  if (!data) return []
  return [
    {
      title: 'Jumlah order',
      value: data.qtyOrder.toLocaleString('id-ID'),
      change: `${data.totalOrders} HU / PO`,
      direction: 'up' as const,
      icon: BoxIcon,
    },
    {
      title: 'Siap kirim',
      value: data.qtyReady.toLocaleString('id-ID'),
      change: 'lembar di kemas',
      direction: 'up' as const,
      icon: BoxIcon,
    },
    {
      title: 'Sudah kirim',
      value: data.qtyShipped.toLocaleString('id-ID'),
      change: `${data.late} order terlambat`,
      direction: (data.late > 0 ? 'down' : 'up') as 'up' | 'down',
      icon: TruckDeliveryIcon,
    },
    {
      title: 'OEE produksi',
      value: formatPercent(data.avgOee),
      change: `${data.scrapToday.toLocaleString('id-ID')} scrap hari ini`,
      direction: (data.avgOee >= 80 ? 'up' : 'down') as 'up' | 'down',
      icon: TargetIcon,
    },
  ]
})

onMounted(async () => {
  const [summary, points] = await Promise.all([fetchProductionDashboard(), fetchOeeTrend()])
  dashboard.value = summary
  trend.value = points
  loading.value = false
})
</script>

<template>
  <AdminLayout>
    <PageBreadcrumb page-title="Dashboard Produksi" />

    <div v-if="loading" class="text-sm text-gray-500 dark:text-gray-400">Memuat dashboard produksi...</div>

    <template v-else-if="dashboard">
      <div class="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4 md:gap-6">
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

      <div
        class="mb-6 rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-white/3"
      >
        <div class="flex items-start justify-between gap-3">
          <div>
            <h3 class="text-lg font-semibold text-gray-800 dark:text-white/90">
              Output real time
            </h3>
            <p class="mt-1 text-sm text-gray-500 dark:text-gray-400">
              {{ dashboard.outputToday.toLocaleString('id-ID') }} lembar diproses pada order berjalan
            </p>
          </div>
          <Badge color="success" size="sm">Live</Badge>
        </div>

        <div class="mt-4 max-w-full overflow-x-auto">
          <Table>
            <TableHeader class="border-b border-gray-100 dark:border-white/5">
              <TableRow>
                <TableCell is-header class="px-2 py-3 text-start text-xs font-medium text-gray-500">Mesin</TableCell>
                <TableCell is-header class="px-2 py-3 text-start text-xs font-medium text-gray-500">HU / PO</TableCell>
                <TableCell is-header class="px-2 py-3 text-end text-xs font-medium text-gray-500">Output</TableCell>
                <TableCell is-header class="px-2 py-3 text-end text-xs font-medium text-gray-500">Scrap</TableCell>
                <TableCell is-header class="px-2 py-3 text-end text-xs font-medium text-gray-500">lbr/jam</TableCell>
              </TableRow>
            </TableHeader>
            <TableBody class="divide-y divide-gray-100 dark:divide-white/5">
              <TableRow v-for="row in dashboard.liveOutput" :key="row.id">
                <TableCell class="px-2 py-3 text-sm text-gray-800 dark:text-white/90">
                  {{ row.machineName }}
                </TableCell>
                <TableCell class="px-2 py-3 text-sm text-gray-600 dark:text-gray-300">
                  {{ row.hu }} · {{ row.po }}
                </TableCell>
                <TableCell class="px-2 py-3 text-end text-sm tabular-nums text-gray-800 dark:text-white/90">
                  {{ row.qtyProduced.toLocaleString('id-ID') }}
                </TableCell>
                <TableCell class="px-2 py-3 text-end text-sm tabular-nums text-gray-600 dark:text-gray-300">
                  {{ row.scrap.toLocaleString('id-ID') }}
                </TableCell>
                <TableCell class="px-2 py-3 text-end text-sm tabular-nums text-gray-600 dark:text-gray-300">
                  {{ row.outputPerHour.toLocaleString('id-ID') }}
                </TableCell>
              </TableRow>
            </TableBody>
          </Table>
        </div>
      </div>

      <div class="grid gap-6 xl:grid-cols-3">
        <div
          class="rounded-2xl border border-gray-200 bg-white p-5 xl:col-span-2 dark:border-gray-800 dark:bg-white/3"
        >
          <h3 class="text-lg font-semibold text-gray-800 dark:text-white/90">
            Report OEE & produksi
          </h3>
          <p class="mt-1 text-sm text-gray-500 dark:text-gray-400">
            Availability, performance, quality, scrap, dan output dari data counter
          </p>
          <div class="mt-4">
            <PerformanceTrendChart :points="trend" />
          </div>
        </div>

        <div
          class="rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-white/3"
        >
          <div class="flex items-center gap-2">
            <AlertIcon class="size-5 text-error-500" />
            <h3 class="text-lg font-semibold text-gray-800 dark:text-white/90">Alarm sensor</h3>
          </div>
          <p class="mt-1 text-sm text-gray-500 dark:text-gray-400">
            Sensor tidak membaca hitungan
          </p>
          <div class="mt-4 space-y-3">
            <div
              v-for="alarm in dashboard.alarms"
              :key="alarm.id"
              class="rounded-xl border border-red-200 bg-red-50 p-3 dark:border-red-500/30 dark:bg-red-500/10"
            >
              <p class="text-sm font-medium text-gray-800 dark:text-white/90">{{ alarm.machineName }}</p>
              <p class="mt-1 text-sm text-gray-600 dark:text-gray-300">{{ alarm.message }}</p>
              <p class="mt-2 text-xs text-gray-500 dark:text-gray-400">
                {{ new Date(alarm.at).toLocaleString('id-ID') }}
              </p>
            </div>
          </div>
        </div>
      </div>
    </template>
  </AdminLayout>
</template>
