import {
  CalendarIcon,
  DatabaseIcon,
  LayoutGridIcon,
  ListIcon,
  TaskIcon,
  UsersIcon,
} from '@/icons/layout'
import type { NavItem } from './types'

export const dashboardNavItems: NavItem[] = [
  {
    icon: LayoutGridIcon,
    name: 'Dashboard',
    subItems: [
      // Hidden for now: { name: 'Dashboard setiap mesin', path: '/dashboard/per-mesin' },
      { name: 'Dashboard Produksi', path: '/produksi' },
      { name: 'Dashboard detail', path: '/dashboard/detail' },
      { name: 'Dashboard Utama (Summarise)', path: '/' },
    ],
  },
]

export const sbuNavItems: NavItem[] = [
  {
    icon: TaskIcon,
    name: 'SBU HSS',
    subItems: [
      { name: 'Persiapan Bahan', path: '/sbu-hss/persiapan-bahan' },
      { name: 'Cetak Offset', path: '/sbu-hss/cetak-offset' },
      { name: 'Monitoring Mesin', path: '/sbu-hss/monitoring-mesin' },
      { name: 'Hitung Bahan Baku', path: '/sbu-hss/hitung-bahan-baku' },
      { name: 'Hitung Hasil Cetak', path: '/sbu-hss/hitung-hasil-cetak' },
      { name: 'Verifikasi', path: '/sbu-hss/verifikasi' },
      { name: 'Hitung HCS', path: '/sbu-hss/hitung-hcs' },
      { name: 'Pengemasan', path: '/sbu-hss/pengemasan' },
      { name: 'Pengiriman', path: '/sbu-hss/pengiriman' },
    ],
  },
  {
    icon: CalendarIcon,
    name: 'Schedule Management',
    path: '/jadwal-produksi',
  },
  {
    icon: DatabaseIcon,
    name: 'Master Data',
    subItems: [
      { name: 'Master Data Pegawai', path: '/master-data/pegawai' },
      { name: 'Shift', path: '/master-data/shift' },
      { name: 'Jadwal Kerja', path: '/master-data/jadwal-kerja' },
      { name: 'Kapasitas Mesin', path: '/master-data/kapasitas-mesin' },
      { name: 'Nama Mesin', path: '/master-data/nama-mesin' },
      { name: 'List Kerusakan', path: '/master-data/list-kerusakan' },
    ],
  },
]

export const maintenanceNavItems: NavItem[] = [
  {
    icon: ListIcon,
    name: 'List Mesin',
    path: '/list-mesin',
  },
]

export const pengaturanNavItems: NavItem[] = [
  {
    icon: UsersIcon,
    name: 'User & Role Management',
    subItems: [
      { name: 'User Management', path: '/pengaturan/user-management' },
      { name: 'Otoritas Role', path: '/pengaturan/otoritas-role' },
      { name: 'Kategori Role', path: '/pengaturan/kategori-role' },
    ],
  },
]

/** @deprecated Use section-specific exports instead */
export const navItems: NavItem[] = [
  ...dashboardNavItems,
  ...sbuNavItems,
  ...maintenanceNavItems,
  ...pengaturanNavItems,
]
