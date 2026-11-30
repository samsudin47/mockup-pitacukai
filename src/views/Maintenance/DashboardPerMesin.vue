<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { RouterLink } from 'vue-router'
import AdminLayout from '@/components/layout/AdminLayout.vue'
import PageBreadcrumb from '@/components/common/PageBreadcrumb.vue'
import { MetricBar } from '@/components/main/maintenance'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  formatPercent,
  getMachineStatusColor,
  getMachineStatusLabel,
} from '@/lib/machine'
import { fetchMachines } from '@/mock/machines'
import type { Machine } from '@/types/machine'

const loading = ref(true)
const machines = ref<Machine[]>([])

onMounted(async () => {
  machines.value = await fetchMachines()
  loading.value = false
})
</script>

<template>
  <AdminLayout>
    <PageBreadcrumb page-title="Dashboard setiap mesin" />

    <div v-if="loading" class="text-sm text-gray-500 dark:text-gray-400">Memuat data mesin...</div>

    <div v-else class="grid gap-4 md:grid-cols-2 xl:grid-cols-3 md:gap-6">
      <div
        v-for="machine in machines"
        :key="machine.id"
        class="rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-white/3"
      >
        <div class="flex items-start justify-between gap-2">
          <div>
            <h3 class="text-base font-semibold text-gray-800 dark:text-white/90">
              {{ machine.name }}
            </h3>
            <p class="mt-1 text-sm text-gray-500 dark:text-gray-400">{{ machine.code }}</p>
          </div>
          <Badge :color="getMachineStatusColor(machine.status)" size="sm">
            {{ getMachineStatusLabel(machine.status) }}
          </Badge>
        </div>

        <div class="mt-4 space-y-3">
          <div class="flex justify-between text-sm">
            <span class="text-gray-500 dark:text-gray-400">OEE</span>
            <span class="font-semibold text-gray-800 dark:text-white/90">
              {{ formatPercent(machine.oee) }}
            </span>
          </div>
          <MetricBar label="Availability" :value="machine.availability" />
          <MetricBar label="Performance" :value="machine.performance" />
          <MetricBar label="Quality" :value="machine.quality" />
          <Button variant="outline" size="sm" class="w-full" as-child>
            <RouterLink :to="`/list-mesin/${machine.id}`">Lihat detail</RouterLink>
          </Button>
        </div>
      </div>
    </div>
  </AdminLayout>
</template>
