<script setup lang="ts">
import { computed, ref } from 'vue'
import AdminLayout from '@/components/layout/AdminLayout.vue'
import PageBreadcrumb from '@/components/common/PageBreadcrumb.vue'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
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
  createUser,
  deleteUser,
  mockEmployees,
  mockUsers,
  ROLE_OPTIONS,
  updateUser,
  type AppUser,
} from '@/mock/pengaturan'

const users = ref<AppUser[]>([...mockUsers])
const formOpen = ref(false)
const deleteOpen = ref(false)
const editingId = ref<string | null>(null)
const deletingId = ref<string | null>(null)

const np = ref('')
const name = ref('')
const unitKerja = ref('')
const username = ref('')
const password = ref('')
const selectedRoles = ref<string[]>([])

const formTitle = computed(() => (editingId.value ? 'Edit User' : 'Penambahan User'))

function resetForm() {
  editingId.value = null
  np.value = ''
  name.value = ''
  unitKerja.value = ''
  username.value = ''
  password.value = ''
  selectedRoles.value = []
}

function openCreate() {
  resetForm()
  formOpen.value = true
}

function openEdit(user: AppUser) {
  editingId.value = user.id
  np.value = user.np
  name.value = user.name
  unitKerja.value = user.unitKerja
  username.value = user.username
  password.value = ''
  selectedRoles.value = [...user.roleIds]
  formOpen.value = true
}

function onSelectNp(value: unknown) {
  const selected = String(value ?? '')
  np.value = selected
  const employee = mockEmployees.find((item) => item.np === selected)
  name.value = employee?.name ?? ''
  unitKerja.value = employee?.unitKerja ?? ''
}

function toggleRole(role: string, checked: boolean) {
  if (checked) {
    if (!selectedRoles.value.includes(role)) selectedRoles.value.push(role)
    return
  }
  selectedRoles.value = selectedRoles.value.filter((item) => item !== role)
}

function saveUser() {
  if (!np.value || !username.value) return

  if (editingId.value) {
    updateUser(editingId.value, {
      np: np.value,
      name: name.value,
      unitKerja: unitKerja.value,
      username: username.value,
      roleIds: [...selectedRoles.value],
    })
  } else {
    createUser({
      np: np.value,
      name: name.value,
      unitKerja: unitKerja.value,
      username: username.value,
      roleIds: [...selectedRoles.value],
    })
  }

  users.value = [...mockUsers]
  formOpen.value = false
  resetForm()
}

function askDelete(user: AppUser) {
  deletingId.value = user.id
  deleteOpen.value = true
}

function confirmDelete() {
  if (!deletingId.value) return
  deleteUser(deletingId.value)
  users.value = [...mockUsers]
  deletingId.value = null
  deleteOpen.value = false
}
</script>

<template>
  <AdminLayout>
    <PageBreadcrumb page-title="User Management" />

    <div
      class="overflow-hidden rounded-2xl border border-gray-200 bg-white dark:border-gray-800 dark:bg-white/3"
    >
      <div class="flex flex-wrap items-center justify-between gap-3 border-b border-gray-100 px-5 py-4 dark:border-gray-800">
        <h3 class="text-lg font-semibold text-gray-800 dark:text-white/90">User Management</h3>
        <Button @click="openCreate">
          <PlusIcon class="size-4" />
          Tambah User
        </Button>
      </div>

      <div class="max-w-full overflow-x-auto">
        <Table>
          <TableHeader class="border-b border-gray-100 bg-gray-50 dark:border-white/5 dark:bg-white/2">
            <TableRow>
              <TableCell is-header class="px-5 py-3 text-start text-xs font-medium">No</TableCell>
              <TableCell is-header class="px-4 py-3 text-start text-xs font-medium">NP</TableCell>
              <TableCell is-header class="px-4 py-3 text-start text-xs font-medium">Nama</TableCell>
              <TableCell is-header class="px-4 py-3 text-start text-xs font-medium">
                Unit Kerja
              </TableCell>
              <TableCell is-header class="px-5 py-3 text-end text-xs font-medium">Aksi</TableCell>
            </TableRow>
          </TableHeader>
          <TableBody class="divide-y divide-gray-100 dark:divide-white/5">
            <TableRow v-for="(user, index) in users" :key="user.id">
              <TableCell class="px-5 py-4 text-sm">{{ index + 1 }}</TableCell>
              <TableCell class="px-4 py-4 text-sm">{{ user.np }}</TableCell>
              <TableCell class="px-4 py-4 text-sm font-medium">{{ user.name }}</TableCell>
              <TableCell class="px-4 py-4 text-sm">{{ user.unitKerja }}</TableCell>
              <TableCell class="px-5 py-4">
                <div class="flex items-center justify-end gap-2">
                  <Button variant="outline" size="icon-sm" @click="openEdit(user)">
                    <PencilIcon class="size-4" />
                  </Button>
                  <Button variant="outline" size="icon-sm" @click="askDelete(user)">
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
      <DialogContent class="sm:max-w-xl">
        <DialogHeader>
          <DialogTitle>{{ formTitle }}</DialogTitle>
        </DialogHeader>

        <div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Field>
            <FieldLabel>NP Karyawan</FieldLabel>
            <Select :model-value="np" @update:model-value="onSelectNp">
              <SelectTrigger class="w-full">
                <SelectValue placeholder="Pilih NP Karyawan" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem v-for="employee in mockEmployees" :key="employee.np" :value="employee.np">
                  {{ employee.np }} — {{ employee.name }}
                </SelectItem>
              </SelectContent>
            </Select>
          </Field>

          <Field>
            <FieldLabel>Nama Karyawan</FieldLabel>
            <Input :model-value="name" readonly class="bg-gray-50" />
          </Field>

          <Field>
            <FieldLabel>Username</FieldLabel>
            <Input v-model="username" placeholder="Username" />
          </Field>

          <Field>
            <FieldLabel>Password</FieldLabel>
            <Input v-model="password" type="password" placeholder="Password" />
          </Field>
        </div>

        <div class="space-y-3">
          <p class="text-sm font-medium">Role</p>
          <div class="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <label
              v-for="role in ROLE_OPTIONS"
              :key="role"
              class="flex items-center gap-2 text-sm"
            >
              <Checkbox
                :checked="selectedRoles.includes(role)"
                @change="toggleRole(role, $event)"
              />
              <span>{{ role }}</span>
            </label>
          </div>
        </div>

        <DialogFooter>
          <Button class="min-w-28" @click="saveUser">Save</Button>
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
