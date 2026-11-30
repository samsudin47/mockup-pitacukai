<script setup lang="ts">
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import AdminLayout from '@/components/layout/AdminLayout.vue'
import PageBreadcrumb from '@/components/common/PageBreadcrumb.vue'
import PageInProgress from '@/components/common/PageInProgress.vue'
import { PROCESS_STEPS } from '@/constants/process'
import type { ProcessStepId } from '@/types/machine'

const route = useRoute()

const processId = computed(() => route.meta.processId as ProcessStepId)
const pageTitle = computed(
  () =>
    String(route.meta.title ?? '') ||
    PROCESS_STEPS.find((step) => step.id === processId.value)?.title ||
    'Proses',
)
</script>

<template>
  <AdminLayout>
    <PageBreadcrumb :page-title="pageTitle" />
    <PageInProgress
      :title="`${pageTitle} sedang in progress`"
      description="Halaman proses ini masih dalam tahap maintenance / pengembangan."
    />
  </AdminLayout>
</template>
