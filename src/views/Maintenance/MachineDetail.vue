<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import AdminLayout from '@/components/layout/AdminLayout.vue'
import PageBreadcrumb from '@/components/common/PageBreadcrumb.vue'
import { DetailTabFilters, OeeOverview, RunningHoursPanel } from '@/components/main/maintenance'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { ButtonGroup } from '@/components/ui/button-group'
import { Table, TableBody, TableCell, TableHeader, TableRow } from '@/components/ui/table'
import {
  DEFAULT_FILTER_END,
  DEFAULT_FILTER_SHIFT,
  DEFAULT_FILTER_START,
  buildPeriodOeeSummary,
  isDateInRange,
  matchesGilir,
} from '@/lib/detailFilters'
import { getMachineStatusColor, getMachineStatusLabel } from '@/lib/machine'
import { fetchMachineDetail, mockOperators } from '@/mock/machines'
import { cn } from '@/utils/cn'
import type { MachineDetail } from '@/types/machine'

type DetailTab = 'oee' | 'downtime'

const route = useRoute()
const machineId = computed(() => String(route.params.id ?? ''))
const loading = ref(true)
const detail = ref<MachineDetail | null>(null)
const activeTab = ref<DetailTab>('oee')

const oeeStartDate = ref(DEFAULT_FILTER_START)
const oeeEndDate = ref(DEFAULT_FILTER_END)
const oeeShift = ref(DEFAULT_FILTER_SHIFT)

const downtimeStartDate = ref(DEFAULT_FILTER_START)
const downtimeEndDate = ref(DEFAULT_FILTER_END)
const downtimeShift = ref(DEFAULT_FILTER_SHIFT)
const downtimeOperatorNp = ref('all')

const periodSummary = computed(() => {
  if (!detail.value) return null
  return buildPeriodOeeSummary(detail.value, oeeStartDate.value, oeeEndDate.value, oeeShift.value)
})

const tabs: { id: DetailTab; label: string }[] = [
  { id: 'oee', label: 'OEE & Running Hours' },
  { id: 'downtime', label: 'Reason Historical Kerusakan' },
]

const downtimeOperatorOptions = computed(() => {
  if (!detail.value) return []
  const map = new Map<string, { np: string; name: string }>()
  for (const item of detail.value.downtimeHistory) {
    if (!map.has(item.operatorNp)) {
      map.set(item.operatorNp, {
        np: item.operatorNp,
        name: item.operatorName,
      })
    }
  }
  return [...map.values()].sort((a, b) => a.name.localeCompare(b.name))
})

const filteredDowntime = computed(() => {
  if (!detail.value) return []
  return detail.value.downtimeHistory.filter((item) => {
    const date = item.reportedAt.slice(0, 10)
    if (!isDateInRange(date, downtimeStartDate.value, downtimeEndDate.value)) return false
    if (downtimeOperatorNp.value !== 'all' && item.operatorNp !== downtimeOperatorNp.value) {
      return false
    }
    if (downtimeShift.value !== 'all') {
      const operator = mockOperators.find((op) => op.np === item.operatorNp)
      if (!operator || !matchesGilir(operator.shift, downtimeShift.value)) return false
    }
    return true
  })
})

async function loadDetail() {
  loading.value = true
  detail.value = await fetchMachineDetail(machineId.value)
  loading.value = false
}

function downtimeColor(status: 'open' | 'in-progress' | 'resolved') {
  if (status === 'resolved') return 'success' as const
  if (status === 'in-progress') return 'warning' as const
  return 'error' as const
}

watch(
  machineId,
  () => {
    activeTab.value = 'oee'
    oeeStartDate.value = DEFAULT_FILTER_START
    oeeEndDate.value = DEFAULT_FILTER_END
    oeeShift.value = DEFAULT_FILTER_SHIFT
    downtimeStartDate.value = DEFAULT_FILTER_START
    downtimeEndDate.value = DEFAULT_FILTER_END
    downtimeShift.value = DEFAULT_FILTER_SHIFT
    downtimeOperatorNp.value = 'all'
    void loadDetail()
  },
  { immediate: true },
)
</script>

<template>
  <AdminLayout>
    <PageBreadcrumb :page-title="detail?.name ?? 'Detail Mesin'" />

    <div v-if="loading" class="text-sm text-gray-500 dark:text-gray-400">
      Memuat detail mesin...
    </div>

    <template v-else-if="detail">
      <div class="mb-6 flex flex-wrap items-center gap-3">
        <p class="text-sm text-gray-500 dark:text-gray-400">
          {{ detail.code }} · {{ detail.building }}
        </p>
        <Badge :color="getMachineStatusColor(detail.status)" size="sm">
          {{ getMachineStatusLabel(detail.status) }}
        </Badge>
      </div>

      <div class="mb-5 overflow-x-auto">
        <ButtonGroup class="shadow-theme-xs">
          <Button
            v-for="(tab, index) in tabs"
            :key="tab.id"
            :variant="activeTab === tab.id ? 'default' : 'outline'"
            size="sm"
            :aria-pressed="activeTab === tab.id"
            :class="
              cn(
                'h-auto rounded-none px-3 py-2.5 text-xs font-medium ring-1 ring-inset ring-gray-300 sm:px-4 sm:py-3 sm:text-sm dark:ring-gray-700',
                index > 0 && '-ml-px',
                index === 0 && 'rounded-l-lg',
                index === tabs.length - 1 && 'rounded-r-lg',
                activeTab === tab.id
                  ? 'z-10 border-transparent bg-brand-500 text-white hover:bg-brand-500'
                  : 'border-transparent bg-transparent text-gray-800 hover:bg-gray-50 hover:text-gray-900 dark:text-white/90 dark:hover:bg-white/5 dark:hover:text-white',
              )
            "
            @click="activeTab = tab.id"
          >
            {{ tab.label }}
          </Button>
        </ButtonGroup>
      </div>

      <div v-if="activeTab === 'oee' && periodSummary" class="space-y-6">
        <OeeOverview
          v-model:start-date="oeeStartDate"
          v-model:end-date="oeeEndDate"
          v-model:shift="oeeShift"
          :summary="periodSummary"
        />
        <RunningHoursPanel :logs="periodSummary.logs" :points="periodSummary.trendPoints" />
      </div>

      <div
        v-else
        class="overflow-hidden rounded-2xl border border-gray-200 bg-white dark:border-gray-800 dark:bg-white/3"
      >
        <div
          class="flex flex-col gap-4 border-b border-gray-100 px-5 py-4 dark:border-gray-800 sm:flex-row sm:items-start sm:justify-between"
        >
          <div>
            <h3 class="text-lg font-semibold text-gray-800 dark:text-white/90">
              Reason Historical Kerusakan
            </h3>
          </div>
          <DetailTabFilters
            v-model:start-date="downtimeStartDate"
            v-model:end-date="downtimeEndDate"
            v-model:shift="downtimeShift"
            v-model:operator-np="downtimeOperatorNp"
            :operators="downtimeOperatorOptions"
          />
        </div>

        <div
          v-if="filteredDowntime.length === 0"
          class="px-5 py-8 text-center text-sm text-gray-500 dark:text-gray-400"
        >
          Belum ada histori kerusakan untuk filter ini.
        </div>

        <div v-else class="max-w-full overflow-x-auto">
          <Table>
            <TableHeader
              class="border-b border-gray-100 bg-gray-50 dark:border-white/5 dark:bg-white/2"
            >
              <TableRow>
                <TableCell
                  is-header
                  class="px-5 py-3 text-start text-xs font-medium whitespace-nowrap text-gray-500 sm:px-6 dark:text-gray-400"
                >
                  Waktu
                </TableCell>
                <TableCell
                  is-header
                  class="px-5 py-3 text-start text-xs font-medium whitespace-nowrap text-gray-500 sm:px-6 dark:text-gray-400"
                >
                  Nomor WO
                </TableCell>
                <TableCell
                  is-header
                  class="px-4 py-3 text-start text-xs font-medium whitespace-nowrap text-gray-500 dark:text-gray-400"
                >
                  Operator
                </TableCell>
                <TableCell
                  is-header
                  class="px-4 py-3 text-start text-xs font-medium whitespace-nowrap text-gray-500 dark:text-gray-400"
                >
                  Kategori
                </TableCell>
                <TableCell
                  is-header
                  class="px-4 py-3 text-start text-xs font-medium whitespace-nowrap text-gray-500 dark:text-gray-400"
                >
                  Reason
                </TableCell>
                <TableCell
                  is-header
                  class="px-4 py-3 text-end text-xs font-medium whitespace-nowrap text-gray-500 dark:text-gray-400"
                >
                  Durasi
                </TableCell>
                <TableCell
                  is-header
                  class="px-5 py-3 text-start text-xs font-medium whitespace-nowrap text-gray-500 sm:px-6 dark:text-gray-400"
                >
                  Status
                </TableCell>
              </TableRow>
            </TableHeader>
            <TableBody class="divide-y divide-gray-100 dark:divide-white/5">
              <TableRow
                v-for="item in filteredDowntime"
                :key="item.id"
                class="transition hover:bg-gray-50/50 dark:hover:bg-white/2"
              >
                <TableCell
                  class="px-5 py-4 text-start text-sm whitespace-nowrap text-gray-600 sm:px-6 dark:text-gray-300"
                >
                  {{ new Date(item.reportedAt).toLocaleString('id-ID') }}
                </TableCell>
                <TableCell class="px-4 py-4 text-start text-sm text-gray-800 dark:text-white/90">
                  {{ item.workOrderNumber }}
                </TableCell>
                <TableCell class="px-4 py-4 text-start text-sm text-gray-800 dark:text-white/90">
                  <span class="font-medium">{{ item.operatorName }}</span>
                  <span class="block text-xs text-gray-500 dark:text-gray-400">
                    {{ item.operatorNp }}
                  </span>
                </TableCell>
                <TableCell
                  class="px-4 py-4 text-start text-sm whitespace-nowrap text-gray-600 dark:text-gray-300"
                >
                  {{ item.category }}
                </TableCell>
                <TableCell
                  class="max-w-xs px-4 py-4 text-start text-sm text-gray-600 dark:text-gray-300"
                >
                  {{ item.reason }}
                </TableCell>
                <TableCell
                  class="px-4 py-4 text-end text-sm tabular-nums whitespace-nowrap text-gray-600 dark:text-gray-300"
                >
                  {{ item.durationMinutes }} mnt
                </TableCell>
                <TableCell class="px-5 py-4 text-start sm:px-6">
                  <Badge :color="downtimeColor(item.status)" size="sm">
                    {{ item.status }}
                  </Badge>
                </TableCell>
              </TableRow>
            </TableBody>
          </Table>
        </div>
      </div>
    </template>

    <div v-else class="text-sm text-gray-500 dark:text-gray-400">Mesin tidak ditemukan.</div>
  </AdminLayout>
</template>
