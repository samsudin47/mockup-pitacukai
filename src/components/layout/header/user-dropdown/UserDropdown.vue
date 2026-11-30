<script setup lang="ts">
import { ref } from 'vue'
import { CircleUserRound } from '@lucide/vue'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { ChevronDownIcon, LogOutIcon } from '@/icons/layout'
import { cn } from '@/utils/cn'

const isOpen = ref(false)
</script>

<template>
  <DropdownMenu :open="isOpen" @update:open="isOpen = $event">
    <DropdownMenuTrigger class="dropdown-toggle flex items-center text-gray-700 dark:text-gray-400">
      <span
        class="me-3 flex h-11 w-11 items-center justify-center overflow-hidden rounded-full bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-300"
      >
        <CircleUserRound class="size-7" aria-hidden="true" />
      </span>

      <span class="me-1 block text-sm font-medium">Superadmin</span>

      <ChevronDownIcon
        :class="
          cn(
            'size-5 text-gray-500 duration-200 dark:text-gray-400',
            isOpen ? 'rotate-180' : 'rotate-0',
          )
        "
      />
    </DropdownMenuTrigger>

    <DropdownMenuContent align="end" :side-offset="12" class="w-65 p-3">
      <div class="px-3 py-2">
        <span class="block text-sm font-medium text-gray-700 dark:text-gray-400"> Superadmin </span>
        <span class="mt-0.5 block text-xs text-gray-500 dark:text-gray-400">
          superadmin@pimjo.com
        </span>
      </div>

      <DropdownMenuSeparator />

      <DropdownMenuItem variant="destructive" to="/signin">
        <LogOutIcon />
        Sign out
      </DropdownMenuItem>
    </DropdownMenuContent>
  </DropdownMenu>
</template>
