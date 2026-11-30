<script setup lang="ts">
import { ref } from 'vue'
import { RouterLink } from 'vue-router'
import { Button } from '@/components/ui/button'
import { useSidebar } from '@/composables/useSidebar'
import { HorizontalDotsIcon, MenuTwoIcon, XIcon } from '@/icons/layout'
import UserDropdown from '../../header/user-dropdown/UserDropdown.vue'
import { cn } from '@/utils/cn'

const isApplicationMenuOpen = ref(false)
const { openMobile, toggleSidebar } = useSidebar()

const toggleApplicationMenu = () => {
  isApplicationMenuOpen.value = !isApplicationMenuOpen.value
}
</script>

<template>
  <header
    class="sticky top-0 z-50 flex w-full shrink-0 border-gray-200 bg-white xl:border-b dark:border-gray-800 dark:bg-gray-900"
  >
    <div class="flex grow flex-col items-center justify-between xl:flex-row xl:px-6">
      <!-- Left side content -->
      <div
        class="flex w-full items-center justify-between gap-2 border-b border-gray-200 px-3 py-3 sm:gap-4 xl:justify-normal xl:border-b-0 xl:px-0 xl:py-4 dark:border-gray-800"
      >
        <Button
          variant="outline"
          size="icon"
          class="text-gray-500 lg:size-11 dark:text-gray-400"
          aria-label="Toggle Sidebar"
          @click="toggleSidebar"
        >
          <XIcon v-if="openMobile" class="size-6" />
          <MenuTwoIcon v-else class="size-auto! rtl:-scale-x-100" />
        </Button>

        <RouterLink to="/" class="inline-flex items-center gap-2 xl:hidden">
          <span
            class="inline-flex h-9 w-11 items-center justify-center rounded-lg bg-brand-700 px-1 dark:bg-brand-800"
          >
            <img
              width="40"
              height="30"
              src="/icon-peruri.png"
              alt="PitaCukai"
              class="h-7 w-auto object-contain"
            />
          </span>
          <span class="text-lg font-bold text-gray-900 dark:text-white">PitaCukai</span>
        </RouterLink>

        <Button
          variant="ghost"
          size="icon"
          aria-label="Toggle application menu"
          class="text-gray-700 xl:hidden dark:text-gray-400"
          @click="toggleApplicationMenu"
        >
          <HorizontalDotsIcon />
        </Button>
      </div>

      <!-- Right side content -->
      <div
        :class="
          cn(
            'flex w-full items-center justify-between gap-4 px-5 py-4 shadow-theme-md xl:flex xl:justify-end xl:px-0 xl:shadow-none',
            isApplicationMenuOpen ? 'flex' : 'hidden',
          )
        "
      >
        <UserDropdown />
      </div>
    </div>
  </header>
</template>
