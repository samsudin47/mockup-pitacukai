<script setup lang="ts">
import AdminLayout from '@/components/layout/AdminLayout.vue'
import PageBreadcrumb from '@/components/common/PageBreadcrumb.vue'
import ProcessActiveSpecs from '@/components/main/production/ProcessActiveSpecs.vue'
import ProcessSummary from '@/components/main/production/ProcessSummary.vue'
</script>

<template>
  <AdminLayout>
    <PageBreadcrumb page-title="Cetak Offset" />

    <ProcessSummary process-id="cetak-offset" />
    <ProcessActiveSpecs process-id="cetak-offset" />
  </AdminLayout>
</template>
