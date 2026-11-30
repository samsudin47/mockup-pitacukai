<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { useDowntimeReports } from '@/composables/useDowntimeReports'
import type { DowntimeValidation } from '@/types/production'

const props = defineProps<{
  machineName: string
}>()

const { loading, load, forMachine, decide } = useDowntimeReports()
const actingId = ref<string | null>(null)
const rows = computed(() => forMachine(props.machineName))

function validationLabel(status: DowntimeValidation) {
  if (status === 'disetujui') return 'Disetujui'
  if (status === 'ditolak') return 'Ditolak'
  return 'Menunggu'
}

function validationColor(status: DowntimeValidation) {
  if (status === 'disetujui') return 'success' as const
  if (status === 'ditolak') return 'error' as const
  return 'warning' as const
}

function formatWhen(value: string) {
  return new Date(value).toLocaleString('id-ID', {
    dateStyle: 'medium',
    timeStyle: 'short',
  })
}

async function submit(id: string, validation: 'disetujui' | 'ditolak') {
  actingId.value = id
  try {
    await decide(id, validation)
  } finally {
    actingId.value = null
  }
}

onMounted(load)
</script>

<template>
  <section>
    <h4 class="text-sm font-semibold text-gray-800 dark:text-white/90">Validasi downtime</h4>
    <p v-if="loading" class="mt-2 text-sm text-gray-500">Memuat laporan downtime...</p>
    <p v-else-if="rows.length === 0" class="mt-2 text-sm text-gray-500">
      Tidak ada laporan downtime pada mesin ini.
    </p>
    <ul v-else class="mt-3 divide-y divide-gray-100 rounded-xl border border-gray-200 dark:divide-gray-800 dark:border-gray-800">
      <li v-for="item in rows" :key="item.id" class="px-4 py-3">
        <div class="flex flex-wrap items-start justify-between gap-3">
          <div>
            <p class="text-sm text-gray-800 dark:text-white/90">{{ item.reason }}</p>
            <p class="mt-1 text-xs text-gray-500">
              {{ formatWhen(item.reportedAt) }} · {{ item.operatorName }} · {{ item.shift }} ·
              {{ item.durationMinutes }} mnt
            </p>
          </div>
          <Badge :color="validationColor(item.validation)" size="sm">
            {{ validationLabel(item.validation) }}
          </Badge>
        </div>
        <div v-if="item.validation === 'pending'" class="mt-3 flex gap-2">
          <Button size="sm" :disabled="actingId === item.id" @click="submit(item.id, 'disetujui')">
            Setujui
          </Button>
          <Button
            size="sm"
            variant="outline"
            :disabled="actingId === item.id"
            @click="submit(item.id, 'ditolak')"
          >
            Tolak
          </Button>
        </div>
      </li>
    </ul>
  </section>
</template>
