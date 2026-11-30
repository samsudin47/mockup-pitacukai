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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Table, TableBody, TableCell, TableHeader, TableRow } from '@/components/ui/table'
import { PencilIcon, PlusIcon, TrashBinIcon } from '@/icons/layout'
import {
  createRole,
  deleteRole,
  mockRoleCategories,
  mockRoles,
  updateRole,
  type AppRole,
} from '@/mock/pengaturan'

const roles = ref<AppRole[]>([...mockRoles])
const formOpen = ref(false)
const deleteOpen = ref(false)
const editingId = ref<string | null>(null)
const deletingId = ref<string | null>(null)

const categoryId = ref('')
const name = ref('')

const formTitle = computed(() => (editingId.value ? 'Edit Role' : 'Penambahan Role'))

const categoryName = (id: string) =>
  mockRoleCategories.find((item) => item.id === id)?.name ?? '-'

function resetForm() {
  editingId.value = null
  categoryId.value = ''
  name.value = ''
}

function openCreate() {
  resetForm()
  formOpen.value = true
}

function openEdit(role: AppRole) {
  editingId.value = role.id
  categoryId.value = role.categoryId
  name.value = role.name
  formOpen.value = true
}

function saveRole() {
  if (!categoryId.value || !name.value.trim()) return

  if (editingId.value) {
    updateRole(editingId.value, {
      categoryId: categoryId.value,
      name: name.value.trim(),
    })
  } else {
    createRole({
      categoryId: categoryId.value,
      name: name.value.trim(),
    })
  }

  roles.value = [...mockRoles]
  formOpen.value = false
  resetForm()
}

function askDelete(role: AppRole) {
  deletingId.value = role.id
  deleteOpen.value = true
}

function confirmDelete() {
  if (!deletingId.value) return
  deleteRole(deletingId.value)
  roles.value = [...mockRoles]
  deletingId.value = null
  deleteOpen.value = false
}
</script>

<template>
  <AdminLayout>
    <PageBreadcrumb page-title="Otoritas Role" />

    <div
      class="overflow-hidden rounded-2xl border border-gray-200 bg-white dark:border-gray-800 dark:bg-white/3"
    >
      <div class="flex flex-wrap items-center justify-between gap-3 border-b border-gray-100 px-5 py-4 dark:border-gray-800">
        <h3 class="text-lg font-semibold text-gray-800 dark:text-white/90">Otoritas Role</h3>
        <Button @click="openCreate">
          <PlusIcon class="size-4" />
          Tambah Role
        </Button>
      </div>

      <div class="max-w-full overflow-x-auto">
        <Table>
          <TableHeader class="border-b border-gray-100 bg-gray-50 dark:border-white/5 dark:bg-white/2">
            <TableRow>
              <TableCell is-header class="px-5 py-3 text-start text-xs font-medium">No</TableCell>
              <TableCell is-header class="px-4 py-3 text-start text-xs font-medium">Role</TableCell>
              <TableCell is-header class="px-4 py-3 text-start text-xs font-medium">
                Kategori Role
              </TableCell>
              <TableCell is-header class="px-4 py-3 text-start text-xs font-medium">Status</TableCell>
              <TableCell is-header class="px-5 py-3 text-end text-xs font-medium">Aksi</TableCell>
            </TableRow>
          </TableHeader>
          <TableBody class="divide-y divide-gray-100 dark:divide-white/5">
            <TableRow v-for="(role, index) in roles" :key="role.id">
              <TableCell class="px-5 py-4 text-sm">{{ index + 1 }}</TableCell>
              <TableCell class="px-4 py-4 text-sm font-medium">{{ role.name }}</TableCell>
              <TableCell class="px-4 py-4 text-sm">{{ categoryName(role.categoryId) }}</TableCell>
              <TableCell class="px-4 py-4 text-sm capitalize">
                {{ role.status === 'aktif' ? 'Aktif' : 'Non Aktif' }}
              </TableCell>
              <TableCell class="px-5 py-4">
                <div class="flex items-center justify-end gap-2">
                  <Button variant="outline" size="icon-sm" @click="openEdit(role)">
                    <PencilIcon class="size-4" />
                  </Button>
                  <Button variant="outline" size="icon-sm" @click="askDelete(role)">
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

        <div class="space-y-4">
          <Field>
            <FieldLabel>Kategori Role</FieldLabel>
            <Select v-model="categoryId">
              <SelectTrigger class="w-full">
                <SelectValue placeholder="Kategori Role" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem
                  v-for="category in mockRoleCategories"
                  :key="category.id"
                  :value="category.id"
                >
                  {{ category.name }}
                </SelectItem>
              </SelectContent>
            </Select>
          </Field>

          <Field>
            <FieldLabel>Nama Role</FieldLabel>
            <Input v-model="name" placeholder="Nama Role" />
          </Field>
        </div>

        <DialogFooter>
          <Button class="min-w-28" @click="saveRole">Save</Button>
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
