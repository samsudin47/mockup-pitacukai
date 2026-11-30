<script setup lang="ts">
import { onMounted, ref } from 'vue'
import AdminLayout from '@/components/layout/AdminLayout.vue'
import PageBreadcrumb from '@/components/common/PageBreadcrumb.vue'
import ScheduleFormModal from '@/components/main/production/ScheduleFormModal.vue'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Table, TableBody, TableCell, TableHeader, TableRow } from '@/components/ui/table'
import { PROCESS_STEPS } from '@/constants/process'
import { PencilIcon } from '@/icons/layout'
import { fetchSchedules, pushScheduleToHmi } from '@/mock/production'
import type { ProcessStepId } from '@/types/machine'
import type { ProductionSchedule, ScheduleStatus } from '@/types/production'

const loading = ref(true)
const rows = ref<ProductionSchedule[]>([])
const pushingId = ref<string | null>(null)
const formOpen = ref(false)
const editing = ref<ProductionSchedule | null>(null)

function processTitle(processId: ProcessStepId) {
  return PROCESS_STEPS.find((step) => step.id === processId)?.title ?? processId
}

function statusLabel(status: ScheduleStatus) {
  if (status === 'berjalan') return 'Berjalan'
  if (status === 'selesai') return 'Selesai'
  if (status === 'tertunda') return 'Tertunda'
  return 'Dijadwalkan'
}

function statusColor(status: ScheduleStatus) {
  if (status === 'berjalan') return 'success' as const
  if (status === 'selesai') return 'info' as const
  if (status === 'tertunda') return 'error' as const
  return 'gray' as const
}

function openCreate() {
  editing.value = null
  formOpen.value = true
}

function openEdit(item: ProductionSchedule) {
  if (item.pushedToHmi) return
  editing.value = item
  formOpen.value = true
}

function onSaved(item: ProductionSchedule) {
  const exists = rows.value.some((row) => row.id === item.id)
  rows.value = exists
    ? rows.value.map((row) => (row.id === item.id ? item : row))
    : [item, ...rows.value]
}

async function push(id: string) {
  pushingId.value = id
  const updated = await pushScheduleToHmi(id)
  if (updated) rows.value = rows.value.map((item) => (item.id === id ? updated : item))
  pushingId.value = null
}

onMounted(async () => {
  rows.value = await fetchSchedules()
  loading.value = false
})
</script>

<template>
  <AdminLayout>
    <PageBreadcrumb page-title="Schedule Management" />

    <div class="overflow-hidden rounded-2xl border border-gray-200 bg-white dark:border-gray-800 dark:bg-white/3">
      <div class="flex flex-wrap items-center justify-end gap-3 border-b border-gray-100 px-5 py-4 dark:border-gray-800">
        <Button size="sm" @click="openCreate">+ Schedule Management</Button>
      </div>

      <div v-if="loading" class="px-5 py-8 text-sm text-gray-500">Memuat jadwal produksi...</div>

      <div v-else class="max-w-full overflow-x-auto">
        <Table>
          <TableHeader class="border-b border-gray-100 bg-gray-50 dark:border-white/5 dark:bg-white/2">
            <TableRow>
              <TableCell is-header class="px-5 py-3 text-start text-xs font-medium text-gray-500">HU / PO / Batch</TableCell>
              <TableCell is-header class="px-4 py-3 text-start text-xs font-medium text-gray-500">Spesifikasi</TableCell>
              <TableCell is-header class="px-4 py-3 text-start text-xs font-medium text-gray-500">Proses</TableCell>
              <TableCell is-header class="px-4 py-3 text-start text-xs font-medium text-gray-500">Mesin</TableCell>
              <TableCell is-header class="px-4 py-3 text-end text-xs font-medium text-gray-500">Kuota order</TableCell>
              <TableCell is-header class="px-4 py-3 text-end text-xs font-medium text-gray-500">Produksi</TableCell>
              <TableCell is-header class="px-4 py-3 text-start text-xs font-medium text-gray-500">Status</TableCell>
              <TableCell is-header class="px-4 py-3 text-start text-xs font-medium text-gray-500">HMI</TableCell>
              <TableCell is-header class="px-5 py-3 text-start text-xs font-medium text-gray-500">Aksi</TableCell>
            </TableRow>
          </TableHeader>
          <TableBody class="divide-y divide-gray-100 dark:divide-white/5">
            <TableRow v-for="item in rows" :key="item.id">
              <TableCell class="px-5 py-4 text-sm text-gray-800 dark:text-white/90">
                <span class="font-medium">{{ item.hu }}</span>
                <span class="block text-xs text-gray-500">{{ item.po }} · {{ item.batch }} · {{ item.shift }}</span>
              </TableCell>
              <TableCell class="max-w-xs px-4 py-4 text-sm text-gray-600 dark:text-gray-300">
                <span class="font-medium text-gray-800 dark:text-white/90">{{ item.productName }}</span>
                <span class="block text-xs text-gray-500">{{ item.spec }}</span>
              </TableCell>
              <TableCell class="px-4 py-4 text-sm text-gray-600">{{ processTitle(item.processId) }}</TableCell>
              <TableCell class="px-4 py-4 text-sm text-gray-600">{{ item.machineName }}</TableCell>
              <TableCell class="px-4 py-4 text-end text-sm tabular-nums text-gray-800 dark:text-white/90">
                {{ item.qtyOrder.toLocaleString('id-ID') }}
              </TableCell>
              <TableCell class="px-4 py-4 text-end text-sm tabular-nums text-gray-800 dark:text-white/90">
                {{ item.qtyProduced.toLocaleString('id-ID') }}
              </TableCell>
              <TableCell class="px-4 py-4">
                <Badge :color="statusColor(item.status)" size="sm">{{ statusLabel(item.status) }}</Badge>
              </TableCell>
              <TableCell class="px-4 py-4">
                <Badge v-if="item.pushedToHmi" color="success" size="sm">Terkirim</Badge>
                <Button
                  v-else
                  size="sm"
                  variant="outline"
                  :disabled="pushingId === item.id"
                  @click="push(item.id)"
                >
                  {{ pushingId === item.id ? 'Mengirim...' : 'Teruskan ke HMI' }}
                </Button>
              </TableCell>
              <TableCell class="px-5 py-4">
                <Button
                  v-if="!item.pushedToHmi"
                  size="icon-sm"
                  variant="outline"
                  aria-label="Ubah jadwal"
                  @click="openEdit(item)"
                >
                  <PencilIcon class="size-4" />
                </Button>
                <span v-else class="text-xs text-gray-400">Terkunci</span>
              </TableCell>
            </TableRow>
          </TableBody>
        </Table>
      </div>
    </div>

    <ScheduleFormModal v-model:open="formOpen" :schedule="editing" @saved="onSaved" />
  </AdminLayout>
</template>
