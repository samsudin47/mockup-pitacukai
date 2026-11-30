<script setup lang="ts">
import { computed } from 'vue'
import type { ApexOptions } from 'apexcharts'
import VueApexCharts from 'vue3-apexcharts'
import { useTheme } from '@/composables/useTheme'

const props = defineProps<{
  value: number
}>()

const { isDarkMode } = useTheme()

const series = computed(() => [Number(props.value.toFixed(1))])

const options = computed<ApexOptions>(() => ({
  colors: ['#465FFF'],
  chart: {
    fontFamily: 'Inter, ui-sans-serif, system-ui, sans-serif',
    type: 'radialBar',
    height: 280,
    sparkline: { enabled: true },
  },
  plotOptions: {
    radialBar: {
      startAngle: -90,
      endAngle: 90,
      hollow: { size: '70%' },
      track: {
        background: isDarkMode.value ? '#1E2640' : '#E4E7EC',
        strokeWidth: '100%',
        margin: 5,
      },
      dataLabels: {
        name: { show: false },
        value: {
          fontSize: '28px',
          fontWeight: '600',
          offsetY: -20,
          color: isDarkMode.value ? '#FFFFFF' : '#1D2939',
          formatter: (val: number) => `${val}%`,
        },
      },
    },
  },
  fill: {
    type: 'gradient',
    gradient: {
      shade: 'light',
      type: 'horizontal',
      gradientToColors: ['#9CB9FF'],
      stops: [0, 100],
    },
  },
  stroke: { lineCap: 'round' },
  labels: ['OEE'],
}))
</script>

<template>
  <VueApexCharts type="radialBar" height="280" :options="options" :series="series" />
</template>
