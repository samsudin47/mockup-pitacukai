<script setup lang="ts">
import { RouterLink } from 'vue-router'
import { SidebarHeader } from '@/components/ui/sidebar'

interface AppSidebarHeaderProps {
  showContent: boolean
}

defineProps<AppSidebarHeaderProps>()
</script>

<template>
  <SidebarHeader class="px-5 py-8">
    <RouterLink to="/" class="inline-flex items-center gap-3">
      <img
        src="/icon-peruri.png"
        alt="PitaCukai"
        width="32"
        height="32"
        class="size-8 object-contain"
      />
      <span
        v-if="showContent"
        class="font-sans text-xl font-semibold tracking-tight text-white"
      >
        PitaCukai
      </span>
    </RouterLink>
  </SidebarHeader>
</template>
