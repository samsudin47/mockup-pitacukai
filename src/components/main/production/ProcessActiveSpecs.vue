<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { RouterLink } from 'vue-router'
import { Button } from '@/components/ui/button'
import { useDowntimeReports } from '@/composables/useDowntimeReports'
import { PROCESS_LIST_PATH } from '@/constants/processPaths'
import { fetchMachines } from '@/mock/machines'
import type { Machine, ProcessStepId } from '@/types/machine'

const props = defineProps<{
  processId: ProcessStepId
}>()

const listPath = PROCESS_LIST_PATH

const loading = ref(true)
const machines = ref<Machine[]>([])
const { load: loadDowntime, pendingCount } = useDowntimeReports()

onMounted(async () => {
  const [machineRows] = await Promise.all([fetchMachines(props.processId), loadDowntime()])
  machines.value = machineRows
  loading.value = false
})
</script>

<template>
  <section class="mb-6">
    <h3 class="text-lg font-semibold text-gray-800 dark:text-white/90">Spesifikasi sedang dikerjakan</h3>
    <p class="mt-1 text-sm text-gray-500 dark:text-gray-400">
      Buka detail untuk melihat spesifikasi produk dan validasi downtime mesin.
    </p>

    <p v-if="loading" class="mt-4 text-sm text-gray-500">Memuat daftar mesin...</p>

    <div v-else class="mt-4 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
      <article
        v-for="machine in machines"
        :key="machine.id"
        class="flex flex-col rounded-2xl border border-gray-200 bg-white p-4 dark:border-gray-800 dark:bg-white/3"
      >
        <h4 class="text-sm font-semibold text-gray-800 dark:text-white/90">{{ machine.name }}</h4>
        <p class="mt-1 text-xs text-gray-500">{{ machine.code }}</p>
        <p v-if="pendingCount(machine.name)" class="mt-3 text-sm text-warning-700">
          {{ pendingCount(machine.name) }} menunggu
        </p>
        <div class="mt-4 flex justify-end">
          <Button size="sm" variant="outline" as-child>
            <RouterLink :to="`${listPath[processId]}/${machine.id}`">Detail</RouterLink>
          </Button>
        </div>
      </article>
    </div>
  </section>
</template>
