export type MachineStatus = 'running' | 'idle' | 'offline' | 'breakdown'

export type ProcessStepId =
  | 'persiapan-bahan'
  | 'cetak-offset'
  | 'monitoring-mesin'
  | 'hitung-bahan-baku'
  | 'hitung-hasil-cetak'
  | 'verifikasi'
  | 'hitung-hcs'
  | 'kemas'
  | 'kirim'

export interface ProcessStep {
  id: ProcessStepId
  title: string
  order: number
}

/** Input mentah untuk menghitung OEE (mock FE / sensor) */
export interface OeeInputs {
  /** Planned Production Time (jam) */
  plannedHours: number
  /** Run Time / waktu operasi aktual (jam) */
  runningHours: number
  /** Total lembar diproses */
  totalSheets: number
  /** Lembar bagus (good count) */
  goodSheets: number
  /** Waktu siklus ideal per lembar (detik) */
  idealCycleTimeSec: number
}

/** Hasil rumus OEE standar */
export interface OeeMetrics {
  availability: number
  performance: number
  quality: number
  oee: number
}

export interface Machine {
  id: string
  name: string
  code: string
  processId: ProcessStepId
  status: MachineStatus
  building: string
  operatorNp: string | null
  operatorName: string | null
  runningHoursToday: number
  runningHoursWeek: number
  runningHoursMonth: number
  sheetsToday: number
  /** Input OEE hari ini (mock) */
  oeeInputs: OeeInputs
  /** Hasil hitung OEE = A × P × Q */
  availability: number
  performance: number
  quality: number
  oee: number
}

export interface DowntimeReason {
  id: string
  machineId: string
  reportedAt: string
  workOrderNumber: string
  operatorNp: string
  operatorName: string
  category: string
  reason: string
  status: 'open' | 'in-progress' | 'resolved'
  durationMinutes: number
}

/** Item list kerusakan (master) — downtime + identitas mesin */
export interface DowntimeListItem extends DowntimeReason {
  machineName: string
  machineCode: string
}

/** Payload input kerusakan manual via MES */
export interface CreateDowntimeInput {
  machineId: string
  workOrderNumber: string
  operatorNp: string
  category: string
  reason: string
  status: DowntimeReason['status']
  durationMinutes: number
  reportedAt: string
}

export interface MasterOperator {
  np: string
  name: string
  shift: string
}

export interface RunningHoursLog {
  id: string
  machineId: string
  date: string
  operatorNp: string
  operatorName: string
  shift: string
  runningHours: number
  sheets: number
}

export interface MachinePerformancePoint extends OeeMetrics {
  date: string
  sheets: number
  runningHours: number
  goodSheets: number
}

export interface MachineDetail extends Machine {
  performanceTrend: MachinePerformancePoint[]
  downtimeHistory: DowntimeReason[]
  runningHoursLogs: RunningHoursLog[]
}

export interface ProcessSummary {
  processId: ProcessStepId
  title: string
  running: number
  idle: number
  offline: number
  breakdown: number
  availability: number
  performance: number
  quality: number
  oee: number
  sheets: number
}

export interface MaintenanceSummary {
  totalMachines: number
  running: number
  idle: number
  offline: number
  breakdown: number
  avgOee: number
  avgAvailability: number
  openWorkRequests: number
  processes: ProcessSummary[]
}
