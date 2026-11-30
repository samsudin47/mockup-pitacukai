<script setup lang="ts">
import { onMounted, ref, watch } from 'vue'
import { RouterLink, useRouter } from 'vue-router'
import { Button, buttonVariants } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { ScrollArea } from '@/components/ui/scroll-area'
import {
  materialAlertHint,
  materialAlertLabel,
  useMaterialPlans,
} from '@/composables/useMaterialPlans'
import { BellIcon, XIcon } from '@/icons/layout'

const router = useRouter()
const isOpen = ref(false)
const unseen = ref(false)
const { warnings, load } = useMaterialPlans()

const handleOpenChange = (open: boolean) => {
  isOpen.value = open
  if (open) unseen.value = false
}

function openMaterial(machineId: string, materialId: string) {
  isOpen.value = false
  router.push({ path: `/sbu-hss/persiapan-bahan/${machineId}`, hash: `#${materialId}` })
}

watch(
  warnings,
  (list, previous) => {
    if (list.length > (previous?.length ?? 0)) unseen.value = true
  },
  { immediate: true },
)

onMounted(load)
</script>

<template>
  <DropdownMenu :open="isOpen" @update:open="handleOpenChange">
    <DropdownMenuTrigger
      :class="buttonVariants({ variant: 'outline', size: 'icon-lg', class: 'relative' })"
      aria-label="Peringatan stok bahan"
    >
      <span
        v-if="warnings.length"
        class="absolute -end-1.5 -top-1.5 z-10 flex h-4 min-w-4 items-center justify-center rounded-full bg-orange-400 px-1 text-[10px] leading-none font-semibold text-white"
      >
        <span
          v-if="unseen"
          class="absolute inline-flex h-full w-full animate-ping rounded-full bg-orange-400 opacity-75"
        />
        <span class="relative">{{ warnings.length > 9 ? '9+' : warnings.length }}</span>
      </span>
      <BellIcon class="size-auto!" />
    </DropdownMenuTrigger>

    <DropdownMenuContent
      align="end"
      :side-offset="12"
      class="w-87.5 overflow-hidden p-3 sm:w-90.25 dark:bg-[#1E2635]"
    >
      <div class="flex items-center justify-between pb-3">
        <div>
          <h5 class="text-lg font-semibold text-gray-800 dark:text-gray-200">Early warning</h5>
          <p class="text-xs text-gray-500">Stok bahan di mesin yang perlu diganti</p>
        </div>
        <Button variant="ghost" size="icon-xs" aria-label="Tutup notifikasi" @click="isOpen = false">
          <XIcon class="size-5" />
        </Button>
      </div>

      <DropdownMenuSeparator class="my-0" />

      <ScrollArea class="h-96">
        <p v-if="warnings.length === 0" class="px-3 py-8 text-center text-sm text-gray-500">
          Tidak ada peringatan stok.
        </p>
        <div v-else class="flex flex-col pe-2">
          <template v-for="item in warnings" :key="item.material.id">
            <DropdownMenuItem
              class="flex flex-col items-start gap-1 rounded-lg p-3 hover:bg-gray-100 dark:hover:bg-white/5"
              @click="openMaterial(item.material.machineId, item.material.id)"
            >
              <span class="text-sm font-medium text-gray-800 dark:text-white/90">
                {{ item.material.machineName }}
              </span>
              <span class="text-sm text-gray-500 dark:text-gray-400">
                {{ item.material.material }} · {{ materialAlertLabel(item.alert) }}
              </span>
              <span class="text-xs text-gray-500 dark:text-gray-400">
                {{ materialAlertHint(item) }}
                <template v-if="item.material.changeoverStatus === 'diajukan'"> · Pergantian diajukan</template>
              </span>
            </DropdownMenuItem>
            <DropdownMenuSeparator class="my-0.5 bg-gray-100 last-of-type:hidden dark:bg-gray-700" />
          </template>
        </div>
      </ScrollArea>

      <RouterLink
        to="/sbu-hss/persiapan-bahan"
        :class="buttonVariants({ variant: 'outline', size: 'default', class: 'mt-3 w-full' })"
        @click="isOpen = false"
      >
        Buka Persiapan Bahan
      </RouterLink>
    </DropdownMenuContent>
  </DropdownMenu>
</template>
