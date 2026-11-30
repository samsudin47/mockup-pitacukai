<script setup lang="ts">
import { computed, ref, watch } from 'vue'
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
import { createDowntimeReason, fetchMachines, mockOperators } from '@/mock/machines'
import type { CreateDowntimeInput, DowntimeListItem, Machine } from '@/types/machine'

const CATEGORIES = ['Mechanical', 'Electrical', 'Material', 'Preventive', 'Other'] as const

const props = defineProps<{
  open: boolean
}>()

const emit = defineEmits<{
  'update:open': [value: boolean]
  created: [item: DowntimeListItem]
}>()

const machines = ref<Machine[]>([])
const submitting = ref(false)
const formError = ref('')

const machineId = ref('')
const workOrderNumber = ref('')
const operatorNp = ref('')
const category = ref<(typeof CATEGORIES)[number]>('Mechanical')
const reason = ref('')
const status = ref<CreateDowntimeInput['status']>('open')
const durationMinutes = ref(30)
const reportedAtLocal = ref('')

const errors = ref<Record<string, string>>({})

const sortedMachines = computed(() =>
  [...machines.value].sort((a, b) => a.name.localeCompare(b.name)),
)

function toLocalInputValue(date = new Date()) {
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`
}

function nextWorkOrder() {
  return `WO-${String(Date.now()).slice(-4)}`
}

function resetForm() {
  machineId.value = ''
  workOrderNumber.value = nextWorkOrder()
  operatorNp.value = mockOperators[0]?.np ?? ''
  category.value = 'Mechanical'
  reason.value = ''
  status.value = 'open'
  durationMinutes.value = 30
  reportedAtLocal.value = toLocalInputValue()
  errors.value = {}
  formError.value = ''
}

function validate() {
  const next: Record<string, string> = {}
  if (!machineId.value) next.machineId = 'Pilih mesin'
  if (!workOrderNumber.value.trim()) next.workOrderNumber = 'Nomor WO wajib diisi'
  if (!operatorNp.value) next.operatorNp = 'Pilih operator'
  if (!category.value) next.category = 'Pilih kategori'
  if (!reason.value.trim()) next.reason = 'Reason wajib diisi'
  if (!reportedAtLocal.value) next.reportedAt = 'Waktu wajib diisi'
  if (!Number.isFinite(durationMinutes.value) || durationMinutes.value < 1) {
    next.durationMinutes = 'Durasi minimal 1 menit'
  }
  errors.value = next
  return Object.keys(next).length === 0
}

async function onSubmit() {
  if (!validate()) return
  submitting.value = true
  formError.value = ''
  try {
    const reportedAt =
      reportedAtLocal.value.length === 16
        ? `${reportedAtLocal.value}:00`
        : reportedAtLocal.value
    const created = await createDowntimeReason({
      machineId: machineId.value,
      workOrderNumber: workOrderNumber.value,
      operatorNp: operatorNp.value,
      category: category.value,
      reason: reason.value,
      status: status.value,
      durationMinutes: Number(durationMinutes.value),
      reportedAt,
    })
    emit('created', created)
    emit('update:open', false)
  } catch (error) {
    formError.value = error instanceof Error ? error.message : 'Gagal menyimpan data'
  } finally {
    submitting.value = false
  }
}

watch(
  () => props.open,
  async (isOpen) => {
    if (!isOpen) return
    resetForm()
    if (machines.value.length === 0) {
      machines.value = await fetchMachines()
    }
  },
)
</script>

<template>
  <Dialog :open="open" @update:open="emit('update:open', $event)">
    <DialogContent class="max-h-[90vh] max-w-[calc(100%-2rem)] overflow-y-auto rounded-3xl p-6 sm:max-w-xl sm:p-8">
      <DialogHeader class="gap-2 text-start">
        <DialogTitle class="text-xl font-semibold text-gray-800 dark:text-white/90">
          Input Kerusakan Manual
        </DialogTitle>
        <DialogDescription class="text-sm text-gray-500 dark:text-gray-400">
          Tambahkan data kerusakan melalui MES (belum dari MAPS)
        </DialogDescription>
      </DialogHeader>

      <form class="mt-4 space-y-4" @submit.prevent="onSubmit">
        <Field :data-invalid="Boolean(errors.machineId)" class="gap-1.5">
          <FieldLabel>Mesin</FieldLabel>
          <Select :model-value="machineId" @update:model-value="machineId = String($event)">
            <SelectTrigger class="w-full">
              <SelectValue placeholder="Pilih mesin" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem v-for="machine in sortedMachines" :key="machine.id" :value="machine.id">
                {{ machine.name }} ({{ machine.code }})
              </SelectItem>
            </SelectContent>
          </Select>
          <FieldError v-if="errors.machineId" :errors="[{ message: errors.machineId }]" />
        </Field>

        <div class="grid gap-4 sm:grid-cols-2">
          <Field :data-invalid="Boolean(errors.workOrderNumber)" class="gap-1.5">
            <FieldLabel>Nomor WO</FieldLabel>
            <Input v-model="workOrderNumber" placeholder="WO-0001" />
            <FieldError
              v-if="errors.workOrderNumber"
              :errors="[{ message: errors.workOrderNumber }]"
            />
          </Field>

          <Field :data-invalid="Boolean(errors.reportedAt)" class="gap-1.5">
            <FieldLabel>Waktu laporan</FieldLabel>
            <Input v-model="reportedAtLocal" type="datetime-local" />
            <FieldError v-if="errors.reportedAt" :errors="[{ message: errors.reportedAt }]" />
          </Field>
        </div>

        <div class="grid gap-4 sm:grid-cols-2">
          <Field :data-invalid="Boolean(errors.operatorNp)" class="gap-1.5">
            <FieldLabel>Operator</FieldLabel>
            <Select :model-value="operatorNp" @update:model-value="operatorNp = String($event)">
              <SelectTrigger class="w-full">
                <SelectValue placeholder="Pilih operator" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem v-for="op in mockOperators" :key="op.np" :value="op.np">
                  {{ op.name }} ({{ op.np }})
                </SelectItem>
              </SelectContent>
            </Select>
            <FieldError v-if="errors.operatorNp" :errors="[{ message: errors.operatorNp }]" />
          </Field>

          <Field :data-invalid="Boolean(errors.category)" class="gap-1.5">
            <FieldLabel>Kategori</FieldLabel>
            <Select :model-value="category" @update:model-value="category = String($event) as typeof category">
              <SelectTrigger class="w-full">
                <SelectValue placeholder="Pilih kategori" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem v-for="item in CATEGORIES" :key="item" :value="item">
                  {{ item }}
                </SelectItem>
              </SelectContent>
            </Select>
            <FieldError v-if="errors.category" :errors="[{ message: errors.category }]" />
          </Field>
        </div>

        <div class="grid gap-4 sm:grid-cols-2">
          <Field :data-invalid="Boolean(errors.durationMinutes)" class="gap-1.5">
            <FieldLabel>Durasi (menit)</FieldLabel>
            <Input v-model.number="durationMinutes" type="number" min="1" step="1" />
            <FieldError
              v-if="errors.durationMinutes"
              :errors="[{ message: errors.durationMinutes }]"
            />
          </Field>

          <Field class="gap-1.5">
            <FieldLabel>Status</FieldLabel>
            <Select :model-value="status" @update:model-value="status = String($event) as typeof status">
              <SelectTrigger class="w-full">
                <SelectValue placeholder="Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="open">Open</SelectItem>
                <SelectItem value="in-progress">In Progress</SelectItem>
                <SelectItem value="resolved">Resolved</SelectItem>
              </SelectContent>
            </Select>
          </Field>
        </div>

        <Field :data-invalid="Boolean(errors.reason)" class="gap-1.5">
          <FieldLabel>Reason</FieldLabel>
          <Textarea
            v-model="reason"
            rows="3"
            placeholder="Deskripsikan kerusakan..."
          />
          <FieldError v-if="errors.reason" :errors="[{ message: errors.reason }]" />
        </Field>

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
