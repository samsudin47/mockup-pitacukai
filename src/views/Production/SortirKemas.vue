<script setup lang="ts">
import AdminLayout from '@/components/layout/AdminLayout.vue'
import PageBreadcrumb from '@/components/common/PageBreadcrumb.vue'
import ProcessActiveSpecs from '@/components/main/production/ProcessActiveSpecs.vue'
import ProcessSummary from '@/components/main/production/ProcessSummary.vue'
</script>

<template>
  <AdminLayout>
    <PageBreadcrumb page-title="Hitung Bahan Baku" />

    <ProcessSummary process-id="hitung-bahan-baku" />
    <ProcessActiveSpecs process-id="hitung-bahan-baku" />
  </AdminLayout>
</template>
