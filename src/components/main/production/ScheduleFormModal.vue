<script setup lang="ts">
import flatpickr from 'flatpickr'
import { computed, nextTick, onBeforeUnmount, ref, watch } from 'vue'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Field, FieldError, FieldLabel } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Textarea } from '@/components/ui/textarea'
import { CalendarIcon } from '@/icons/layout'
import { PROCESS_STEPS } from '@/constants/process'
import { fetchMachines } from '@/mock/machines'
import { createSchedule, updateSchedule } from '@/mock/production'
import type { Machine, ProcessStepId } from '@/types/machine'
import type { ProductionSchedule, ScheduleFormInput } from '@/types/production'

const SHIFTS = ['Gilir 1', 'Gilir 2', 'Gilir 3'] as const

const props = defineProps<{
  open: boolean
  schedule: ProductionSchedule | null
}>()

const emit = defineEmits<{
  'update:open': [value: boolean]
  saved: [item: ProductionSchedule]
}>()

const machines = ref<Machine[]>([])
const submitting = ref(false)
const formError = ref('')

const hu = ref('')
const po = ref('')
const batch = ref('')
const productName = ref('')
const spec = ref('')
const machineId = ref('')
const qtyOrder = ref<number | undefined>(undefined)
const dueDate = ref('')
const dueDateField = ref<HTMLElement | null>(null)
const shift = ref<(typeof SHIFTS)[number]>('Gilir 1')
let duePicker: flatpickr.Instance | null = null
const errors = ref<Record<string, string>>({})

const isEdit = computed(() => Boolean(props.schedule))
const productionMachines = computed(() =>
  [...machines.value].sort((a, b) => a.name.localeCompare(b.name)),
)

function stepTitle(processId: ProcessStepId) {
  return PROCESS_STEPS.find((step) => step.id === processId)?.title ?? processId
}

function destroyDuePicker() {
  duePicker?.destroy()
  duePicker = null
}

function mountDuePicker() {
  destroyDuePicker()
  const input = dueDateField.value?.querySelector('input')
  if (!input) return
  duePicker = flatpickr(input, {
    dateFormat: 'Y-m-d',
    altInput: true,
    altFormat: 'd/m/Y',
    altInputClass: input.className,
    monthSelectorType: 'static',
    disableMobile: true,
    defaultDate: dueDate.value || undefined,
    onChange: (_dates, dateStr) => {
      dueDate.value = dateStr
    },
  })
}

function resetForm() {
  const source = props.schedule
  hu.value = source?.hu ?? ''
  po.value = source?.po ?? ''
  batch.value = source?.batch ?? ''
  productName.value = source?.productName ?? ''
  spec.value = source?.spec ?? ''
  machineId.value = source?.machineId ?? ''
  qtyOrder.value = source?.qtyOrder ?? undefined
  dueDate.value = source?.dueDate ?? ''
  shift.value = SHIFTS.includes(source?.shift as (typeof SHIFTS)[number])
    ? (source?.shift as (typeof SHIFTS)[number])
    : 'Gilir 1'
  errors.value = {}
  formError.value = ''
}

function validate() {
  const next: Record<string, string> = {}
  if (!hu.value.trim()) next.hu = 'HU wajib diisi'
  if (!po.value.trim()) next.po = 'PO wajib diisi'
  if (!batch.value.trim()) next.batch = 'Batch wajib diisi'
  if (!productName.value.trim()) next.productName = 'Nama produk wajib diisi'
  if (!spec.value.trim()) next.spec = 'Spesifikasi wajib diisi'
  if (!machineId.value) next.machineId = 'Pilih mesin'
  if (!dueDate.value) next.dueDate = 'Jatuh tempo wajib diisi'
  if (!shift.value) next.shift = 'Pilih shift'
  if (qtyOrder.value == null || !Number.isFinite(qtyOrder.value) || qtyOrder.value < 1) {
    next.qtyOrder = 'Kuota order minimal 1'
  } else if (props.schedule && qtyOrder.value < props.schedule.qtyProduced) {
    next.qtyOrder = 'Kuota tidak boleh lebih kecil dari jumlah yang sudah diproduksi'
  }
  errors.value = next
  return Object.keys(next).length === 0
}

async function onSubmit() {
  if (!validate() || qtyOrder.value == null) return
  const machine = productionMachines.value.find((item) => item.id === machineId.value)
  if (!machine) {
    formError.value = 'Mesin tidak ditemukan'
    return
  }

  const input: ScheduleFormInput = {
    hu: hu.value,
    po: po.value,
    batch: batch.value,
    productName: productName.value,
    spec: spec.value,
    processId: machine.processId,
    machineId: machine.id,
    machineName: machine.name,
    qtyOrder: Number(qtyOrder.value),
    dueDate: dueDate.value,
    shift: shift.value,
  }

  submitting.value = true
  formError.value = ''
  try {
    const saved = props.schedule
      ? await updateSchedule(props.schedule.id, input)
      : await createSchedule(input)
    if (!saved) {
      formError.value = 'Jadwal tidak ditemukan'
      return
    }
    emit('saved', saved)
    emit('update:open', false)
  } catch (error) {
    formError.value = error instanceof Error ? error.message : 'Gagal menyimpan jadwal'
  } finally {
    submitting.value = false
  }
}

watch(
  () => props.open,
  async (isOpen) => {
    if (!isOpen) {
      destroyDuePicker()
      return
    }
    resetForm()
    if (machines.value.length === 0) {
      machines.value = await fetchMachines()
    }
    await nextTick()
    mountDuePicker()
  },
)

onBeforeUnmount(destroyDuePicker)
</script>

<template>
  <Dialog :open="open" @update:open="emit('update:open', $event)">
    <DialogContent class="max-h-[90vh] max-w-[calc(100%-2rem)] overflow-y-auto rounded-3xl p-6 sm:max-w-2xl sm:p-8">
      <DialogHeader class="gap-2 text-start">
        <DialogTitle class="text-xl font-semibold text-gray-800 dark:text-white/90">
          {{ isEdit ? 'Ubah Schedule Management' : 'Schedule Management Baru' }}
        </DialogTitle>
        <DialogDescription class="text-sm text-gray-500 dark:text-gray-400">
          Tetapkan HU, PO, Batch, dan kuota order, lalu teruskan ke HMI mesin yang dipilih.
        </DialogDescription>
      </DialogHeader>

      <form class="mt-4 space-y-4" @submit.prevent="onSubmit">
        <div class="grid gap-4 sm:grid-cols-3">
          <Field :data-invalid="Boolean(errors.hu)" class="gap-1.5">
            <FieldLabel>HU</FieldLabel>
            <Input v-model="hu" placeholder="HU-26020" />
            <FieldError v-if="errors.hu" :errors="[{ message: errors.hu }]" />
          </Field>
          <Field :data-invalid="Boolean(errors.po)" class="gap-1.5">
            <FieldLabel>PO</FieldLabel>
            <Input v-model="po" placeholder="PO-4420" />
            <FieldError v-if="errors.po" :errors="[{ message: errors.po }]" />
          </Field>
          <Field :data-invalid="Boolean(errors.batch)" class="gap-1.5">
            <FieldLabel>Batch</FieldLabel>
            <Input v-model="batch" placeholder="B-04" />
            <FieldError v-if="errors.batch" :errors="[{ message: errors.batch }]" />
          </Field>
        </div>

        <Field :data-invalid="Boolean(errors.productName)" class="gap-1.5">
          <FieldLabel>Produk</FieldLabel>
          <Input v-model="productName" placeholder="Pita Cukai HT 2026" />
          <FieldError v-if="errors.productName" :errors="[{ message: errors.productName }]" />
        </Field>

        <Field :data-invalid="Boolean(errors.spec)" class="gap-1.5">
          <FieldLabel>Spesifikasi</FieldLabel>
          <Textarea v-model="spec" rows="2" placeholder="Spesifikasi yang ditampilkan di mesin" />
          <FieldError v-if="errors.spec" :errors="[{ message: errors.spec }]" />
        </Field>

        <div class="grid gap-4 sm:grid-cols-2">
          <Field :data-invalid="Boolean(errors.machineId)" class="gap-1.5">
            <FieldLabel>Mesin</FieldLabel>
            <Select :model-value="machineId" @update:model-value="machineId = String($event)">
              <SelectTrigger class="w-full">
                <SelectValue placeholder="Pilih mesin" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem v-for="machine in productionMachines" :key="machine.id" :value="machine.id">
                  {{ machine.name }} · {{ stepTitle(machine.processId) }}
                </SelectItem>
              </SelectContent>
            </Select>
            <FieldError v-if="errors.machineId" :errors="[{ message: errors.machineId }]" />
          </Field>

          <Field :data-invalid="Boolean(errors.qtyOrder)" class="gap-1.5">
            <FieldLabel>Kuota order</FieldLabel>
            <Input v-model.number="qtyOrder" type="number" min="1" step="1" placeholder="0" />
            <FieldError v-if="errors.qtyOrder" :errors="[{ message: errors.qtyOrder }]" />
          </Field>
        </div>

        <div class="grid gap-4 sm:grid-cols-2">
          <Field :data-invalid="Boolean(errors.dueDate)" class="gap-1.5">
            <FieldLabel>Jatuh tempo</FieldLabel>
            <div ref="dueDateField" class="relative">
              <Input
                type="text"
                readonly
                placeholder="dd/mm/yyyy"
                class="cursor-pointer pe-10"
                :aria-invalid="Boolean(errors.dueDate)"
              />
              <span
                class="pointer-events-none absolute end-3.5 top-1/2 -translate-y-1/2 text-gray-500 dark:text-gray-400"
              >
                <CalendarIcon class="size-5" />
              </span>
            </div>
            <FieldError v-if="errors.dueDate" :errors="[{ message: errors.dueDate }]" />
          </Field>

          <Field :data-invalid="Boolean(errors.shift)" class="gap-1.5">
            <FieldLabel>Shift</FieldLabel>
            <Select :model-value="shift" @update:model-value="shift = String($event) as typeof shift">
              <SelectTrigger class="w-full">
                <SelectValue placeholder="Pilih shift" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem v-for="item in SHIFTS" :key="item" :value="item">{{ item }}</SelectItem>
              </SelectContent>
            </Select>
            <FieldError v-if="errors.shift" :errors="[{ message: errors.shift }]" />
          </Field>
        </div>

        <p v-if="formError" class="text-sm text-error-500">{{ formError }}</p>

        <DialogFooter class="mx-0 mb-0 gap-3 p-0 pt-2 sm:justify-end">
          <DialogClose as-child>
            <Button variant="outline" type="button" :disabled="submitting">Batal</Button>
          </DialogClose>
          <Button type="submit" :disabled="submitting">
            {{ submitting ? 'Menyimpan...' : 'Simpan' }}
          </Button>
        </DialogFooter>
      </form>
    </DialogContent>
  </Dialog>
</template>
