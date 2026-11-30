<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { RouterLink, useRoute } from 'vue-router'
import AdminLayout from '@/components/layout/AdminLayout.vue'
import PageBreadcrumb from '@/components/common/PageBreadcrumb.vue'
import ActiveProductSpec from '@/components/main/production/ActiveProductSpec.vue'
import MachineDowntimePanel from '@/components/main/production/MachineDowntimePanel.vue'
import { PROCESS_STEPS } from '@/constants/process'
import { PROCESS_LIST_PATH } from '@/constants/processPaths'
import { findActiveSchedule } from '@/lib/schedule'
import { fetchMachines } from '@/mock/machines'
import { fetchSchedules } from '@/mock/production'
import type { Machine, ProcessStepId } from '@/types/machine'
import type { ProductionSchedule } from '@/types/production'

const listPath = PROCESS_LIST_PATH

const route = useRoute()
const loading = ref(true)
const machine = ref<Machine | null>(null)
const schedules = ref<ProductionSchedule[]>([])

const processId = computed(() => route.meta.processId as ProcessStepId)
const backPath = computed(() => listPath[processId.value])
const processTitle = computed(
  () => PROCESS_STEPS.find((step) => step.id === processId.value)?.title ?? 'Proses',
)
const activeJob = computed(() =>
  machine.value ? findActiveSchedule(schedules.value, machine.value.id) : null,
)

watch(
  () => [route.params.machineId, processId.value] as const,
  async ([machineId, step]) => {
    loading.value = true
    const [machineRows, scheduleRows] = await Promise.all([fetchMachines(step), fetchSchedules()])
    machine.value = machineRows.find((item) => item.id === machineId) ?? null
    schedules.value = scheduleRows
    loading.value = false
  },
  { immediate: true },
)
</script>

<template>
  <AdminLayout>
    <PageBreadcrumb :page-title="machine?.name ?? 'Detail mesin'" />

    <RouterLink
      :to="backPath"
      class="mb-4 inline-flex text-sm text-gray-500 hover:text-gray-800 dark:hover:text-white/90"
    >
      Kembali ke {{ processTitle }}
    </RouterLink>

    <div v-if="loading" class="text-sm text-gray-500">Memuat spesifikasi mesin...</div>

    <div
      v-else-if="!machine"
      class="rounded-2xl border border-dashed border-gray-200 p-8 text-center text-sm text-gray-500"
    >
      Mesin tidak ditemukan.
    </div>

    <div v-else class="rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-white/3">
      <h3 class="text-lg font-semibold text-gray-800 dark:text-white/90">{{ machine.name }}</h3>
      <p class="mt-1 text-sm text-gray-500">{{ machine.code }}</p>
      <div class="mt-4">
        <ActiveProductSpec :job="activeJob" />
      </div>
      <div class="mt-6 border-t border-gray-100 pt-5 dark:border-gray-800">
        <MachineDowntimePanel :machine-name="machine.name" />
      </div>
    </div>
  </AdminLayout>
</template>
