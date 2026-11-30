<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { RouterLink } from 'vue-router'
import AdminLayout from '@/components/layout/AdminLayout.vue'
import PageBreadcrumb from '@/components/common/PageBreadcrumb.vue'
import CardFooter from '@/components/main/tables/basic-tables/table-three/CardFooter.vue'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { groupMaterialPlans, useMaterialPlans } from '@/composables/useMaterialPlans'
import { useDowntimeReports } from '@/composables/useDowntimeReports'
import ProcessSummary from '@/components/main/production/ProcessSummary.vue'
import { getMachineStatusColor, getMachineStatusLabel } from '@/lib/machine'
import { fetchMachines } from '@/mock/machines'
import type { Machine, MachineStatus } from '@/types/machine'
import type { MaterialAlert } from '@/types/production'

const PAGE_SIZE = 6

const { plans, loading, load } = useMaterialPlans()
const { load: loadDowntime, pendingCount } = useDowntimeReports()
const machines = ref<Machine[]>([])
const machinesReady = ref(false)
const currentPage = ref(1)
const pageLoading = computed(() => loading.value || !machinesReady.value)

const machineCards = computed(() =>
  groupMaterialPlans(plans.value.filter((item) => item.material.processId === 'persiapan-bahan')),
)

const totalPages = computed(() => Math.max(1, Math.ceil(machineCards.value.length / PAGE_SIZE)))

const paginatedCards = computed(() => {
  const start = (currentPage.value - 1) * PAGE_SIZE
  return machineCards.value.slice(start, start + PAGE_SIZE)
})

const pageInfo = computed(() => {
  const total = machineCards.value.length
  if (total === 0) return '0 mesin'
  const start = (currentPage.value - 1) * PAGE_SIZE + 1
  const end = Math.min(currentPage.value * PAGE_SIZE, total)
  return `${start}–${end} dari ${total} mesin`
})

const statusByMachine = computed(() => {
  const map = new Map<string, MachineStatus>()
  for (const machine of machines.value) map.set(machine.id, machine.status)
  return map
})

function machineStatus(machineId: string): MachineStatus {
  return statusByMachine.value.get(machineId) ?? 'offline'
}

function warningCount(materials: { alert: MaterialAlert }[]) {
  return materials.filter((item) => item.alert !== 'aman').length
}

onMounted(async () => {
  await Promise.all([
    load(),
    loadDowntime(),
    fetchMachines('persiapan-bahan').then((rows) => {
      machines.value = rows
      machinesReady.value = true
    }),
  ])
})
</script>

<template>
  <AdminLayout>
    <PageBreadcrumb page-title="Persiapan Bahan" />

    <ProcessSummary process-id="persiapan-bahan" />

    <div class="mb-5">
      <h3 class="text-lg font-semibold text-gray-800 dark:text-white/90">Perencanaan bahan baku</h3>
      <p class="mt-1 max-w-3xl text-sm text-gray-500 dark:text-gray-400">
        Setiap kartu mengikuti satu mesin. Buka detail untuk melihat spesifikasi produk yang sedang dikerjakan, kebutuhan stok, dan validasi downtime.
      </p>
    </div>

    <div v-if="pageLoading" class="text-sm text-gray-500">Memuat rencana bahan...</div>

    <template v-else>
      <div class="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
      <article
        v-for="card in paginatedCards"
        :key="card.machineId"
        class="flex flex-col rounded-2xl border border-gray-200 bg-white p-4 dark:border-gray-800 dark:bg-white/3"
      >
        <div class="flex items-start justify-between gap-3">
          <div class="min-w-0">
            <h3 class="truncate text-sm font-semibold text-gray-800 dark:text-white/90">
              {{ card.machineName }}
            </h3>
            <p class="mt-1 text-xs text-gray-500">{{ card.machineId }}</p>
          </div>
          <Badge :color="getMachineStatusColor(machineStatus(card.machineId))" size="sm">
            {{ getMachineStatusLabel(machineStatus(card.machineId)) }}
          </Badge>
        </div>

        <p class="mt-4 text-sm text-gray-600 dark:text-gray-300">
          {{ card.materials.length }} bahan
          <span v-if="warningCount(card.materials)" class="text-gray-500">
            · {{ warningCount(card.materials) }} perlu perhatian
          </span>
          <span v-if="pendingCount(card.machineName)" class="text-warning-700">
            · {{ pendingCount(card.machineName) }} menunggu
          </span>
        </p>

        <div class="mt-4 flex justify-end">
          <Button size="sm" variant="outline" as-child>
            <RouterLink :to="`/sbu-hss/persiapan-bahan/${card.machineId}`">Detail</RouterLink>
          </Button>
        </div>
      </article>
      </div>

      <div class="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p class="text-sm text-gray-500 dark:text-gray-400">{{ pageInfo }}</p>
        <CardFooter
          class="border-t-0 px-0 py-0"
          :current-page="currentPage"
          :total-pages="totalPages"
          @page-change="(page) => (currentPage = page)"
        />
      </div>
    </template>
  </AdminLayout>
</template>
