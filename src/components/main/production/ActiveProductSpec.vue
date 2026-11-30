<script setup lang="ts">
import { computed } from 'vue'
import { Badge } from '@/components/ui/badge'
import type { ProductionSchedule } from '@/types/production'

const props = defineProps<{
  job: ProductionSchedule | null
}>()

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des']

const identity = computed(() => {
  const parts = (props.job?.spec ?? '').split(' · ').map((part) => part.trim())
  if (parts.length !== 4) return null
  const bahan = parts[2]
  const satuan = parts[3]
  return {
    seri: parts[0].replace(/^seri\s+/i, ''),
    tahun: parts[1].replace(/^tahun anggaran\s+/i, ''),
    bahan: bahan.charAt(0).toUpperCase() + bahan.slice(1),
    satuan: satuan.charAt(0).toUpperCase() + satuan.slice(1),
  }
})

function formatSheets(value: number) {
  return `${value.toLocaleString('id-ID')} lbr`
}

function formatDue(value: string) {
  const [year, month, day] = value.split('-').map(Number)
  if (!year || !month || !day || !MONTHS[month - 1]) return value
  return `${day} ${MONTHS[month - 1]} ${year}`
}
</script>

<template>
  <div>
    <p class="text-xs text-gray-500">Sedang dikerjakan</p>
    <template v-if="job">
      <p class="mt-1 text-sm font-semibold text-gray-800 dark:text-white/90">{{ job.productName }}</p>
      <dl
        class="mt-3 grid overflow-hidden rounded-xl border-s border-t border-gray-200 text-sm sm:grid-cols-2 lg:grid-cols-4 dark:border-gray-800"
      >
        <template v-if="identity">
          <div class="border-e border-b border-gray-200 px-4 py-3 dark:border-gray-800">
            <dt class="text-gray-500">Seri</dt>
            <dd class="font-medium text-gray-800 dark:text-white/90">{{ identity.seri }}</dd>
          </div>
          <div class="border-e border-b border-gray-200 px-4 py-3 dark:border-gray-800">
            <dt class="text-gray-500">Tahun</dt>
            <dd class="font-medium text-gray-800 dark:text-white/90">{{ identity.tahun }}</dd>
          </div>
          <div class="border-e border-b border-gray-200 px-4 py-3 dark:border-gray-800">
            <dt class="text-gray-500">Bahan</dt>
            <dd class="font-medium text-gray-800 dark:text-white/90">{{ identity.bahan }}</dd>
          </div>
          <div class="border-e border-b border-gray-200 px-4 py-3 dark:border-gray-800">
            <dt class="text-gray-500">Satuan</dt>
            <dd class="font-medium text-gray-800 dark:text-white/90">{{ identity.satuan }}</dd>
          </div>
        </template>
        <div
          v-else
          class="border-e border-b border-gray-200 px-4 py-3 sm:col-span-2 lg:col-span-4 dark:border-gray-800"
        >
          <dt class="text-gray-500">Spesifikasi</dt>
          <dd class="font-medium text-gray-800 dark:text-white/90">{{ job.spec }}</dd>
        </div>
        <div class="border-e border-b border-gray-200 px-4 py-3 dark:border-gray-800">
          <dt class="text-gray-500">HU</dt>
          <dd class="font-medium text-gray-800 dark:text-white/90">{{ job.hu }}</dd>
        </div>
        <div class="border-e border-b border-gray-200 px-4 py-3 dark:border-gray-800">
          <dt class="text-gray-500">PO</dt>
          <dd class="font-medium text-gray-800 dark:text-white/90">{{ job.po }}</dd>
        </div>
        <div class="border-e border-b border-gray-200 px-4 py-3 dark:border-gray-800">
          <dt class="text-gray-500">Batch</dt>
          <dd class="font-medium text-gray-800 dark:text-white/90">{{ job.batch }}</dd>
        </div>
        <div class="border-e border-b border-gray-200 px-4 py-3 dark:border-gray-800">
          <dt class="text-gray-500">Shift</dt>
          <dd class="font-medium text-gray-800 dark:text-white/90">{{ job.shift }}</dd>
        </div>
        <div class="border-e border-b border-gray-200 px-4 py-3 dark:border-gray-800">
          <dt class="text-gray-500">Kuota</dt>
          <dd class="font-medium tabular-nums text-gray-800 dark:text-white/90">
            {{ formatSheets(job.qtyOrder) }}
          </dd>
        </div>
        <div class="border-e border-b border-gray-200 px-4 py-3 dark:border-gray-800">
          <dt class="text-gray-500">Produksi</dt>
          <dd class="font-medium tabular-nums text-gray-800 dark:text-white/90">
            {{ formatSheets(job.qtyProduced) }}
          </dd>
        </div>
        <div class="border-e border-b border-gray-200 px-4 py-3 dark:border-gray-800">
          <dt class="text-gray-500">Jatuh tempo</dt>
          <dd class="font-medium text-gray-800 dark:text-white/90">{{ formatDue(job.dueDate) }}</dd>
        </div>
        <div class="border-e border-b border-gray-200 px-4 py-3 dark:border-gray-800">
          <dt class="text-gray-500">HMI</dt>
          <dd class="mt-0.5">
            <Badge :color="job.pushedToHmi ? 'success' : 'gray'" size="sm">
              {{ job.pushedToHmi ? 'Terkirim' : 'Belum dikirim' }}
            </Badge>
          </dd>
        </div>
      </dl>
    </template>
    <p v-else class="mt-1 text-sm text-gray-500">Tidak ada produk yang sedang dikerjakan</p>
  </div>
</template>
