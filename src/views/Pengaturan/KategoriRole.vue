<script setup lang="ts">
import { computed, ref } from 'vue'
import AdminLayout from '@/components/layout/AdminLayout.vue'
import PageBreadcrumb from '@/components/common/PageBreadcrumb.vue'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Field, FieldLabel } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { Table, TableBody, TableCell, TableHeader, TableRow } from '@/components/ui/table'
import { PencilIcon, PlusIcon, TrashBinIcon } from '@/icons/layout'
import {
  createRoleCategory,
  deleteRoleCategory,
  mockRoleCategories,
  updateRoleCategory,
  type RoleCategory,
} from '@/mock/pengaturan'

const categories = ref<RoleCategory[]>([...mockRoleCategories])
const formOpen = ref(false)
const deleteOpen = ref(false)
const editingId = ref<string | null>(null)
const deletingId = ref<string | null>(null)
const name = ref('')

const formTitle = computed(() => (editingId.value ? 'Edit Kategori Role' : 'Kategori Role'))

function resetForm() {
  editingId.value = null
  name.value = ''
}

function openCreate() {
  resetForm()
  formOpen.value = true
}

function openEdit(category: RoleCategory) {
  editingId.value = category.id
  name.value = category.name
  formOpen.value = true
}

function saveCategory() {
  if (!name.value.trim()) return

  if (editingId.value) {
    updateRoleCategory(editingId.value, name.value.trim())
  } else {
    createRoleCategory(name.value.trim())
  }

  categories.value = [...mockRoleCategories]
  formOpen.value = false
  resetForm()
}

function askDelete(category: RoleCategory) {
  deletingId.value = category.id
  deleteOpen.value = true
}

function confirmDelete() {
  if (!deletingId.value) return
  deleteRoleCategory(deletingId.value)
  categories.value = [...mockRoleCategories]
  deletingId.value = null
  deleteOpen.value = false
}
</script>

<template>
  <AdminLayout>
    <PageBreadcrumb page-title="Kategori Role" />

    <div
      class="overflow-hidden rounded-2xl border border-gray-200 bg-white dark:border-gray-800 dark:bg-white/3"
    >
      <div class="flex flex-wrap items-center justify-between gap-3 border-b border-gray-100 px-5 py-4 dark:border-gray-800">
        <h3 class="text-lg font-semibold text-gray-800 dark:text-white/90">Kategori Role</h3>
        <Button @click="openCreate">
          <PlusIcon class="size-4" />
          Tambah Kategori
        </Button>
      </div>

      <div class="max-w-full overflow-x-auto">
        <Table>
          <TableHeader class="border-b border-gray-100 bg-gray-50 dark:border-white/5 dark:bg-white/2">
            <TableRow>
              <TableCell is-header class="px-5 py-3 text-start text-xs font-medium">No</TableCell>
              <TableCell is-header class="px-4 py-3 text-start text-xs font-medium">
                Nama Kategori Role
              </TableCell>
              <TableCell is-header class="px-5 py-3 text-end text-xs font-medium">Aksi</TableCell>
            </TableRow>
          </TableHeader>
          <TableBody class="divide-y divide-gray-100 dark:divide-white/5">
            <TableRow v-for="(category, index) in categories" :key="category.id">
              <TableCell class="px-5 py-4 text-sm">{{ index + 1 }}</TableCell>
              <TableCell class="px-4 py-4 text-sm font-medium">{{ category.name }}</TableCell>
              <TableCell class="px-5 py-4">
                <div class="flex items-center justify-end gap-2">
                  <Button variant="outline" size="icon-sm" @click="openEdit(category)">
                    <PencilIcon class="size-4" />
                  </Button>
                  <Button variant="outline" size="icon-sm" @click="askDelete(category)">
                    <TrashBinIcon class="size-4" />
                  </Button>
                </div>
              </TableCell>
            </TableRow>
          </TableBody>
        </Table>
      </div>
    </div>

    <Dialog :open="formOpen" @update:open="formOpen = $event">
      <DialogContent class="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{{ formTitle }}</DialogTitle>
        </DialogHeader>

        <Field>
          <FieldLabel>Kategori Role</FieldLabel>
          <Input v-model="name" placeholder="Nama Role" />
        </Field>

        <DialogFooter>
          <Button class="min-w-28" @click="saveCategory">Save</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>

    <Dialog :open="deleteOpen" @update:open="deleteOpen = $event">
      <DialogContent class="sm:max-w-md">
        <DialogHeader>
          <DialogTitle class="text-center text-base font-medium">
            Apakah yakin pengguna ini akan dihapus dari aplikasi?
          </DialogTitle>
        </DialogHeader>
        <DialogFooter class="justify-center gap-3 sm:justify-center">
          <Button variant="outline" class="min-w-24" @click="deleteOpen = false">Tidak</Button>
          <Button class="min-w-24" @click="confirmDelete">Ya</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  </AdminLayout>
</template>
