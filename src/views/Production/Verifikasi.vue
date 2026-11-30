<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import AdminLayout from '@/components/layout/AdminLayout.vue'
import PageBreadcrumb from '@/components/common/PageBreadcrumb.vue'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Table, TableBody, TableCell, TableHeader, TableRow } from '@/components/ui/table'
import ProcessActiveSpecs from '@/components/main/production/ProcessActiveSpecs.vue'
import ProcessSummary from '@/components/main/production/ProcessSummary.vue'
import { dueStatus, fetchSchedules } from '@/mock/production'
import type { ProductionSchedule } from '@/types/production'

const loading = ref(true)
const orders = ref<ProductionSchedule[]>([])
const query = ref('HU-26018')
const scanned = ref<ProductionSchedule | null>(null)
const notFound = ref(false)

const verificationOrders = computed(() => orders.value.filter((item) => item.processId === 'verifikasi'))

function dueLabel(item: ProductionSchedule) {
  const status = dueStatus(item)
  if (status === 'terlambat') return 'Terlambat'
  if (status === 'berisiko') return 'Berisiko'
  return 'Sesuai'
}

function dueColor(item: ProductionSchedule) {
  const status = dueStatus(item)
  if (status === 'terlambat') return 'error' as const
  if (status === 'berisiko') return 'warning' as const
  return 'success' as const
}

function scan() {
  const key = query.value.trim().toLowerCase()
  const found = verificationOrders.value.find((item) => item.hu.toLowerCase() === key) ?? null
  scanned.value = found
  notFound.value = !found
}

onMounted(async () => {
  orders.value = await fetchSchedules()
  loading.value = false
  scan()
})
</script>

<template>
  <AdminLayout>
    <PageBreadcrumb page-title="Verifikasi" />

    <ProcessSummary process-id="verifikasi" />
    <ProcessActiveSpecs process-id="verifikasi" />

    <div class="mb-6 rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-white/3">
      <h3 class="text-lg font-semibold text-gray-800 dark:text-white/90">Scan HU verifikasi</h3>
      <p class="mt-1 text-sm text-gray-500 dark:text-gray-400">
        Menampilkan tanggal jatuh tempo, hasil verifikasi, dan lembar reject untuk HU yang diperiksa.
      </p>
      <form class="mt-4 flex flex-col gap-3 sm:flex-row" @submit.prevent="scan">
        <Input v-model="query" class="sm:max-w-xs" placeholder="Scan atau ketik HU..." />
        <Button type="submit">Tampilkan</Button>
      </form>
    </div>

    <div
      v-if="notFound"
      class="mb-6 rounded-2xl border border-dashed border-gray-200 p-8 text-center text-sm text-gray-500"
    >
      HU tidak ditemukan pada proses verifikasi.
    </div>

    <div
      v-else-if="scanned"
      class="mb-6 rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-white/3"
    >
      <div class="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h3 class="text-lg font-semibold text-gray-800 dark:text-white/90">{{ scanned.hu }}</h3>
          <p class="mt-1 text-sm text-gray-500">{{ scanned.po }} · {{ scanned.batch }} · {{ scanned.productName }}</p>
          <p class="mt-1 text-sm text-gray-500">{{ scanned.machineName }} · {{ scanned.spec }}</p>
        </div>
        <Badge :color="dueColor(scanned)" size="sm">{{ dueLabel(scanned) }}</Badge>
      </div>
      <div class="mt-5 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <div class="rounded-xl border border-gray-100 p-4 dark:border-gray-800">
          <p class="text-xs text-gray-500">Jatuh tempo</p>
          <p class="mt-1 text-lg font-semibold text-gray-800 dark:text-white/90">{{ scanned.dueDate }}</p>
        </div>
        <div class="rounded-xl border border-gray-100 p-4 dark:border-gray-800">
          <p class="text-xs text-gray-500">Jumlah order</p>
          <p class="mt-1 text-lg font-semibold text-gray-800 dark:text-white/90">{{ scanned.qtyOrder.toLocaleString('id-ID') }}</p>
        </div>
        <div class="rounded-xl border border-gray-100 p-4 dark:border-gray-800">
          <p class="text-xs text-gray-500">Terverifikasi</p>
          <p class="mt-1 text-lg font-semibold text-gray-800 dark:text-white/90">{{ scanned.qtyProduced.toLocaleString('id-ID') }}</p>
        </div>
        <div class="rounded-xl border border-gray-100 p-4 dark:border-gray-800">
          <p class="text-xs text-gray-500">Reject</p>
          <p class="mt-1 text-lg font-semibold text-gray-800 dark:text-white/90">{{ scanned.scrap.toLocaleString('id-ID') }}</p>
        </div>
      </div>
    </div>

    <div class="overflow-hidden rounded-2xl border border-gray-200 bg-white dark:border-gray-800 dark:bg-white/3">
      <div class="border-b border-gray-100 px-5 py-4 dark:border-gray-800">
        <h3 class="text-lg font-semibold text-gray-800 dark:text-white/90">Daftar verifikasi</h3>
      </div>
      <div v-if="loading" class="px-5 py-8 text-sm text-gray-500">Memuat verifikasi...</div>
      <div v-else class="max-w-full overflow-x-auto">
        <Table>
          <TableHeader class="border-b border-gray-100 bg-gray-50 dark:border-white/5 dark:bg-white/2">
            <TableRow>
              <TableCell is-header class="px-5 py-3 text-start text-xs font-medium text-gray-500">HU</TableCell>
              <TableCell is-header class="px-4 py-3 text-start text-xs font-medium text-gray-500">Mesin</TableCell>
              <TableCell is-header class="px-4 py-3 text-start text-xs font-medium text-gray-500">Jatuh tempo</TableCell>
              <TableCell is-header class="px-4 py-3 text-end text-xs font-medium text-gray-500">Order</TableCell>
              <TableCell is-header class="px-4 py-3 text-end text-xs font-medium text-gray-500">Terverifikasi</TableCell>
              <TableCell is-header class="px-5 py-3 text-end text-xs font-medium text-gray-500">Reject</TableCell>
            </TableRow>
          </TableHeader>
          <TableBody class="divide-y divide-gray-100 dark:divide-white/5">
            <TableRow v-for="item in verificationOrders" :key="item.id">
              <TableCell class="px-5 py-4 text-sm font-medium text-gray-800 dark:text-white/90">
                {{ item.hu }}
                <span class="block text-xs font-normal text-gray-500">{{ item.po }} · {{ item.batch }}</span>
              </TableCell>
              <TableCell class="px-4 py-4 text-sm text-gray-600">{{ item.machineName }}</TableCell>
              <TableCell class="px-4 py-4 text-sm">
                {{ item.dueDate }}
                <Badge class="ms-2" :color="dueColor(item)" size="sm">{{ dueLabel(item) }}</Badge>
              </TableCell>
              <TableCell class="px-4 py-4 text-end text-sm tabular-nums">{{ item.qtyOrder.toLocaleString('id-ID') }}</TableCell>
              <TableCell class="px-4 py-4 text-end text-sm tabular-nums">{{ item.qtyProduced.toLocaleString('id-ID') }}</TableCell>
              <TableCell class="px-5 py-4 text-end text-sm tabular-nums">{{ item.scrap.toLocaleString('id-ID') }}</TableCell>
            </TableRow>
          </TableBody>
        </Table>
      </div>
    </div>
  </AdminLayout>
</template>
