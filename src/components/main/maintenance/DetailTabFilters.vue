<script setup lang="ts">
import flatpickr from 'flatpickr'
import { onBeforeUnmount, onMounted, ref, watch } from 'vue'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { CalendarIcon } from '@/icons/layout'
import { cn } from '@/utils/cn'

interface OperatorOption {
  np: string
  name: string
}

const props = withDefaults(
  defineProps<{
    startDate: string
    endDate: string
    shift: string
    operatorNp?: string
    operators?: OperatorOption[]
    showOperator?: boolean
    showShift?: boolean
  }>(),
  {
    operatorNp: 'all',
    operators: () => [],
    showOperator: true,
    showShift: true,
  },
)

const emit = defineEmits<{
  'update:startDate': [value: string]
  'update:endDate': [value: string]
  'update:shift': [value: string]
  'update:operatorNp': [value: string]
}>()

const startDateInput = ref<HTMLInputElement | null>(null)
const endDateInput = ref<HTMLInputElement | null>(null)
let startPicker: flatpickr.Instance | null = null
let endPicker: flatpickr.Instance | null = null

const dateInputClass = cn(
  'h-11 w-36 cursor-pointer rounded-[10px] border border-gray-300 bg-white py-2.5 ps-10 pe-3 text-sm font-normal text-gray-800 shadow-theme-xs outline-hidden transition-colors',
  'placeholder:text-gray-400 focus:border-brand-300 focus:ring-3 focus:ring-brand-500/20',
  'dark:border-gray-700 dark:bg-gray-900 dark:text-white/90 dark:placeholder:text-gray-500 dark:focus:border-brand-500/40',
)

onMounted(() => {
  if (startDateInput.value) {
    startPicker = flatpickr(startDateInput.value, {
      dateFormat: 'Y-m-d',
      monthSelectorType: 'static',
      defaultDate: props.startDate || undefined,
      onChange: (_dates, dateStr) => {
        emit('update:startDate', dateStr)
        if (endPicker && _dates[0]) {
          endPicker.set('minDate', _dates[0])
        }
      },
    })
  }

  if (endDateInput.value) {
    endPicker = flatpickr(endDateInput.value, {
      dateFormat: 'Y-m-d',
      monthSelectorType: 'static',
      defaultDate: props.endDate || undefined,
      onChange: (_dates, dateStr) => {
        emit('update:endDate', dateStr)
        if (startPicker && _dates[0]) {
          startPicker.set('maxDate', _dates[0])
        }
      },
    })
  }
})

watch(
  () => [props.startDate, props.endDate] as const,
  ([start, end]) => {
    if (startPicker && start && startPicker.input.value !== start) {
      startPicker.setDate(start, false)
    }
    if (endPicker && end && endPicker.input.value !== end) {
      endPicker.setDate(end, false)
    }
  },
)

onBeforeUnmount(() => {
  startPicker?.destroy()
  endPicker?.destroy()
})
</script>

<template>
  <div class="flex flex-wrap items-center gap-2 sm:justify-end">
    <div
      class="flex flex-wrap items-center gap-2"
      :aria-label="`Periode ${startDate || 'mulai'} s/d ${endDate || 'akhir'}`"
    >
      <div class="relative">
        <CalendarIcon
          class="pointer-events-none absolute start-3 top-1/2 size-5 -translate-y-1/2 text-gray-500 dark:text-gray-400"
        />
        <input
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
          ref="endDateInput"
          type="text"
          readonly
          :class="dateInputClass"
          placeholder="Tanggal akhir"
        />
      </div>
    </div>

    <Select
      v-if="showShift"
      :model-value="shift"
      @update:model-value="emit('update:shift', String($event))"
    >
      <SelectTrigger class="w-36">
        <SelectValue placeholder="Gilir" />
      </SelectTrigger>
      <SelectContent>
        <SelectItem value="all">Semua gilir</SelectItem>
        <SelectItem value="1">1 Gilir</SelectItem>
        <SelectItem value="2">2 Gilir</SelectItem>
      </SelectContent>
    </Select>

    <Select
      v-if="showOperator"
      :model-value="operatorNp"
      @update:model-value="emit('update:operatorNp', String($event))"
    >
      <SelectTrigger class="w-56">
        <SelectValue placeholder="Operator" />
      </SelectTrigger>
      <SelectContent>
        <SelectItem value="all">Semua operator</SelectItem>
        <SelectItem v-for="op in operators" :key="op.np" :value="op.np">
          {{ op.name }} ({{ op.np }})
        </SelectItem>
      </SelectContent>
    </Select>
  </div>
</template>
