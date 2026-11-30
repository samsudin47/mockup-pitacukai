import type { ProcessStepId } from '@/types/machine'

export type ScheduleStatus = 'dijadwalkan' | 'berjalan' | 'selesai' | 'tertunda'
export type DueStatus = 'sesuai' | 'berisiko' | 'terlambat'
export type DowntimeValidation = 'pending' | 'disetujui' | 'ditolak'

export interface ProductionSchedule {
  id: string
  hu: string
  po: string
  batch: string
  productName: string
  spec: string
  processId: ProcessStepId
  machineId: string
  machineName: string
  qtyOrder: number
  qtyProduced: number
  qtyReady: number
  qtyShipped: number
  scrap: number
  dueDate: string
  shift: string
  status: ScheduleStatus
  pushedToHmi: boolean
  outputPerHour: number
}

/** Data yang diisi saat membuat atau mengubah jadwal produksi */
export interface ScheduleFormInput {
  hu: string
  po: string
  batch: string
  productName: string
  spec: string
  processId: ProcessStepId
  machineId: string
  machineName: string
  qtyOrder: number
  dueDate: string
  shift: string
}

export type MaterialAlert = 'aman' | 'akan-habis' | 'di-bawah-minimum'
export type ChangeoverStatus = 'belum' | 'diajukan'

export interface MaterialStock {
  id: string
  processId: ProcessStepId
  machineId: string
  machineName: string
  material: string
  /** Stok fisik di mesin */
  stock: number
  /** Stok tercatat di SAP */
  sapStock: number
  minimum: number
  unit: string
  /** Pemakaian bahan per lembar yang diproduksi */
  usagePerSheet: number
  changeoverStatus: ChangeoverStatus
  changeoverQty: number
}

export interface MaterialDemandSource {
  hu: string
  po: string
  remainingSheets: number
}

export interface MaterialPlan {
  material: MaterialStock
  sources: MaterialDemandSource[]
  remainingSheets: number
  requirement: number
  shortage: number
  alert: MaterialAlert
  suggestedQty: number
}

export interface SensorAlarm {
  id: string
  machineName: string
  message: string
  at: string
  active: boolean
}

export interface OperatorDowntimeReport {
  id: string
  reportedAt: string
  machineName: string
  operatorName: string
  shift: string
  reason: string
  durationMinutes: number
  validation: DowntimeValidation
}

export interface ProductionHistoryRow {
  id: string
  date: string
  shift: string
  hu: string
  po: string
  machineName: string
  goodSheets: number
  scrapSheets: number
  oee: number
}

export interface ProductionDashboard {
  totalOrders: number
  qtyOrder: number
  qtyReady: number
  qtyShipped: number
  onTime: number
  late: number
  outputToday: number
  scrapToday: number
  avgOee: number
  alarms: SensorAlarm[]
  liveOutput: ProductionSchedule[]
}

export interface PalletPlan {
  id: string
  hu: string
  po: string
  palletNo: string
  sheets: number
  dueDate: string
  status: 'disusun' | 'menunggu'
}
