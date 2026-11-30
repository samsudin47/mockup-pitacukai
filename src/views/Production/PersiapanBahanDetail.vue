<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { RouterLink, useRoute } from 'vue-router'
import AdminLayout from '@/components/layout/AdminLayout.vue'
import PageBreadcrumb from '@/components/common/PageBreadcrumb.vue'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import ActiveProductSpec from '@/components/main/production/ActiveProductSpec.vue'
import MachineDowntimePanel from '@/components/main/production/MachineDowntimePanel.vue'
import {
  groupMaterialPlans,
  materialAlertHint,
  materialAlertLabel,
  useMaterialPlans,
} from '@/composables/useMaterialPlans'
import { findActiveSchedule } from '@/lib/schedule'
import { fetchSchedules } from '@/mock/production'
import type { MaterialAlert, ProductionSchedule } from '@/types/production'

const route = useRoute()
const { plans, loading, load, requestChangeover } = useMaterialPlans()
const requestingId = ref<string | null>(null)
const schedules = ref<ProductionSchedule[]>([])
const schedulesReady = ref(false)

const machine = computed(() =>
  groupMaterialPlans(
    plans.value.filter((item) => item.material.processId === 'persiapan-bahan'),
  ).find((item) => item.machineId === route.params.machineId),
)

const activeJob = computed(() =>
  machine.value ? findActiveSchedule(schedules.value, machine.value.machineId) : null,
)

function alertColor(alert: MaterialAlert) {
  if (alert === 'di-bawah-minimum') return 'error' as const
  if (alert === 'akan-habis') return 'warning' as const
  return 'success' as const
}

function formatQty(value: number, unit: string) {
  return `${value.toLocaleString('id-ID')} ${unit}`
}

async function submitChangeover(id: string) {
  requestingId.value = id
  try {
    await requestChangeover(id)
  } finally {
    requestingId.value = null
  }
}

onMounted(async () => {
  await Promise.all([
    load(),
    fetchSchedules().then((rows) => {
      schedules.value = rows
      schedulesReady.value = true
    }),
  ])
})
</script>

<template>
  <AdminLayout>
    <PageBreadcrumb :page-title="machine?.machineName ?? 'Detail bahan'" />

    <RouterLink
      to="/sbu-hss/persiapan-bahan"
      class="mb-4 inline-flex text-sm text-gray-500 hover:text-gray-800 dark:hover:text-white/90"
    >
      Kembali ke Persiapan Bahan
    </RouterLink>

    <div v-if="loading" class="text-sm text-gray-500">Memuat detail bahan...</div>

    <div
      v-else-if="!machine"
      class="rounded-2xl border border-dashed border-gray-200 p-8 text-center text-sm text-gray-500"
    >
      Mesin tidak ditemukan.
    </div>

    <div v-else class="overflow-hidden rounded-2xl border border-gray-200 bg-white dark:border-gray-800 dark:bg-white/3">
      <div class="flex flex-wrap items-start justify-between gap-3 border-b border-gray-100 px-5 py-4 dark:border-gray-800">
        <div>
          <h3 class="text-lg font-semibold text-gray-800 dark:text-white/90">{{ machine.machineName }}</h3>
          <p class="mt-1 text-sm text-gray-500">{{ machine.machineId }}</p>
        </div>
        <Badge :color="alertColor(machine.alert)" size="sm">{{ materialAlertLabel(machine.alert) }}</Badge>
      </div>

      <div v-if="schedulesReady" class="border-b border-gray-100 px-5 py-4 dark:border-gray-800">
        <ActiveProductSpec :job="activeJob" />
      </div>

      <div class="border-b border-gray-100 px-5 py-4 dark:border-gray-800">
        <MachineDowntimePanel :machine-name="machine.machineName" />
      </div>

      <div class="divide-y divide-gray-100 dark:divide-white/5">
        <section
          v-for="item in machine.materials"
          :id="item.material.id"
          :key="item.material.id"
          class="scroll-mt-24 px-5 py-4"
        >
          <div class="flex flex-wrap items-start justify-between gap-3">
            <div>
              <p class="text-sm font-medium text-gray-800 dark:text-white/90">{{ item.material.material }}</p>
              <p class="mt-1 text-xs text-gray-500">
                Minimum {{ formatQty(item.material.minimum, item.material.unit) }}
              </p>
            </div>
            <Badge :color="alertColor(item.alert)" size="sm">{{ materialAlertLabel(item.alert) }}</Badge>
          </div>

          <dl
            class="mt-3 grid overflow-hidden rounded-xl border-s border-t border-gray-200 text-sm sm:grid-cols-2 lg:grid-cols-4 dark:border-gray-800"
          >
            <div class="border-e border-b border-gray-200 px-4 py-3 dark:border-gray-800">
              <dt class="text-gray-500">Stok mesin</dt>
              <dd class="font-medium tabular-nums text-gray-800 dark:text-white/90">
                {{ formatQty(item.material.stock, item.material.unit) }}
              </dd>
            </div>
            <div class="border-e border-b border-gray-200 px-4 py-3 dark:border-gray-800">
              <dt class="text-gray-500">Stok SAP</dt>
              <dd class="tabular-nums text-gray-700 dark:text-gray-300">
                {{ formatQty(item.material.sapStock, item.material.unit) }}
              </dd>
            </div>
            <div class="border-e border-b border-gray-200 px-4 py-3 dark:border-gray-800">
              <dt class="text-gray-500">Kebutuhan</dt>
              <dd class="tabular-nums text-gray-800 dark:text-white/90">
                {{ formatQty(item.requirement, item.material.unit) }}
                <span class="block text-xs font-normal text-gray-500">
                  {{ item.sources.length ? item.sources.map((source) => source.hu).join(', ') : 'Tidak ada sisa order' }}
                </span>
              </dd>
            </div>
            <div class="border-e border-b border-gray-200 px-4 py-3 dark:border-gray-800">
              <dt class="text-gray-500">Kekurangan</dt>
              <dd class="tabular-nums text-gray-800 dark:text-white/90">
                {{ formatQty(item.shortage, item.material.unit) }}
              </dd>
            </div>
          </dl>

          <p v-if="item.alert !== 'aman'" class="mt-2 text-xs text-gray-500">{{ materialAlertHint(item) }}</p>

          <div class="mt-3">
            <Badge v-if="item.material.changeoverStatus === 'diajukan'" color="info" size="sm">
              Diajukan · {{ formatQty(item.material.changeoverQty, item.material.unit) }}
            </Badge>
            <Button
              v-else-if="item.alert !== 'aman'"
              size="sm"
              variant="outline"
              :disabled="requestingId === item.material.id"
              @click="submitChangeover(item.material.id)"
            >
              {{
                requestingId === item.material.id
                  ? 'Mengajukan...'
                  : `Ajukan ${formatQty(item.suggestedQty, item.material.unit)}`
              }}
            </Button>
            <span v-else class="text-xs text-gray-400">Tidak perlu pergantian</span>
          </div>
        </section>
      </div>
    </div>
  </AdminLayout>
</template>
