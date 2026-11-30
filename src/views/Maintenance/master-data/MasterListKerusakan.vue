<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue'
import { RouterLink } from 'vue-router'
import AdminLayout from '@/components/layout/AdminLayout.vue'
import PageBreadcrumb from '@/components/common/PageBreadcrumb.vue'
import { CreateKerusakanModal, DetailTabFilters } from '@/components/main/maintenance'
import CardFooter from '@/components/main/tables/basic-tables/table-three/CardFooter.vue'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Table, TableBody, TableCell, TableHeader, TableRow } from '@/components/ui/table'
import {
  DEFAULT_FILTER_END,
  DEFAULT_FILTER_START,
  isDateInRange,
} from '@/lib/detailFilters'
import { fetchDowntimeList } from '@/mock/machines'
import type { DowntimeListItem } from '@/types/machine'

const PAGE_SIZE = 5

const loading = ref(true)
const items = ref<DowntimeListItem[]>([])
const startDate = ref(DEFAULT_FILTER_START)
const endDate = ref(DEFAULT_FILTER_END)
const unusedShift = ref('all')
const statusFilter = ref('all')
const categoryFilter = ref('all')
const searchQuery = ref('')
const currentPage = ref(1)
const createModalOpen = ref(false)

const categories = computed(() => {
  const set = new Set(items.value.map((item) => item.category))
  return [...set].sort((a, b) => a.localeCompare(b))
})

const filteredItems = computed(() => {
  const query = searchQuery.value.trim().toLowerCase()
  return items.value.filter((item) => {
    const date = item.reportedAt.slice(0, 10)
    if (!isDateInRange(date, startDate.value, endDate.value)) return false
    if (statusFilter.value !== 'all' && item.status !== statusFilter.value) return false
    if (categoryFilter.value !== 'all' && item.category !== categoryFilter.value) return false
    if (query) {
      const haystack = [
        item.machineName,
        item.machineCode,
        item.workOrderNumber,
        item.operatorName,
        item.operatorNp,
        item.reason,
        item.category,
      ]
        .join(' ')
        .toLowerCase()
      if (!haystack.includes(query)) return false
    }
    return true
  })
})

const totalPages = computed(() => Math.max(1, Math.ceil(filteredItems.value.length / PAGE_SIZE)))

const paginatedItems = computed(() => {
  const start = (currentPage.value - 1) * PAGE_SIZE
  return filteredItems.value.slice(start, start + PAGE_SIZE)
})

const pageInfo = computed(() => {
  const total = filteredItems.value.length
  if (total === 0) return '0 data'
  const start = (currentPage.value - 1) * PAGE_SIZE + 1
  const end = Math.min(currentPage.value * PAGE_SIZE, total)
  return `${start}–${end} dari ${total} data`
})

const summary = computed(() => {
  const list = filteredItems.value
  return {
    total: list.length,
    open: list.filter((item) => item.status === 'open').length,
    inProgress: list.filter((item) => item.status === 'in-progress').length,
    resolved: list.filter((item) => item.status === 'resolved').length,
  }
})

watch([startDate, endDate, statusFilter, categoryFilter, searchQuery], () => {
  currentPage.value = 1
})

watch(totalPages, (pages) => {
  if (currentPage.value > pages) currentPage.value = pages
})

function statusColor(status: DowntimeListItem['status']) {
  if (status === 'resolved') return 'success' as const
  if (status === 'in-progress') return 'warning' as const
  return 'error' as const
}

function statusLabel(status: DowntimeListItem['status']) {
  if (status === 'in-progress') return 'In Progress'
  if (status === 'resolved') return 'Resolved'
  return 'Open'
}

function onKerusakanCreated(item: DowntimeListItem) {
  items.value = [item, ...items.value]
  const date = item.reportedAt.slice(0, 10)
  if (startDate.value && date < startDate.value) startDate.value = date
  if (endDate.value && date > endDate.value) endDate.value = date
  statusFilter.value = 'all'
  categoryFilter.value = 'all'
  searchQuery.value = ''
  currentPage.value = 1
}

onMounted(async () => {
  loading.value = true
  items.value = await fetchDowntimeList()
  loading.value = false
})
</script>

<template>
  <AdminLayout>
    <PageBreadcrumb page-title="List Kerusakan" />

    <CreateKerusakanModal v-model:open="createModalOpen" @created="onKerusakanCreated" />

    <div
      class="mb-6 rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-white/3 md:p-6"
    >
      <div class="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
        <div>
          <h3 class="text-lg font-semibold text-gray-800 dark:text-white/90">List Kerusakan</h3>
          <p class="mt-1 text-sm text-gray-500 dark:text-gray-400">
            Data kerusakan dari MAPS + input manual via MES
          </p>
        </div>

        <div class="flex flex-col items-stretch gap-3 sm:items-end">
          <Button class="w-full sm:w-auto" @click="createModalOpen = true">
            + Input Kerusakan
          </Button>

          <div class="flex flex-wrap items-center gap-2 sm:justify-end">
            <DetailTabFilters
              v-model:start-date="startDate"
              v-model:end-date="endDate"
              v-model:shift="unusedShift"
              :show-operator="false"
              :show-shift="false"
            />

            <Select
              :model-value="statusFilter"
              @update:model-value="statusFilter = String($event)"
            >
              <SelectTrigger class="w-40">
                <SelectValue placeholder="Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Semua status</SelectItem>
                <SelectItem value="open">Open</SelectItem>
                <SelectItem value="in-progress">In Progress</SelectItem>
                <SelectItem value="resolved">Resolved</SelectItem>
              </SelectContent>
            </Select>

            <Select
              :model-value="categoryFilter"
              @update:model-value="categoryFilter = String($event)"
            >
              <SelectTrigger class="w-44">
                <SelectValue placeholder="Kategori" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Semua kategori</SelectItem>
                <SelectItem v-for="category in categories" :key="category" :value="category">
                  {{ category }}
                </SelectItem>
              </SelectContent>
            </Select>

            <Input
              v-model="searchQuery"
              class="w-full sm:w-56"
              placeholder="Cari mesin, WO, reason..."
            />
          </div>
        </div>
      </div>

      <div class="mt-5 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <div
          class="rounded-xl border border-gray-100 bg-gray-50 p-4 dark:border-gray-800 dark:bg-white/3"
        >
          <p class="text-xs text-gray-500 dark:text-gray-400">Total</p>
          <p class="mt-1 text-2xl font-semibold text-gray-800 dark:text-white/90">
            {{ summary.total }}
          </p>
        </div>
        <div
          class="rounded-xl border border-gray-100 bg-gray-50 p-4 dark:border-gray-800 dark:bg-white/3"
        >
          <p class="text-xs text-gray-500 dark:text-gray-400">Open</p>
          <p class="mt-1 text-2xl font-semibold text-gray-800 dark:text-white/90">
            {{ summary.open }}
          </p>
        </div>
        <div
          class="rounded-xl border border-gray-100 bg-gray-50 p-4 dark:border-gray-800 dark:bg-white/3"
        >
          <p class="text-xs text-gray-500 dark:text-gray-400">In Progress</p>
          <p class="mt-1 text-2xl font-semibold text-gray-800 dark:text-white/90">
            {{ summary.inProgress }}
          </p>
        </div>
        <div
          class="rounded-xl border border-gray-100 bg-gray-50 p-4 dark:border-gray-800 dark:bg-white/3"
        >
          <p class="text-xs text-gray-500 dark:text-gray-400">Resolved</p>
          <p class="mt-1 text-2xl font-semibold text-gray-800 dark:text-white/90">
            {{ summary.resolved }}
          </p>
        </div>
      </div>
    </div>

    <div
      class="overflow-hidden rounded-2xl border border-gray-200 bg-white dark:border-gray-800 dark:bg-white/3"
    >
      <div v-if="loading" class="px-5 py-8 text-center text-sm text-gray-500 dark:text-gray-400">
        Memuat data kerusakan...
      </div>

      <div
        v-else-if="filteredItems.length === 0"
        class="px-5 py-8 text-center text-sm text-gray-500 dark:text-gray-400"
      >
        Tidak ada data kerusakan untuk filter ini.
      </div>

      <template v-else>
        <div class="max-w-full overflow-x-auto">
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
                  class="px-4 py-3 text-start text-xs font-medium whitespace-nowrap text-gray-500 dark:text-gray-400"
                >
                  Mesin
                </TableCell>
                <TableCell
                  is-header
                  class="px-4 py-3 text-start text-xs font-medium whitespace-nowrap text-gray-500 dark:text-gray-400"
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
                v-for="item in paginatedItems"
                :key="item.id"
                class="transition hover:bg-gray-50/50 dark:hover:bg-white/2"
              >
                <TableCell
                  class="px-5 py-4 text-start text-sm whitespace-nowrap text-gray-600 sm:px-6 dark:text-gray-300"
                >
                  {{ new Date(item.reportedAt).toLocaleString('id-ID') }}
                </TableCell>
                <TableCell class="px-4 py-4 text-start text-sm text-gray-800 dark:text-white/90">
                  <RouterLink
                    :to="`/list-mesin/${item.machineId}`"
                    class="font-medium text-brand-500 hover:underline"
                  >
                    {{ item.machineName }}
                  </RouterLink>
                  <span class="block text-xs text-gray-500 dark:text-gray-400">
                    {{ item.machineCode }}
                  </span>
                </TableCell>
                <TableCell
                  class="px-4 py-4 text-start text-sm whitespace-nowrap text-gray-800 dark:text-white/90"
                >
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
                  <Badge :color="statusColor(item.status)" size="sm">
                    {{ statusLabel(item.status) }}
                  </Badge>
                </TableCell>
              </TableRow>
            </TableBody>
          </Table>
        </div>

        <div
          class="flex flex-col gap-3 border-t border-gray-100 px-5 py-3 sm:flex-row sm:items-center sm:justify-between dark:border-gray-800"
        >
          <p class="text-sm text-gray-500 dark:text-gray-400">{{ pageInfo }}</p>
          <CardFooter
            class="border-t-0 px-0 py-0"
            :current-page="currentPage"
            :total-pages="totalPages"
            @page-change="(page) => (currentPage = page)"
          />
        </div>
      </template>
    </div>
  </AdminLayout>
</template>
