<script setup lang="ts">
import { onMounted, ref } from 'vue'
import AdminLayout from '@/components/layout/AdminLayout.vue'
import PageBreadcrumb from '@/components/common/PageBreadcrumb.vue'
import { MetricBar } from '@/components/main/maintenance'
import { Badge } from '@/components/ui/badge'
import { fetchMaintenanceSummary } from '@/mock/machines'
import type { MaintenanceSummary } from '@/types/machine'

const loading = ref(true)
const summary = ref<MaintenanceSummary | null>(null)

onMounted(async () => {
  summary.value = await fetchMaintenanceSummary()
  loading.value = false
})
</script>

<template>
  <AdminLayout>
    <PageBreadcrumb page-title="Dashboard detail" />

    <div v-if="loading" class="text-sm text-gray-500 dark:text-gray-400">Memuat detail proses...</div>

    <div v-else-if="summary" class="grid gap-4 md:grid-cols-2 md:gap-6">
      <div
        v-for="process in summary.processes"
        :key="process.processId"
        class="rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-white/3"
      >
        <h3 class="text-lg font-semibold text-gray-800 dark:text-white/90">
          {{ process.title }}
        </h3>
        <p class="mt-1 text-sm text-gray-500 dark:text-gray-400">
          Sheets hari ini: {{ process.sheets.toLocaleString('id-ID') }}
        </p>

        <div class="mt-4 flex flex-wrap gap-2">
          <Badge color="success" size="sm">Running {{ process.running }}</Badge>
          <Badge color="warning" size="sm">Offline {{ process.offline + process.idle }}</Badge>
          <Badge color="error" size="sm">Breakdown {{ process.breakdown }}</Badge>
        </div>

        <div class="mt-5 space-y-3">
          <div class="flex justify-between text-sm">
            <span class="text-gray-500 dark:text-gray-400">OEE (A × P × Q)</span>
            <span class="font-semibold text-gray-800 dark:text-white/90">
              {{ process.oee.toFixed(1) }}%
            </span>
          </div>
          <MetricBar label="Availability" :value="process.availability" />
          <MetricBar label="Performance" :value="process.performance" />
          <MetricBar label="Quality" :value="process.quality" />
        </div>
      </div>
    </div>
  </AdminLayout>
</template>
