<script setup lang="ts">
import { computed } from 'vue'
import type { ApexOptions } from 'apexcharts'
import VueApexCharts from 'vue3-apexcharts'
import { useTheme } from '@/composables/useTheme'
import { sheetsPerHour } from '@/lib/machine'
import type { MachinePerformancePoint } from '@/types/machine'

const props = defineProps<{
  points: MachinePerformancePoint[]
}>()

const { isDarkMode } = useTheme()

const labelColor = computed(() => (isDarkMode.value ? '#98A2B3' : '#667085'))

const series = computed(() => [
  { name: 'OEE', data: props.points.map((point) => point.oee) },
  { name: 'Availability', data: props.points.map((point) => point.availability) },
  { name: 'Performance', data: props.points.map((point) => point.performance) },
  { name: 'Quality', data: props.points.map((point) => point.quality) },
  {
    name: 'Produksi (lbr/jam)',
    data: props.points.map((point) => sheetsPerHour(point.sheets, point.runningHours)),
  },
])

const options = computed<ApexOptions>(() => ({
  legend: { show: true, position: 'top', horizontalAlign: 'right' },
  colors: ['#465FFF', '#12B76A', '#F79009', '#EE46BC', '#9B8AFB'],
  chart: {
    fontFamily: 'Inter, ui-sans-serif, system-ui, sans-serif',
    height: 320,
    type: 'area',
    toolbar: { show: false },
  },
  stroke: { curve: 'smooth', width: [2, 2, 2, 2, 2] },
  fill: {
    type: 'gradient',
    gradient: { opacityFrom: 0.35, opacityTo: 0 },
  },
  markers: { size: 0, hover: { size: 5 } },
  grid: {
    borderColor: isDarkMode.value ? '#1E2640' : '#F3F4F6',
    strokeDashArray: 0,
  },
  dataLabels: { enabled: false },
  xaxis: {
    categories: props.points.map((point) => point.date.slice(5)),
    axisBorder: { show: false },
    axisTicks: { show: false },
    labels: { style: { colors: labelColor.value } },
  },
  yaxis: [
    {
      seriesName: 'OEE',
      min: 0,
      max: 100,
      labels: {
        style: { colors: labelColor.value },
        formatter: (val: number) => `${val}%`,
      },
    },
    { seriesName: 'OEE', show: false },
    { seriesName: 'OEE', show: false },
    { seriesName: 'OEE', show: false },
    {
      seriesName: 'Produksi (lbr/jam)',
      opposite: true,
      min: 0,
      labels: {
        style: { colors: labelColor.value },
        formatter: (val: number) => `${Math.round(val).toLocaleString('id-ID')}`,
      },
    },
  ],
  tooltip: {
    theme: isDarkMode.value ? 'dark' : 'light',
    y: [
      { formatter: (val: number) => `${val.toFixed(1)}%` },
      { formatter: (val: number) => `${val.toFixed(1)}%` },
      { formatter: (val: number) => `${val.toFixed(1)}%` },
      { formatter: (val: number) => `${val.toFixed(1)}%` },
      {
        formatter: (val: number) => `${Math.round(val).toLocaleString('id-ID')} lbr/jam`,
      },
    ],
  },
}))
</script>

<template>
  <VueApexCharts type="area" height="320" :options="options" :series="series" />
</template>
