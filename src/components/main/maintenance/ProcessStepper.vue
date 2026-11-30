<script setup lang="ts">
import { computed } from 'vue'
import { PROCESS_STEPS } from '@/constants/process'
import type { ProcessStep, ProcessStepId } from '@/types/machine'
import { cn } from '@/utils/cn'
import { useVModel } from '@/utils/useVModel'

const props = defineProps<{
  modelValue: ProcessStepId
  steps?: ProcessStep[]
}>()

const emit = defineEmits<{
  (e: 'update:modelValue', value: ProcessStepId): void
}>()

const activeStep = useVModel(props, 'modelValue', emit)
const visibleSteps = computed(() => props.steps ?? PROCESS_STEPS)
</script>

<template>
  <div
    role="group"
    aria-label="Alur proses"
    class="shadow-theme-xs inline-flex w-fit max-w-full items-stretch overflow-x-auto"
  >
    <button
      v-for="(step, index) in visibleSteps"
      :key="step.id"
      type="button"
      :aria-pressed="activeStep === step.id"
      :class="
        cn(
          'inline-flex items-center justify-center gap-2 px-3 py-2.5 text-xs font-medium whitespace-nowrap ring-1 ring-inset ring-gray-300 transition first:rounded-l-lg last:rounded-r-lg sm:px-4 sm:py-3 sm:text-sm dark:ring-gray-700',
          index > 0 && '-ml-px',
          activeStep === step.id
            ? 'bg-brand-500 text-white hover:bg-brand-500'
            : 'bg-transparent text-gray-800 hover:bg-gray-50 hover:text-gray-900 dark:text-white/90 dark:hover:bg-white/5 dark:hover:text-white',
        )
      "
      @click="activeStep = step.id"
    >
      {{ step.title }}
    </button>
  </div>
</template>
