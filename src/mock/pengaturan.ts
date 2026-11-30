export interface RoleCategory {
  id: string
  name: string
}

export interface AppRole {
  id: string
  name: string
  categoryId: string
  status: 'aktif' | 'non-aktif'
}

export interface AppUser {
  id: string
  np: string
  name: string
  unitKerja: string
  username: string
  roleIds: string[]
}

export interface EmployeeOption {
  np: string
  name: string
  unitKerja: string
}

export const ROLE_OPTIONS = [
  'PPIC',
  'Khazanah Awal',
  'Khazanah Akhir',
  'Verifikasi',
  'Pengemasan',
  'Pengiriman',
] as const

export type RoleOption = (typeof ROLE_OPTIONS)[number]

let nextId = 100

function createId(prefix: string) {
  nextId += 1
  return `${prefix}-${nextId}`
}

export const mockEmployees: EmployeeOption[] = [
  { np: '1001', name: 'Budi Santoso', unitKerja: 'PPIC' },
  { np: '1002', name: 'Siti Aminah', unitKerja: 'Produksi' },
  { np: '1003', name: 'Andi Wijaya', unitKerja: 'Verifikasi' },
  { np: '1004', name: 'Dewi Lestari', unitKerja: 'Pengemasan' },
]

export const mockRoleCategories: RoleCategory[] = [
  { id: 'cat-1', name: 'Kategori Role 1' },
  { id: 'cat-2', name: 'Kategori Role 2' },
]

export const mockRoles: AppRole[] = [
  { id: 'role-1', name: 'Role 1', categoryId: 'cat-1', status: 'aktif' },
  { id: 'role-2', name: 'Role 2', categoryId: 'cat-2', status: 'non-aktif' },
]

export const mockUsers: AppUser[] = [
  {
    id: 'user-1',
    np: '1001',
    name: 'Budi Santoso',
    unitKerja: 'PPIC',
    username: 'budi.santoso',
    roleIds: ['PPIC'],
  },
  {
    id: 'user-2',
    np: '1002',
    name: 'Siti Aminah',
    unitKerja: 'Produksi',
    username: 'siti.aminah',
    roleIds: ['Khazanah Awal', 'Verifikasi'],
  },
]

export function createRoleCategory(name: string): RoleCategory {
  const item = { id: createId('cat'), name }
  mockRoleCategories.push(item)
  return item
}

export function updateRoleCategory(id: string, name: string) {
  const item = mockRoleCategories.find((c) => c.id === id)
  if (item) item.name = name
  return item
}

export function deleteRoleCategory(id: string) {
  const index = mockRoleCategories.findIndex((c) => c.id === id)
  if (index >= 0) mockRoleCategories.splice(index, 1)
}

export function createRole(input: {
  name: string
  categoryId: string
  status?: AppRole['status']
}): AppRole {
  const item: AppRole = {
    id: createId('role'),
    name: input.name,
    categoryId: input.categoryId,
    status: input.status ?? 'aktif',
  }
  mockRoles.push(item)
  return item
}

export function updateRole(
  id: string,
  input: Partial<Pick<AppRole, 'name' | 'categoryId' | 'status'>>,
) {
  const item = mockRoles.find((r) => r.id === id)
  if (!item) return undefined
  Object.assign(item, input)
  return item
}

export function deleteRole(id: string) {
  const index = mockRoles.findIndex((r) => r.id === id)
  if (index >= 0) mockRoles.splice(index, 1)
}

export function createUser(input: Omit<AppUser, 'id'>): AppUser {
  const item: AppUser = { id: createId('user'), ...input }
  mockUsers.push(item)
  return item
}

export function updateUser(id: string, input: Partial<Omit<AppUser, 'id'>>) {
  const item = mockUsers.find((u) => u.id === id)
  if (!item) return undefined
  Object.assign(item, input)
  return item
}

export function deleteUser(id: string) {
  const index = mockUsers.findIndex((u) => u.id === id)
  if (index >= 0) mockUsers.splice(index, 1)
}
