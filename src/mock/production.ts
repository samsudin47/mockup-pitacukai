import type { MachinePerformancePoint } from '@/types/machine'
import type {
  MaterialPlan,
  MaterialStock,
  OperatorDowntimeReport,
  ProductionDashboard,
  ProductionHistoryRow,
  ProductionSchedule,
  PalletPlan,
  ScheduleFormInput,
  SensorAlarm,
} from '@/types/production'

const delay = (ms = 180) => new Promise((resolve) => setTimeout(resolve, ms))

export const PRODUCTION_TODAY = '2026-11-05'

/** Identitas produk pita cukai. Data contoh, belum master SAP. */
const pitaCukaiHt2026 = {
  productName: 'Pita Cukai HT 2026',
  spec: 'Seri HT · tahun anggaran 2026 · kertas keamanan 90 gsm · lembar',
}
const pitaCukaiMmea2026 = {
  productName: 'Pita Cukai MMEA 2026',
  spec: 'Seri MMEA · tahun anggaran 2026 · kertas keamanan 90 gsm · lembar',
}
const pitaCukaiEa2026 = {
  productName: 'Pita Cukai EA 2026',
  spec: 'Seri EA · tahun anggaran 2026 · kertas keamanan 90 gsm · lembar',
}
const pitaCukaiHt2025 = {
  productName: 'Pita Cukai HT 2025',
  spec: 'Seri HT · tahun anggaran 2025 · kertas keamanan 90 gsm · lembar',
}

const schedules: ProductionSchedule[] = [
  {
    id: 'SCH-01',
    hu: 'HU-26011',
    po: 'PO-4410',
    batch: 'B-01',
    ...pitaCukaiHt2026,
    processId: 'cetak-offset',
    machineId: 'TGP-6002',
    machineName: 'Cetak Offset Unit 1',
    qtyOrder: 18600,
    qtyProduced: 12400,
    qtyReady: 0,
    qtyShipped: 0,
    scrap: 180,
    dueDate: '2026-11-08',
    shift: 'Gilir 1',
    status: 'berjalan',
    pushedToHmi: true,
    outputPerHour: 1908,
  },
  {
    id: 'SCH-02',
    hu: 'HU-26012',
    po: 'PO-4411',
    batch: 'B-02',
    ...pitaCukaiHt2026,
    processId: 'persiapan-bahan',
    machineId: 'TGN-1002',
    machineName: 'Offset Sheet Feeder A',
    qtyOrder: 15000,
    qtyProduced: 6200,
    qtyReady: 0,
    qtyShipped: 0,
    scrap: 40,
    dueDate: '2026-11-09',
    shift: 'Gilir 1',
    status: 'berjalan',
    pushedToHmi: true,
    outputPerHour: 1540,
  },
  {
    id: 'SCH-03',
    hu: 'HU-26015',
    po: 'PO-4414',
    batch: 'B-03',
    ...pitaCukaiMmea2026,
    processId: 'hitung-bahan-baku',
    machineId: 'TGN-1007',
    machineName: 'Hitung Potong Auto',
    qtyOrder: 9800,
    qtyProduced: 4100,
    qtyReady: 0,
    qtyShipped: 0,
    scrap: 90,
    dueDate: '2026-11-07',
    shift: 'Gilir 2',
    status: 'berjalan',
    pushedToHmi: false,
    outputPerHour: 1680,
  },
  {
    id: 'SCH-04',
    hu: 'HU-26018',
    po: 'PO-4418',
    batch: 'B-01',
    ...pitaCukaiHt2026,
    processId: 'verifikasi',
    machineId: 'TGN-1029',
    machineName: 'Verifier Vision 1',
    qtyOrder: 12000,
    qtyProduced: 4800,
    qtyReady: 0,
    qtyShipped: 0,
    scrap: 36,
    dueDate: '2026-11-10',
    shift: 'Gilir 1',
    status: 'berjalan',
    pushedToHmi: true,
    outputPerHour: 1600,
  },
  {
    id: 'SCH-05',
    hu: 'HU-26008',
    po: 'PO-4402',
    batch: 'B-04',
    ...pitaCukaiHt2026,
    processId: 'kemas',
    machineId: 'TGP-6008',
    machineName: 'Koster Pack Line',
    qtyOrder: 11200,
    qtyProduced: 11200,
    qtyReady: 6400,
    qtyShipped: 2800,
    scrap: 120,
    dueDate: '2026-11-06',
    shift: 'Gilir 2',
    status: 'berjalan',
    pushedToHmi: true,
    outputPerHour: 1420,
  },
  {
    id: 'SCH-06',
    hu: 'HU-26004',
    po: 'PO-4390',
    batch: 'B-02',
    ...pitaCukaiEa2026,
    processId: 'kirim',
    machineId: 'TGN-1055',
    machineName: 'Dispatch Gate 2',
    qtyOrder: 9000,
    qtyProduced: 9000,
    qtyReady: 2200,
    qtyShipped: 4800,
    scrap: 60,
    dueDate: '2026-11-04',
    shift: 'Gilir 1',
    status: 'berjalan',
    pushedToHmi: true,
    outputPerHour: 980,
  },
  {
    id: 'SCH-07',
    hu: 'HU-26002',
    po: 'PO-4388',
    batch: 'B-01',
    ...pitaCukaiHt2026,
    processId: 'kirim',
    machineId: 'TGN-1056',
    machineName: 'Loading Dock 3',
    qtyOrder: 8000,
    qtyProduced: 8000,
    qtyReady: 0,
    qtyShipped: 8000,
    scrap: 30,
    dueDate: '2026-11-03',
    shift: 'Gilir 2',
    status: 'selesai',
    pushedToHmi: true,
    outputPerHour: 0,
  },
  {
    id: 'SCH-08',
    hu: 'HU-25990',
    po: 'PO-4375',
    batch: 'B-06',
    ...pitaCukaiHt2025,
    processId: 'cetak-offset',
    machineId: 'TGP-6004',
    machineName: 'Cetak Offset Unit 3',
    qtyOrder: 7000,
    qtyProduced: 2100,
    qtyReady: 0,
    qtyShipped: 0,
    scrap: 260,
    dueDate: '2026-11-01',
    shift: 'Gilir 1',
    status: 'tertunda',
    pushedToHmi: true,
    outputPerHour: 640,
  },
]

const materials: MaterialStock[] = [
  {
    id: 'MAT-01',
    processId: 'persiapan-bahan',
    machineId: 'TGN-1002',
    machineName: 'Offset Sheet Feeder A',
    material: 'Kertas keamanan 90 gsm',
    stock: 18400,
    sapStock: 22000,
    minimum: 6000,
    unit: 'lbr',
    usagePerSheet: 1,
    changeoverStatus: 'belum',
    changeoverQty: 0,
  },
  {
    id: 'MAT-02',
    processId: 'persiapan-bahan',
    machineId: 'TGN-1003',
    machineName: 'Material Prep Line B',
    material: 'Gulungan kertas 840 mm',
    stock: 800,
    sapStock: 4200,
    minimum: 1500,
    unit: 'm',
    usagePerSheet: 0.05,
    changeoverStatus: 'belum',
    changeoverQty: 0,
  },
  {
    id: 'MAT-03',
    processId: 'persiapan-bahan',
    machineId: 'TGN-1004',
    machineName: 'Sheet Unwinder C',
    material: 'Core gulungan',
    stock: 2000,
    sapStock: 3600,
    minimum: 1500,
    unit: 'pcs',
    usagePerSheet: 0.02,
    changeoverStatus: 'belum',
    changeoverQty: 0,
  },
  {
    id: 'MAT-04',
    processId: 'persiapan-bahan',
    machineId: 'TGN-1005',
    machineName: 'Prep Conveyor D',
    material: 'Perekat tepi',
    stock: 12000,
    sapStock: 14000,
    minimum: 4000,
    unit: 'ml',
    usagePerSheet: 0.1,
    changeoverStatus: 'belum',
    changeoverQty: 0,
  },
  {
    id: 'MAT-05',
    processId: 'persiapan-bahan',
    machineId: 'TGN-1006',
    machineName: 'Feeder Buffer E',
    material: 'Kertas keamanan 90 gsm',
    stock: 300,
    sapStock: 2600,
    minimum: 800,
    unit: 'lbr',
    usagePerSheet: 1,
    changeoverStatus: 'belum',
    changeoverQty: 0,
  },
  {
    id: 'MAT-06',
    processId: 'persiapan-bahan',
    machineId: 'TGN-1010',
    machineName: 'Material Prep Line F',
    material: 'Kertas interleaf',
    stock: 9000,
    sapStock: 11000,
    minimum: 3000,
    unit: 'lbr',
    usagePerSheet: 0.2,
    changeoverStatus: 'belum',
    changeoverQty: 0,
  },
  {
    id: 'MAT-07',
    processId: 'persiapan-bahan',
    machineId: 'TGN-1011',
    machineName: 'Sheet Jogger G',
    material: 'Kertas pengaman',
    stock: 1400,
    sapStock: 3200,
    minimum: 1000,
    unit: 'lbr',
    usagePerSheet: 0.1,
    changeoverStatus: 'belum',
    changeoverQty: 0,
  },
  {
    id: 'MAT-08',
    processId: 'persiapan-bahan',
    machineId: 'TGN-1012',
    machineName: 'Prep Stacker H',
    material: 'Lembar antar pallet',
    stock: 500,
    sapStock: 2400,
    minimum: 2000,
    unit: 'lbr',
    usagePerSheet: 0.05,
    changeoverStatus: 'belum',
    changeoverQty: 0,
  },
]

const pallets: PalletPlan[] = [
  { id: 'PLT-01', hu: 'HU-26008', po: 'PO-4402', palletNo: 'PLT-26008-01', sheets: 2000, dueDate: '2026-11-06', status: 'disusun' },
  { id: 'PLT-02', hu: 'HU-26008', po: 'PO-4402', palletNo: 'PLT-26008-02', sheets: 2000, dueDate: '2026-11-06', status: 'disusun' },
  { id: 'PLT-03', hu: 'HU-26008', po: 'PO-4402', palletNo: 'PLT-26008-03', sheets: 2400, dueDate: '2026-11-06', status: 'menunggu' },
  { id: 'PLT-04', hu: 'HU-26004', po: 'PO-4390', palletNo: 'PLT-26004-01', sheets: 2200, dueDate: '2026-11-04', status: 'disusun' },
  { id: 'PLT-05', hu: 'HU-26002', po: 'PO-4388', palletNo: 'PLT-26002-01', sheets: 4000, dueDate: '2026-11-03', status: 'disusun' },
  { id: 'PLT-06', hu: 'HU-26002', po: 'PO-4388', palletNo: 'PLT-26002-02', sheets: 4000, dueDate: '2026-11-03', status: 'disusun' },
]

const alarms: SensorAlarm[] = [
  {
    id: 'ALM-01',
    machineName: 'Hitung Potong Auto',
    message: 'Sensor counter tidak membaca hitungan selama 4 menit',
    at: '2026-11-05T09:42:00',
    active: true,
  },
  {
    id: 'ALM-02',
    machineName: 'Cetak Offset Unit 3',
    message: 'Sensor registration tidak mengirim counter',
    at: '2026-11-05T08:15:00',
    active: true,
  },
]

const downtimeReports: OperatorDowntimeReport[] = [
  {
    id: 'OD-01',
    reportedAt: '2026-11-05T08:20:00',
    machineName: 'Cetak Offset Unit 2',
    operatorName: 'Andi Wijaya',
    shift: 'Gilir 1',
    reason: 'Roller macet, material tersangkut di unit feed',
    durationMinutes: 35,
    validation: 'pending',
  },
  {
    id: 'OD-02',
    reportedAt: '2026-11-05T10:05:00',
    machineName: 'Material Prep Line B',
    operatorName: 'Budi Santoso',
    shift: 'Gilir 1',
    reason: 'Menunggu bahan baku, antrian kosong',
    durationMinutes: 18,
    validation: 'pending',
  },
  {
    id: 'OD-03',
    reportedAt: '2026-11-04T15:40:00',
    machineName: 'Verifier Vision 5',
    operatorName: 'Dewi Lestari',
    shift: 'Gilir 2',
    reason: 'Kamera vision gagal kalibrasi',
    durationMinutes: 52,
    validation: 'pending',
  },
  {
    id: 'OD-04',
    reportedAt: '2026-11-03T11:10:00',
    machineName: 'Koster Pack Line',
    operatorName: 'Hendra Gunawan',
    shift: 'Gilir 1',
    reason: 'Ganti roll label HU',
    durationMinutes: 12,
    validation: 'disetujui',
  },
  {
    id: 'OD-05',
    reportedAt: '2026-11-02T16:25:00',
    machineName: 'Dispatch Gate 2',
    operatorName: 'Rina Kusuma',
    shift: 'Gilir 2',
    reason: 'Menunggu truk, dicatat sebagai downtime mesin',
    durationMinutes: 40,
    validation: 'ditolak',
  },
]

const history: ProductionHistoryRow[] = [
  { id: 'H-01', date: '2026-11-05', shift: 'Gilir 1', hu: 'HU-26011', po: 'PO-4410', machineName: 'Cetak Offset Unit 1', goodSheets: 6200, scrapSheets: 90, oee: 85.6 },
  { id: 'H-02', date: '2026-11-05', shift: 'Gilir 1', hu: 'HU-26012', po: 'PO-4411', machineName: 'Offset Sheet Feeder A', goodSheets: 3100, scrapSheets: 20, oee: 82.1 },
  { id: 'H-03', date: '2026-11-05', shift: 'Gilir 2', hu: 'HU-26015', po: 'PO-4414', machineName: 'Hitung Potong Auto', goodSheets: 2100, scrapSheets: 70, oee: 74.4 },
  { id: 'H-04', date: '2026-11-04', shift: 'Gilir 1', hu: 'HU-26008', po: 'PO-4402', machineName: 'Koster Pack Line', goodSheets: 5400, scrapSheets: 40, oee: 88.2 },
  { id: 'H-05', date: '2026-11-04', shift: 'Gilir 2', hu: 'HU-26004', po: 'PO-4390', machineName: 'Dispatch Gate 2', goodSheets: 2600, scrapSheets: 15, oee: 79.0 },
  { id: 'H-06', date: '2026-11-03', shift: 'Gilir 1', hu: 'HU-26002', po: 'PO-4388', machineName: 'Loading Dock 3', goodSheets: 4000, scrapSheets: 10, oee: 91.2 },
  { id: 'H-07', date: '2026-11-03', shift: 'Gilir 2', hu: 'HU-26002', po: 'PO-4388', machineName: 'Loading Dock 3', goodSheets: 4000, scrapSheets: 20, oee: 90.4 },
  { id: 'H-08', date: '2026-11-02', shift: 'Gilir 1', hu: 'HU-25990', po: 'PO-4375', machineName: 'Cetak Offset Unit 3', goodSheets: 1800, scrapSheets: 160, oee: 61.5 },
  { id: 'H-09', date: '2026-11-01', shift: 'Gilir 2', hu: 'HU-26011', po: 'PO-4410', machineName: 'Cetak Offset Unit 1', goodSheets: 5900, scrapSheets: 80, oee: 84.0 },
  { id: 'H-10', date: '2026-10-31', shift: 'Gilir 1', hu: 'HU-26012', po: 'PO-4411', machineName: 'Offset Sheet Feeder A', goodSheets: 3000, scrapSheets: 18, oee: 83.3 },
  { id: 'H-11', date: '2026-10-30', shift: 'Gilir 2', hu: 'HU-26008', po: 'PO-4402', machineName: 'Verifier Vision 1', goodSheets: 7200, scrapSheets: 55, oee: 89.1 },
  { id: 'H-12', date: '2026-10-29', shift: 'Gilir 1', hu: 'HU-26015', po: 'PO-4414', machineName: 'Hitung Potong Auto', goodSheets: 2500, scrapSheets: 40, oee: 80.6 },
]

const oeeTrend: MachinePerformancePoint[] = [
  { date: '2026-10-30', availability: 90.2, performance: 88.4, quality: 97.1, oee: 77.5, sheets: 14200, runningHours: 18.4, goodSheets: 13790 },
  { date: '2026-10-31', availability: 91.0, performance: 89.2, quality: 97.4, oee: 79.1, sheets: 15100, runningHours: 19.1, goodSheets: 14710 },
  { date: '2026-11-01', availability: 86.4, performance: 84.0, quality: 95.2, oee: 69.1, sheets: 12800, runningHours: 16.2, goodSheets: 12190 },
  { date: '2026-11-02', availability: 84.1, performance: 82.5, quality: 94.0, oee: 65.2, sheets: 11900, runningHours: 15.4, goodSheets: 11190 },
  { date: '2026-11-03', availability: 92.6, performance: 90.1, quality: 98.0, oee: 81.8, sheets: 16800, runningHours: 20.0, goodSheets: 16460 },
  { date: '2026-11-04', availability: 91.4, performance: 89.6, quality: 97.6, oee: 80.0, sheets: 16000, runningHours: 19.2, goodSheets: 15620 },
  { date: '2026-11-05', availability: 89.8, performance: 87.9, quality: 96.8, oee: 76.4, sheets: 11400, runningHours: 12.6, goodSheets: 11030 },
]

export function dueStatus(item: ProductionSchedule): 'sesuai' | 'berisiko' | 'terlambat' {
  if (item.status === 'selesai' || item.qtyShipped >= item.qtyOrder) return 'sesuai'
  if (item.dueDate < PRODUCTION_TODAY) return 'terlambat'
  const done =
    item.processId === 'kemas' || item.processId === 'kirim'
      ? item.qtyReady + item.qtyShipped
      : item.qtyProduced
  if (item.dueDate <= '2026-11-06' && done < item.qtyOrder) return 'berisiko'
  return 'sesuai'
}

function demandSources(machineId: string) {
  return schedules
    .filter((item) => item.machineId === machineId && item.status !== 'selesai')
    .map((item) => ({
      hu: item.hu,
      po: item.po,
      remainingSheets: Math.max(0, item.qtyOrder - item.qtyProduced),
    }))
    .filter((item) => item.remainingSheets > 0)
}

export function buildMaterialPlan(item: MaterialStock): MaterialPlan {
  const sources = demandSources(item.machineId)
  const remainingSheets = sources.reduce((sum, source) => sum + source.remainingSheets, 0)
  const requirement = Math.ceil(remainingSheets * item.usagePerSheet)
  const shortage = Math.max(0, requirement - item.stock)
  const projected = item.stock - requirement
  const alert =
    item.stock < item.minimum
      ? 'di-bawah-minimum'
      : projected < item.minimum || item.stock < item.minimum * 1.5
        ? 'akan-habis'
        : 'aman'
  const suggestedQty =
    item.changeoverStatus === 'diajukan'
      ? item.changeoverQty
      : Math.max(0, Math.ceil(requirement + item.minimum * 1.5 - item.stock))

  return {
    material: { ...item },
    sources,
    remainingSheets,
    requirement,
    shortage,
    alert,
    suggestedQty,
  }
}

export function materialLevel(item: MaterialStock): MaterialPlan['alert'] {
  return buildMaterialPlan(item).alert
}

export async function fetchProductionDashboard(): Promise<ProductionDashboard> {
  await delay()
  const qtyOrder = schedules.reduce((sum, item) => sum + item.qtyOrder, 0)
  const qtyReady = schedules.reduce((sum, item) => sum + item.qtyReady, 0)
  const qtyShipped = schedules.reduce((sum, item) => sum + item.qtyShipped, 0)
  const openOrders = schedules.filter((item) => item.status !== 'selesai')
  const late = openOrders.filter((item) => dueStatus(item) === 'terlambat').length
  const onTime = schedules.length - late
  const live = schedules.filter((item) => item.status === 'berjalan')

  return {
    totalOrders: schedules.length,
    qtyOrder,
    qtyReady,
    qtyShipped,
    onTime,
    late,
    outputToday: live.reduce((sum, item) => sum + item.qtyProduced, 0),
    scrapToday: live.reduce((sum, item) => sum + item.scrap, 0),
    avgOee: 76.4,
    alarms: alarms.filter((item) => item.active),
    liveOutput: live,
  }
}

export async function fetchOeeTrend(): Promise<MachinePerformancePoint[]> {
  await delay()
  return oeeTrend.map((point) => ({ ...point }))
}

export async function fetchSchedules(): Promise<ProductionSchedule[]> {
  await delay()
  return schedules.map((item) => ({ ...item }))
}

function nextScheduleId() {
  const max = schedules.reduce((highest, item) => {
    const num = Number(item.id.replace(/^SCH-/, ''))
    return Number.isFinite(num) ? Math.max(highest, num) : highest
  }, 0)
  return `SCH-${String(max + 1).padStart(2, '0')}`
}

function assertUniqueAssignment(input: ScheduleFormInput, ignoreId?: string) {
  const duplicate = schedules.find(
    (item) =>
      item.id !== ignoreId &&
      item.hu.trim().toLowerCase() === input.hu.trim().toLowerCase() &&
      item.po.trim().toLowerCase() === input.po.trim().toLowerCase() &&
      item.batch.trim().toLowerCase() === input.batch.trim().toLowerCase() &&
      item.machineId === input.machineId,
  )
  if (duplicate) {
    throw new Error('Jadwal HU/PO/Batch ini sudah ada di mesin yang sama')
  }
}

export async function createSchedule(input: ScheduleFormInput): Promise<ProductionSchedule> {
  await delay(120)
  assertUniqueAssignment(input)
  const created: ProductionSchedule = {
    id: nextScheduleId(),
    hu: input.hu.trim(),
    po: input.po.trim(),
    batch: input.batch.trim(),
    productName: input.productName.trim(),
    spec: input.spec.trim(),
    processId: input.processId,
    machineId: input.machineId,
    machineName: input.machineName,
    qtyOrder: input.qtyOrder,
    qtyProduced: 0,
    qtyReady: 0,
    qtyShipped: 0,
    scrap: 0,
    dueDate: input.dueDate,
    shift: input.shift,
    status: 'dijadwalkan',
    pushedToHmi: false,
    outputPerHour: 0,
  }
  schedules.unshift(created)
  return { ...created }
}

export async function updateSchedule(
  id: string,
  input: ScheduleFormInput,
): Promise<ProductionSchedule | null> {
  await delay(120)
  const found = schedules.find((item) => item.id === id)
  if (!found) return null
  if (found.pushedToHmi) {
    throw new Error('Jadwal yang sudah diteruskan ke HMI tidak dapat diubah')
  }
  if (input.qtyOrder < found.qtyProduced) {
    throw new Error('Kuota order tidak boleh lebih kecil dari jumlah yang sudah diproduksi')
  }
  assertUniqueAssignment(input, id)
  found.hu = input.hu.trim()
  found.po = input.po.trim()
  found.batch = input.batch.trim()
  found.productName = input.productName.trim()
  found.spec = input.spec.trim()
  found.processId = input.processId
  found.machineId = input.machineId
  found.machineName = input.machineName
  found.qtyOrder = input.qtyOrder
  found.dueDate = input.dueDate
  found.shift = input.shift
  return { ...found }
}

export async function pushScheduleToHmi(id: string): Promise<ProductionSchedule | null> {
  await delay(120)
  const found = schedules.find((item) => item.id === id)
  if (!found) return null
  found.pushedToHmi = true
  return { ...found }
}

export async function fetchMaterials(): Promise<MaterialStock[]> {
  await delay()
  return materials.map((item) => ({ ...item }))
}

export async function fetchMaterialPlans(): Promise<MaterialPlan[]> {
  await delay()
  return materials.map((item) => buildMaterialPlan(item))
}

export async function requestMaterialChangeover(id: string): Promise<MaterialPlan | null> {
  await delay(120)
  const found = materials.find((item) => item.id === id)
  if (!found) return null
  const plan = buildMaterialPlan(found)
  if (plan.alert === 'aman') {
    throw new Error('Stok masih menutup kebutuhan order')
  }
  found.changeoverStatus = 'diajukan'
  found.changeoverQty = plan.suggestedQty
  return buildMaterialPlan(found)
}

export async function fetchPallets(hu?: string): Promise<PalletPlan[]> {
  await delay()
  const key = hu?.trim().toLowerCase()
  return pallets
    .filter((item) => !key || item.hu.toLowerCase() === key)
    .map((item) => ({ ...item }))
}

export async function findScheduleByHu(hu: string): Promise<ProductionSchedule | null> {
  await delay(120)
  const key = hu.trim().toLowerCase()
  const found = schedules.find((item) => item.hu.toLowerCase() === key)
  return found ? { ...found } : null
}

export async function fetchDowntimeReports(): Promise<OperatorDowntimeReport[]> {
  await delay()
  return downtimeReports.map((item) => ({ ...item }))
}

export async function validateDowntime(
  id: string,
  validation: 'disetujui' | 'ditolak',
): Promise<OperatorDowntimeReport | null> {
  await delay(120)
  const found = downtimeReports.find((item) => item.id === id)
  if (!found) return null
  found.validation = validation
  return { ...found }
}

export async function fetchProductionHistory(): Promise<ProductionHistoryRow[]> {
  await delay()
  return [...history].sort((a, b) => b.date.localeCompare(a.date) || a.hu.localeCompare(b.hu))
}
