<script setup lang="ts">
import flatpickr from 'flatpickr'
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import AdminLayout from '@/components/layout/AdminLayout.vue'
import PageBreadcrumb from '@/components/common/PageBreadcrumb.vue'
import { MachineCard, ProcessStepper, ProcessSummaryCards } from '@/components/main/maintenance'
import CardFooter from '@/components/main/tables/basic-tables/table-three/CardFooter.vue'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { CalendarIcon } from '@/icons/layout'
import { PROCESS_STEPS } from '@/constants/process'
import { fetchMachines } from '@/mock/machines'
import type { Machine, ProcessStepId } from '@/types/machine'
import { cn } from '@/utils/cn'

const PAGE_SIZE = 6

const activeStep = ref<ProcessStepId>('persiapan-bahan')
const typingQuery = ref('')
const startDate = ref('')
const endDate = ref('')
const loading = ref(true)
const machines = ref<Machine[]>([])
const currentPage = ref(1)

const startDateInput = ref<HTMLInputElement | null>(null)
const endDateInput = ref<HTMLInputElement | null>(null)
let startPicker: flatpickr.Instance | null = null
let endPicker: flatpickr.Instance | null = null

const dateInputClass = cn(
  'h-11 w-36 cursor-pointer rounded-[10px] border border-gray-300 bg-white py-2.5 ps-10 pe-3 text-sm font-normal text-gray-800 shadow-theme-xs outline-hidden transition-colors',
  'placeholder:text-gray-400 focus:border-brand-300 focus:ring-3 focus:ring-brand-500/20',
  'dark:border-gray-700 dark:bg-gray-900 dark:text-white/90 dark:placeholder:text-gray-500 dark:focus:border-brand-500/40',
)

const listMesinSteps = computed(() =>
  PROCESS_STEPS.filter(
    (step) => step.id !== 'hitung-bahan-baku' && step.id !== 'hitung-hasil-cetak',
  ),
)

const activeStepTitle = computed(
  () => listMesinSteps.value.find((step) => step.id === activeStep.value)?.title ?? '',
)

const filteredMachines = computed(() => {
  const query = typingQuery.value.trim().toLowerCase()
  if (!query) return machines.value
  return machines.value.filter(
    (machine) =>
      machine.name.toLowerCase().includes(query) ||
      machine.code.toLowerCase().includes(query) ||
      (machine.operatorNp?.toLowerCase().includes(query) ?? false),
  )
})

const totalPages = computed(() =>
  Math.max(1, Math.ceil(filteredMachines.value.length / PAGE_SIZE)),
)

const paginatedMachines = computed(() => {
  const start = (currentPage.value - 1) * PAGE_SIZE
  return filteredMachines.value.slice(start, start + PAGE_SIZE)
})

const pageInfo = computed(() => {
  const total = filteredMachines.value.length
  if (total === 0) return '0 mesin'
  const start = (currentPage.value - 1) * PAGE_SIZE + 1
  const end = Math.min(currentPage.value * PAGE_SIZE, total)
  return `${start}–${end} dari ${total} mesin`
})

const highlightedId = computed(() => {
  const query = typingQuery.value.trim().toLowerCase()
  if (!query) return null
  return filteredMachines.value[0]?.id ?? null
})

async function loadMachines() {
  loading.value = true
  currentPage.value = 1
  machines.value = await fetchMachines(activeStep.value)
  loading.value = false
}

watch(activeStep, () => {
  void loadMachines()
})

watch(typingQuery, () => {
  currentPage.value = 1
})

watch(totalPages, (pages) => {
  if (currentPage.value > pages) currentPage.value = pages
})

onMounted(() => {
  void loadMachines()

  if (startDateInput.value) {
    startPicker = flatpickr(startDateInput.value, {
      dateFormat: 'd/m/Y',
      monthSelectorType: 'static',
      onChange: (_dates, dateStr) => {
        startDate.value = dateStr
        if (endPicker && _dates[0]) {
          endPicker.set('minDate', _dates[0])
        }
      },
    })
  }

  if (endDateInput.value) {
    endPicker = flatpickr(endDateInput.value, {
      dateFormat: 'd/m/Y',
      monthSelectorType: 'static',
      onChange: (_dates, dateStr) => {
        endDate.value = dateStr
        if (startPicker && _dates[0]) {
          startPicker.set('maxDate', _dates[0])
        }
      },
    })
  }
})

onBeforeUnmount(() => {
  startPicker?.destroy()
  endPicker?.destroy()
})
</script>

<template>
  <AdminLayout>
    <PageBreadcrumb page-title="List Mesin" />

    <div
      class="mb-6 rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-white/3 md:p-6"
    >
      <div class="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <h3 class="text-lg font-semibold text-gray-800 dark:text-white/90">Alur Proses</h3>

        <div
          class="flex flex-wrap items-center gap-2 sm:justify-end"
          :aria-label="`Periode ${startDate || 'mulai'} s/d ${endDate || 'akhir'}`"
        >
          <div class="relative">
            <CalendarIcon
              class="pointer-events-none absolute start-3 top-1/2 size-5 -translate-y-1/2 text-gray-500 dark:text-gray-400"
            />
            <input
              id="period-start"
              ref="startDateInput"
              type="text"
              readonly
              :class="dateInputClass"
              placeholder="Tanggal mulai"
            />
          </div>
          <span class="text-sm font-medium text-gray-500 dark:text-gray-400">s/d</span>
          <div class="relative">
            <CalendarIcon
              class="pointer-events-none absolute start-3 top-1/2 size-5 -translate-y-1/2 text-gray-500 dark:text-gray-400"
            />
            <input
              id="period-end"
              ref="endDateInput"
              type="text"
              readonly
              :class="dateInputClass"
              placeholder="Tanggal akhir"
            />
          </div>
        </div>
      </div>

      <div class="mt-5 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <ProcessStepper v-model="activeStep" :steps="listMesinSteps" />

        <div class="flex w-full items-center gap-3 sm:ms-auto sm:w-auto">
          <Label for="machine-query" class="shrink-0 whitespace-nowrap">Cari / ketik mesin</Label>
          <Input
            id="machine-query"
            v-model="typingQuery"
            class="w-full sm:w-64"
            placeholder="Nama, kode mesin, atau NP..."
          />
        </div>
      </div>
    </div>

    <ProcessSummaryCards :machines="machines" :process-title="activeStepTitle" />

    <div class="space-y-4">
      <h3 class="text-lg font-semibold text-gray-800 dark:text-white/90">
        Mesin · {{ activeStepTitle }}
      </h3>

      <div v-if="loading" class="text-sm text-gray-500 dark:text-gray-400">
        Memuat daftar mesin...
      </div>

      <div
        v-else-if="filteredMachines.length === 0"
        class="rounded-2xl border border-dashed border-gray-200 p-8 text-center text-sm text-gray-500 dark:border-gray-800 dark:text-gray-400"
      >
        Tidak ada mesin pada tahap ini.
      </div>

      <template v-else>
        <div class="grid gap-4 md:grid-cols-2 xl:grid-cols-3 md:gap-6">
          <MachineCard
            v-for="machine in paginatedMachines"
            :key="machine.id"
            :machine="machine"
            :highlight="machine.id === highlightedId"
          />
        </div>

        <div class="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <p class="text-sm text-gray-500 dark:text-gray-400">{{ pageInfo }}</p>
          <CardFooter
            class="border-t-0 px-0 py-0"
            :current-page="currentPage"
            :total-pages="totalPages"
            @page-change="(page) => (currentPage = page)"
          />
        </div>
      </template>
    </div>
  </AdminLayout>
</template>
