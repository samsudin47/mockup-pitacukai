import { PROCESS_STEPS } from '@/constants/process'
import { computeOeeMetrics, computeReliability } from '@/lib/machine'
import type {
  CreateDowntimeInput,
  DowntimeListItem,
  DowntimeReason,
  Machine,
  MachineDetail,
  MachinePerformancePoint,
  MaintenanceSummary,
  MasterOperator,
  OeeInputs,
  ProcessStepId,
  ProcessSummary,
  RunningHoursLog,
} from '@/types/machine'

const delay = (ms = 200) => new Promise((resolve) => setTimeout(resolve, ms))

type MachineSeed = Omit<
  Machine,
  'availability' | 'performance' | 'quality' | 'oee' | 'sheetsToday' | 'oeeInputs'
> & {
  oeeInputs: OeeInputs
}

function createMachine(seed: MachineSeed): Machine {
  const metrics = computeOeeMetrics(seed.oeeInputs)
  return {
    ...seed,
    sheetsToday: seed.oeeInputs.totalSheets,
    oeeInputs: seed.oeeInputs,
    ...metrics,
  }
}

const mockMachines: Machine[] = [
  // —— Persiapan Bahan (8 mesin) ——
  createMachine({
    id: 'TGN-1002',
    name: 'Offset Sheet Feeder A',
    code: 'TGN-1002',
    processId: 'persiapan-bahan',
    status: 'running',
    building: 'Gedung C',
    operatorNp: 'NP-2101',
    operatorName: 'Budi Santoso',
    runningHoursToday: 6.5,
    runningHoursWeek: 38.2,
    runningHoursMonth: 152.4,
    oeeInputs: {
      plannedHours: 7.1,
      runningHours: 6.5,
      totalSheets: 12400,
      goodSheets: 12150,
      idealCycleTimeSec: 1.8,
    },
  }),
  createMachine({
    id: 'TGN-1003',
    name: 'Material Prep Line B',
    code: 'TGN-1003',
    processId: 'persiapan-bahan',
    status: 'idle',
    building: 'Gedung C',
    operatorNp: null,
    operatorName: null,
    runningHoursToday: 2.1,
    runningHoursWeek: 24.5,
    runningHoursMonth: 110.0,
    oeeInputs: {
      plannedHours: 2.6,
      runningHours: 2.1,
      totalSheets: 3200,
      goodSheets: 3010,
      idealCycleTimeSec: 2.0,
    },
  }),
  createMachine({
    id: 'TGN-1004',
    name: 'Sheet Unwinder C',
    code: 'TGN-1004',
    processId: 'persiapan-bahan',
    status: 'running',
    building: 'Gedung C',
    operatorNp: 'NP-2208',
    operatorName: 'Siti Aminah',
    runningHoursToday: 5.9,
    runningHoursWeek: 34.0,
    runningHoursMonth: 138.5,
    oeeInputs: {
      plannedHours: 6.5,
      runningHours: 5.9,
      totalSheets: 10200,
      goodSheets: 9950,
      idealCycleTimeSec: 1.9,
    },
  }),
  createMachine({
    id: 'TGN-1005',
    name: 'Prep Conveyor D',
    code: 'TGN-1005',
    processId: 'persiapan-bahan',
    status: 'breakdown',
    building: 'Gedung C',
    operatorNp: 'NP-2210',
    operatorName: 'Andi Wijaya',
    runningHoursToday: 0.8,
    runningHoursWeek: 16.2,
    runningHoursMonth: 90.0,
    oeeInputs: {
      plannedHours: 3.0,
      runningHours: 0.8,
      totalSheets: 900,
      goodSheets: 720,
      idealCycleTimeSec: 2.0,
    },
  }),
  createMachine({
    id: 'TGN-1006',
    name: 'Feeder Buffer E',
    code: 'TGN-1006',
    processId: 'persiapan-bahan',
    status: 'offline',
    building: 'Gedung B',
    operatorNp: null,
    operatorName: null,
    runningHoursToday: 0,
    runningHoursWeek: 10.5,
    runningHoursMonth: 72.0,
    oeeInputs: {
      plannedHours: 6.0,
      runningHours: 0,
      totalSheets: 0,
      goodSheets: 0,
      idealCycleTimeSec: 2.1,
    },
  }),
  createMachine({
    id: 'TGN-1010',
    name: 'Material Prep Line F',
    code: 'TGN-1010',
    processId: 'persiapan-bahan',
    status: 'running',
    building: 'Gedung B',
    operatorNp: 'NP-2301',
    operatorName: 'Rina Kusuma',
    runningHoursToday: 6.2,
    runningHoursWeek: 36.4,
    runningHoursMonth: 145.0,
    oeeInputs: {
      plannedHours: 6.8,
      runningHours: 6.2,
      totalSheets: 11000,
      goodSheets: 10780,
      idealCycleTimeSec: 1.85,
    },
  }),
  createMachine({
    id: 'TGN-1011',
    name: 'Sheet Jogger G',
    code: 'TGN-1011',
    processId: 'persiapan-bahan',
    status: 'idle',
    building: 'Gedung C',
    operatorNp: 'NP-2501',
    operatorName: 'Hendra Gunawan',
    runningHoursToday: 3.2,
    runningHoursWeek: 22.0,
    runningHoursMonth: 98.5,
    oeeInputs: {
      plannedHours: 4.0,
      runningHours: 3.2,
      totalSheets: 4800,
      goodSheets: 4550,
      idealCycleTimeSec: 2.0,
    },
  }),
  createMachine({
    id: 'TGN-1012',
    name: 'Prep Stacker H',
    code: 'TGN-1012',
    processId: 'persiapan-bahan',
    status: 'running',
    building: 'Gedung B',
    operatorNp: 'NP-2402',
    operatorName: 'Dewi Lestari',
    runningHoursToday: 5.5,
    runningHoursWeek: 33.1,
    runningHoursMonth: 132.0,
    oeeInputs: {
      plannedHours: 6.2,
      runningHours: 5.5,
      totalSheets: 9600,
      goodSheets: 9420,
      idealCycleTimeSec: 1.9,
    },
  }),

  // —— Cetak Offset (6 mesin) ——
  createMachine({
    id: 'TGP-6002',
    name: 'Cetak Offset Unit 1',
    code: 'TGP-6002',
    processId: 'cetak-offset',
    status: 'running',
    building: 'Gedung C',
    operatorNp: 'NP-2208',
    operatorName: 'Siti Aminah',
    runningHoursToday: 7.2,
    runningHoursWeek: 41.0,
    runningHoursMonth: 168.3,
    oeeInputs: {
      plannedHours: 7.7,
      runningHours: 7.2,
      totalSheets: 18600,
      goodSheets: 18240,
      idealCycleTimeSec: 1.35,
    },
  }),
  createMachine({
    id: 'TGP-6003',
    name: 'Cetak Offset Unit 2',
    code: 'TGP-6003',
    processId: 'cetak-offset',
    status: 'breakdown',
    building: 'Gedung C',
    operatorNp: 'NP-2210',
    operatorName: 'Andi Wijaya',
    runningHoursToday: 1.4,
    runningHoursWeek: 18.6,
    runningHoursMonth: 96.2,
    oeeInputs: {
      plannedHours: 2.5,
      runningHours: 1.4,
      totalSheets: 2100,
      goodSheets: 1780,
      idealCycleTimeSec: 1.5,
    },
  }),
  createMachine({
    id: 'TGP-6004',
    name: 'Cetak Offset Unit 3',
    code: 'TGP-6004',
    processId: 'cetak-offset',
    status: 'running',
    building: 'Gedung C',
    operatorNp: 'NP-2101',
    operatorName: 'Budi Santoso',
    runningHoursToday: 6.8,
    runningHoursWeek: 39.5,
    runningHoursMonth: 158.0,
    oeeInputs: {
      plannedHours: 7.4,
      runningHours: 6.8,
      totalSheets: 16800,
      goodSheets: 16450,
      idealCycleTimeSec: 1.4,
    },
  }),
  createMachine({
    id: 'TGP-6005',
    name: 'Cetak Offset Unit 4',
    code: 'TGP-6005',
    processId: 'cetak-offset',
    status: 'idle',
    building: 'Gedung C',
    operatorNp: null,
    operatorName: null,
    runningHoursToday: 2.5,
    runningHoursWeek: 20.0,
    runningHoursMonth: 105.0,
    oeeInputs: {
      plannedHours: 3.5,
      runningHours: 2.5,
      totalSheets: 5200,
      goodSheets: 4900,
      idealCycleTimeSec: 1.45,
    },
  }),
  createMachine({
    id: 'TGP-6006',
    name: 'Press Auxiliary 5',
    code: 'TGP-6006',
    processId: 'cetak-offset',
    status: 'offline',
    building: 'Gedung B',
    operatorNp: null,
    operatorName: null,
    runningHoursToday: 0,
    runningHoursWeek: 8.0,
    runningHoursMonth: 60.0,
    oeeInputs: {
      plannedHours: 7.0,
      runningHours: 0,
      totalSheets: 0,
      goodSheets: 0,
      idealCycleTimeSec: 1.5,
    },
  }),
  createMachine({
    id: 'TGP-6007',
    name: 'Cetak Offset Unit 6',
    code: 'TGP-6007',
    processId: 'cetak-offset',
    status: 'running',
    building: 'Gedung C',
    operatorNp: 'NP-2501',
    operatorName: 'Hendra Gunawan',
    runningHoursToday: 6.4,
    runningHoursWeek: 37.2,
    runningHoursMonth: 150.0,
    oeeInputs: {
      plannedHours: 7.0,
      runningHours: 6.4,
      totalSheets: 15400,
      goodSheets: 15100,
      idealCycleTimeSec: 1.38,
    },
  }),

  // —— Monitoring Mesin (6 mesin) ——
  createMachine({
    id: 'MON-7001',
    name: 'Monitor Line A',
    code: 'MON-7001',
    processId: 'monitoring-mesin',
    status: 'running',
    building: 'Gedung C',
    operatorNp: 'NP-2208',
    operatorName: 'Siti Aminah',
    runningHoursToday: 6.9,
    runningHoursWeek: 40.2,
    runningHoursMonth: 162.0,
    oeeInputs: {
      plannedHours: 7.5,
      runningHours: 6.9,
      totalSheets: 14200,
      goodSheets: 13950,
      idealCycleTimeSec: 1.6,
    },
  }),
  createMachine({
    id: 'MON-7002',
    name: 'Monitor Line B',
    code: 'MON-7002',
    processId: 'monitoring-mesin',
    status: 'running',
    building: 'Gedung C',
    operatorNp: 'NP-2101',
    operatorName: 'Budi Santoso',
    runningHoursToday: 7.1,
    runningHoursWeek: 41.5,
    runningHoursMonth: 170.2,
    oeeInputs: {
      plannedHours: 7.6,
      runningHours: 7.1,
      totalSheets: 15100,
      goodSheets: 14820,
      idealCycleTimeSec: 1.55,
    },
  }),
  createMachine({
    id: 'MON-7003',
    name: 'QC Monitor Station 1',
    code: 'MON-7003',
    processId: 'monitoring-mesin',
    status: 'idle',
    building: 'Gedung B',
    operatorNp: null,
    operatorName: null,
    runningHoursToday: 3.2,
    runningHoursWeek: 22.0,
    runningHoursMonth: 98.5,
    oeeInputs: {
      plannedHours: 4.0,
      runningHours: 3.2,
      totalSheets: 6100,
      goodSheets: 5900,
      idealCycleTimeSec: 1.7,
    },
  }),
  createMachine({
    id: 'MON-7004',
    name: 'QC Monitor Station 2',
    code: 'MON-7004',
    processId: 'monitoring-mesin',
    status: 'breakdown',
    building: 'Gedung B',
    operatorNp: 'NP-2210',
    operatorName: 'Andi Wijaya',
    runningHoursToday: 1.1,
    runningHoursWeek: 15.4,
    runningHoursMonth: 82.0,
    oeeInputs: {
      plannedHours: 2.8,
      runningHours: 1.1,
      totalSheets: 1800,
      goodSheets: 1520,
      idealCycleTimeSec: 1.65,
    },
  }),
  createMachine({
    id: 'MON-7005',
    name: 'Sensor Monitor Hub',
    code: 'MON-7005',
    processId: 'monitoring-mesin',
    status: 'offline',
    building: 'Gedung C',
    operatorNp: null,
    operatorName: null,
    runningHoursToday: 0,
    runningHoursWeek: 9.5,
    runningHoursMonth: 55.0,
    oeeInputs: {
      plannedHours: 7.0,
      runningHours: 0,
      totalSheets: 0,
      goodSheets: 0,
      idealCycleTimeSec: 1.6,
    },
  }),
  createMachine({
    id: 'MON-7006',
    name: 'Monitor Line C',
    code: 'MON-7006',
    processId: 'monitoring-mesin',
    status: 'running',
    building: 'Gedung C',
    operatorNp: 'NP-2501',
    operatorName: 'Hendra Gunawan',
    runningHoursToday: 6.5,
    runningHoursWeek: 38.0,
    runningHoursMonth: 155.4,
    oeeInputs: {
      plannedHours: 7.2,
      runningHours: 6.5,
      totalSheets: 13600,
      goodSheets: 13380,
      idealCycleTimeSec: 1.58,
    },
  }),

  // —— Hitung Bahan Baku (6 mesin) ——
  createMachine({
    id: 'TGN-1007',
    name: 'Hitung Potong Auto',
    code: 'TGN-1007',
    processId: 'hitung-bahan-baku',
    status: 'running',
    building: 'Gedung B',
    operatorNp: 'NP-2301',
    operatorName: 'Rina Kusuma',
    runningHoursToday: 5.8,
    runningHoursWeek: 35.1,
    runningHoursMonth: 140.5,
    oeeInputs: {
      plannedHours: 6.5,
      runningHours: 5.8,
      totalSheets: 9800,
      goodSheets: 9550,
      idealCycleTimeSec: 2.0,
    },
  }),
  createMachine({
    id: 'TGN-1008',
    name: 'Cutter Station 2',
    code: 'TGN-1008',
    processId: 'hitung-bahan-baku',
    status: 'offline',
    building: 'Gedung B',
    operatorNp: null,
    operatorName: null,
    runningHoursToday: 0,
    runningHoursWeek: 12.0,
    runningHoursMonth: 88.0,
    oeeInputs: {
      plannedHours: 7.0,
      runningHours: 0,
      totalSheets: 0,
      goodSheets: 0,
      idealCycleTimeSec: 2.0,
    },
  }),
  createMachine({
    id: 'TGN-1009',
    name: 'Counter Guillotine 3',
    code: 'TGN-1009',
    processId: 'hitung-bahan-baku',
    status: 'running',
    building: 'Gedung B',
    operatorNp: 'NP-2210',
    operatorName: 'Andi Wijaya',
    runningHoursToday: 6.0,
    runningHoursWeek: 34.5,
    runningHoursMonth: 136.0,
    oeeInputs: {
      plannedHours: 6.6,
      runningHours: 6.0,
      totalSheets: 10200,
      goodSheets: 9980,
      idealCycleTimeSec: 1.95,
    },
  }),
  createMachine({
    id: 'TGN-1013',
    name: 'Trim Line 4',
    code: 'TGN-1013',
    processId: 'hitung-bahan-baku',
    status: 'idle',
    building: 'Gedung B',
    operatorNp: 'NP-2101',
    operatorName: 'Budi Santoso',
    runningHoursToday: 2.8,
    runningHoursWeek: 19.0,
    runningHoursMonth: 92.0,
    oeeInputs: {
      plannedHours: 3.5,
      runningHours: 2.8,
      totalSheets: 4100,
      goodSheets: 3900,
      idealCycleTimeSec: 2.1,
    },
  }),
  createMachine({
    id: 'TGN-1014',
    name: 'Cutter Station 5',
    code: 'TGN-1014',
    processId: 'hitung-bahan-baku',
    status: 'breakdown',
    building: 'Gedung B',
    operatorNp: 'NP-2208',
    operatorName: 'Siti Aminah',
    runningHoursToday: 1.1,
    runningHoursWeek: 14.0,
    runningHoursMonth: 80.0,
    oeeInputs: {
      plannedHours: 2.8,
      runningHours: 1.1,
      totalSheets: 1500,
      goodSheets: 1200,
      idealCycleTimeSec: 2.0,
    },
  }),
  createMachine({
    id: 'TGN-1015',
    name: 'Hitung Potong Semi 6',
    code: 'TGN-1015',
    processId: 'hitung-bahan-baku',
    status: 'running',
    building: 'Gedung A',
    operatorNp: 'NP-2402',
    operatorName: 'Dewi Lestari',
    runningHoursToday: 5.4,
    runningHoursWeek: 32.0,
    runningHoursMonth: 128.0,
    oeeInputs: {
      plannedHours: 6.0,
      runningHours: 5.4,
      totalSheets: 8800,
      goodSheets: 8600,
      idealCycleTimeSec: 2.05,
    },
  }),

  // —— Verifikasi (6 mesin) ——
  createMachine({
    id: 'TGN-1029',
    name: 'Verifier Vision 1',
    code: 'TGN-1029',
    processId: 'verifikasi',
    status: 'running',
    building: 'Gedung A',
    operatorNp: 'NP-2402',
    operatorName: 'Dewi Lestari',
    runningHoursToday: 6.9,
    runningHoursWeek: 40.2,
    runningHoursMonth: 160.1,
    oeeInputs: {
      plannedHours: 7.3,
      runningHours: 6.9,
      totalSheets: 15200,
      goodSheets: 15010,
      idealCycleTimeSec: 1.55,
    },
  }),
  createMachine({
    id: 'TGN-1030',
    name: 'Verifier Vision 2',
    code: 'TGN-1030',
    processId: 'verifikasi',
    status: 'idle',
    building: 'Gedung A',
    operatorNp: 'NP-2501',
    operatorName: 'Hendra Gunawan',
    runningHoursToday: 3.4,
    runningHoursWeek: 28.7,
    runningHoursMonth: 122.4,
    oeeInputs: {
      plannedHours: 4.0,
      runningHours: 3.4,
      totalSheets: 5400,
      goodSheets: 5120,
      idealCycleTimeSec: 2.1,
    },
  }),
  createMachine({
    id: 'TGN-1031',
    name: 'Verifier Vision 3',
    code: 'TGN-1031',
    processId: 'verifikasi',
    status: 'running',
    building: 'Gedung A',
    operatorNp: 'NP-2301',
    operatorName: 'Rina Kusuma',
    runningHoursToday: 6.5,
    runningHoursWeek: 38.0,
    runningHoursMonth: 152.0,
    oeeInputs: {
      plannedHours: 7.0,
      runningHours: 6.5,
      totalSheets: 14000,
      goodSheets: 13820,
      idealCycleTimeSec: 1.6,
    },
  }),
  createMachine({
    id: 'TGN-1032',
    name: 'Manual Check Desk 4',
    code: 'TGN-1032',
    processId: 'verifikasi',
    status: 'offline',
    building: 'Gedung A',
    operatorNp: null,
    operatorName: null,
    runningHoursToday: 0,
    runningHoursWeek: 9.5,
    runningHoursMonth: 70.0,
    oeeInputs: {
      plannedHours: 6.5,
      runningHours: 0,
      totalSheets: 0,
      goodSheets: 0,
      idealCycleTimeSec: 2.2,
    },
  }),
  createMachine({
    id: 'TGN-1033',
    name: 'Verifier Vision 5',
    code: 'TGN-1033',
    processId: 'verifikasi',
    status: 'breakdown',
    building: 'Gedung A',
    operatorNp: 'NP-2210',
    operatorName: 'Andi Wijaya',
    runningHoursToday: 1.2,
    runningHoursWeek: 15.0,
    runningHoursMonth: 85.0,
    oeeInputs: {
      plannedHours: 3.0,
      runningHours: 1.2,
      totalSheets: 1800,
      goodSheets: 1500,
      idealCycleTimeSec: 1.7,
    },
  }),
  createMachine({
    id: 'TGN-1034',
    name: 'Spot Check Line 6',
    code: 'TGN-1034',
    processId: 'verifikasi',
    status: 'running',
    building: 'Gedung A',
    operatorNp: 'NP-2101',
    operatorName: 'Budi Santoso',
    runningHoursToday: 5.7,
    runningHoursWeek: 33.5,
    runningHoursMonth: 134.0,
    oeeInputs: {
      plannedHours: 6.3,
      runningHours: 5.7,
      totalSheets: 11800,
      goodSheets: 11600,
      idealCycleTimeSec: 1.65,
    },
  }),

  // —— Kemas (6 mesin) ——
  createMachine({
    id: 'TGP-6008',
    name: 'Koster Pack Line',
    code: 'TGP-6008',
    processId: 'kemas',
    status: 'running',
    building: 'Gedung D',
    operatorNp: 'NP-2501',
    operatorName: 'Hendra Gunawan',
    runningHoursToday: 6.1,
    runningHoursWeek: 36.8,
    runningHoursMonth: 148.0,
    oeeInputs: {
      plannedHours: 6.8,
      runningHours: 6.1,
      totalSheets: 11200,
      goodSheets: 10980,
      idealCycleTimeSec: 1.85,
    },
  }),
  createMachine({
    id: 'TGP-6009',
    name: 'Shrink Wrap Unit 2',
    code: 'TGP-6009',
    processId: 'kemas',
    status: 'idle',
    building: 'Gedung D',
    operatorNp: null,
    operatorName: null,
    runningHoursToday: 2.0,
    runningHoursWeek: 18.0,
    runningHoursMonth: 95.0,
    oeeInputs: {
      plannedHours: 3.0,
      runningHours: 2.0,
      totalSheets: 3500,
      goodSheets: 3350,
      idealCycleTimeSec: 2.0,
    },
  }),
  createMachine({
    id: 'TGP-6010',
    name: 'Carton Erector 3',
    code: 'TGP-6010',
    processId: 'kemas',
    status: 'running',
    building: 'Gedung D',
    operatorNp: 'NP-2208',
    operatorName: 'Siti Aminah',
    runningHoursToday: 5.8,
    runningHoursWeek: 34.0,
    runningHoursMonth: 136.0,
    oeeInputs: {
      plannedHours: 6.4,
      runningHours: 5.8,
      totalSheets: 9800,
      goodSheets: 9600,
      idealCycleTimeSec: 1.9,
    },
  }),
  createMachine({
    id: 'TGP-6011',
    name: 'Banding Machine 4',
    code: 'TGP-6011',
    processId: 'kemas',
    status: 'offline',
    building: 'Gedung D',
    operatorNp: null,
    operatorName: null,
    runningHoursToday: 0,
    runningHoursWeek: 11.0,
    runningHoursMonth: 78.0,
    oeeInputs: {
      plannedHours: 6.5,
      runningHours: 0,
      totalSheets: 0,
      goodSheets: 0,
      idealCycleTimeSec: 2.0,
    },
  }),
  createMachine({
    id: 'TGP-6012',
    name: 'Label Applicator 5',
    code: 'TGP-6012',
    processId: 'kemas',
    status: 'breakdown',
    building: 'Gedung D',
    operatorNp: 'NP-2301',
    operatorName: 'Rina Kusuma',
    runningHoursToday: 0.9,
    runningHoursWeek: 13.5,
    runningHoursMonth: 82.0,
    oeeInputs: {
      plannedHours: 2.5,
      runningHours: 0.9,
      totalSheets: 1100,
      goodSheets: 900,
      idealCycleTimeSec: 1.95,
    },
  }),
  createMachine({
    id: 'TGP-6013',
    name: 'Pack Line 6',
    code: 'TGP-6013',
    processId: 'kemas',
    status: 'running',
    building: 'Gedung D',
    operatorNp: 'NP-2402',
    operatorName: 'Dewi Lestari',
    runningHoursToday: 6.3,
    runningHoursWeek: 37.0,
    runningHoursMonth: 148.5,
    oeeInputs: {
      plannedHours: 6.9,
      runningHours: 6.3,
      totalSheets: 12000,
      goodSheets: 11750,
      idealCycleTimeSec: 1.8,
    },
  }),

  // —— Kirim (6 mesin) ——
  createMachine({
    id: 'TGN-1054',
    name: 'Dispatch Gate 1',
    code: 'TGN-1054',
    processId: 'kirim',
    status: 'idle',
    building: 'Gedung D',
    operatorNp: null,
    operatorName: null,
    runningHoursToday: 1.8,
    runningHoursWeek: 22.4,
    runningHoursMonth: 101.5,
    oeeInputs: {
      plannedHours: 2.3,
      runningHours: 1.8,
      totalSheets: 2600,
      goodSheets: 2480,
      idealCycleTimeSec: 2.3,
    },
  }),
  createMachine({
    id: 'TGN-1055',
    name: 'Dispatch Gate 2',
    code: 'TGN-1055',
    processId: 'kirim',
    status: 'running',
    building: 'Gedung D',
    operatorNp: 'NP-2501',
    operatorName: 'Hendra Gunawan',
    runningHoursToday: 5.5,
    runningHoursWeek: 33.0,
    runningHoursMonth: 130.0,
    oeeInputs: {
      plannedHours: 6.2,
      runningHours: 5.5,
      totalSheets: 8200,
      goodSheets: 8050,
      idealCycleTimeSec: 2.2,
    },
  }),
  createMachine({
    id: 'TGN-1056',
    name: 'Loading Dock 3',
    code: 'TGN-1056',
    processId: 'kirim',
    status: 'running',
    building: 'Gedung D',
    operatorNp: 'NP-2210',
    operatorName: 'Andi Wijaya',
    runningHoursToday: 6.0,
    runningHoursWeek: 35.5,
    runningHoursMonth: 142.0,
    oeeInputs: {
      plannedHours: 6.6,
      runningHours: 6.0,
      totalSheets: 9000,
      goodSheets: 8820,
      idealCycleTimeSec: 2.15,
    },
  }),
  createMachine({
    id: 'TGN-1057',
    name: 'Pallet Wrapper 4',
    code: 'TGN-1057',
    processId: 'kirim',
    status: 'offline',
    building: 'Gedung D',
    operatorNp: null,
    operatorName: null,
    runningHoursToday: 0,
    runningHoursWeek: 10.0,
    runningHoursMonth: 65.0,
    oeeInputs: {
      plannedHours: 6.0,
      runningHours: 0,
      totalSheets: 0,
      goodSheets: 0,
      idealCycleTimeSec: 2.4,
    },
  }),
  createMachine({
    id: 'TGN-1058',
    name: 'Dispatch Sorter 5',
    code: 'TGN-1058',
    processId: 'kirim',
    status: 'breakdown',
    building: 'Gedung D',
    operatorNp: 'NP-2101',
    operatorName: 'Budi Santoso',
    runningHoursToday: 1.0,
    runningHoursWeek: 12.0,
    runningHoursMonth: 75.0,
    oeeInputs: {
      plannedHours: 2.8,
      runningHours: 1.0,
      totalSheets: 1300,
      goodSheets: 1050,
      idealCycleTimeSec: 2.3,
    },
  }),
  createMachine({
    id: 'TGN-1059',
    name: 'Loading Dock 6',
    code: 'TGN-1059',
    processId: 'kirim',
    status: 'idle',
    building: 'Gedung D',
    operatorNp: 'NP-2301',
    operatorName: 'Rina Kusuma',
    runningHoursToday: 2.4,
    runningHoursWeek: 20.5,
    runningHoursMonth: 98.0,
    oeeInputs: {
      plannedHours: 3.2,
      runningHours: 2.4,
      totalSheets: 3600,
      goodSheets: 3450,
      idealCycleTimeSec: 2.25,
    },
  }),
]

const downtimeByMachine: Record<string, MachineDetail['downtimeHistory']> = {
  'TGP-6003': [
    {
      id: 'DT-001',
      machineId: 'TGP-6003',
      reportedAt: '2026-10-26T08:15:00',
      workOrderNumber: 'WO-001',
      operatorNp: 'NP-2210',
      operatorName: 'Andi Wijaya',
      category: 'Mechanical',
      reason: 'Roller macet, material tersangkut di unit feed',
      status: 'in-progress',
      durationMinutes: 95,
    },
    {
      id: 'DT-002',
      machineId: 'TGP-6003',
      reportedAt: '2026-10-24T14:40:00',
      workOrderNumber: 'WO-002',
      operatorNp: 'NP-2210',
      operatorName: 'Andi Wijaya',
      category: 'Electrical',
      reason: 'Sensor registration error berulang',
      status: 'resolved',
      durationMinutes: 48,
    },
  ],
  'TGN-1003': [
    {
      id: 'DT-003',
      machineId: 'TGN-1003',
      reportedAt: '2026-10-25T10:05:00',
      workOrderNumber: 'WO-003',
      operatorNp: 'NP-2101',
      operatorName: 'Budi Santoso',
      category: 'Material',
      reason: 'Antrian bahan baku kosong, menunggu restock',
      status: 'resolved',
      durationMinutes: 35,
    },
  ],
  'TGN-1002': [
    {
      id: 'DT-004',
      machineId: 'TGN-1002',
      reportedAt: '2026-10-26T13:40:00',
      workOrderNumber: 'WO-004',
      operatorNp: 'NP-2210',
      operatorName: 'Andi Wijaya',
      category: 'Mechanical',
      reason: 'Feeder jam — lembar tersangkut di roller intake',
      status: 'resolved',
      durationMinutes: 45,
    },
    {
      id: 'DT-005',
      machineId: 'TGN-1002',
      reportedAt: '2026-10-24T15:10:00',
      workOrderNumber: 'WO-005',
      operatorNp: 'NP-2501',
      operatorName: 'Hendra Gunawan',
      category: 'Electrical',
      reason: 'Sensor double-sheet false alarm berulang',
      status: 'in-progress',
      durationMinutes: 70,
    },
    {
      id: 'DT-006',
      machineId: 'TGN-1002',
      reportedAt: '2026-10-21T14:25:00',
      workOrderNumber: 'WO-006',
      operatorNp: 'NP-2210',
      operatorName: 'Andi Wijaya',
      category: 'Preventive',
      reason: 'Penggantian feed roller mendekati lifetime',
      status: 'resolved',
      durationMinutes: 95,
    },
  ],
}

export const mockOperators: MasterOperator[] = [
  { np: 'NP-2101', name: 'Budi Santoso', shift: 'Pagi' },
  { np: 'NP-2208', name: 'Siti Aminah', shift: 'Pagi' },
  { np: 'NP-2210', name: 'Andi Wijaya', shift: 'Siang' },
  { np: 'NP-2301', name: 'Rina Kusuma', shift: 'Pagi' },
  { np: 'NP-2402', name: 'Dewi Lestari', shift: 'Malam' },
  { np: 'NP-2501', name: 'Hendra Gunawan', shift: 'Siang' },
]

function buildRunningHoursLogs(machine: Machine): RunningHoursLog[] {
  const primary = mockOperators.find((item) => item.np === machine.operatorNp)
  const secondary =
    mockOperators.find((item) => item.np !== machine.operatorNp && item.shift !== primary?.shift) ??
    mockOperators[0]

  const operators = [
    primary ?? { np: 'NP-0000', name: 'Operator Cadangan', shift: 'Pagi' },
    secondary,
  ]

  const logs: RunningHoursLog[] = []
  const baseHours = machine.runningHoursToday || 4
  const baseSheets = machine.sheetsToday || 4000

  for (let dayOffset = 0; dayOffset < 30; dayOffset++) {
    const day = 26 - dayOffset
    if (day < 1) continue
    const date = `2026-10-${String(day).padStart(2, '0')}`
    const activeOps = dayOffset % 5 === 0 ? [operators[0]] : operators

    activeOps.forEach((operator, opIndex) => {
      const share = activeOps.length === 1 ? 1 : opIndex === 0 ? 0.62 : 0.38
      const hoursFactor = 0.75 + ((dayOffset + opIndex) % 4) * 0.08
      const runningHours = Number(Math.max(0.5, baseHours * share * hoursFactor).toFixed(1))
      const sheets = Math.round(baseSheets * share * hoursFactor)

      logs.push({
        id: `${machine.id}-${date}-${operator.np}`,
        machineId: machine.id,
        date,
        operatorNp: operator.np,
        operatorName: operator.name,
        shift: operator.shift,
        runningHours,
        sheets,
      })
    })
  }

  return logs.sort((a, b) => b.date.localeCompare(a.date))
}

function buildTrend(machine: Machine): MachinePerformancePoint[] {
  const base = machine.oeeInputs

  return Array.from({ length: 7 }, (_, index) => {
    const day = 20 + index
    const sheetFactor = 0.88 + (index % 4) * 0.05
    const hoursFactor = 0.85 + (index % 3) * 0.08
    const plannedFactor = 0.95 + (index % 2) * 0.04
    const qualityFactor = 0.97 + (index % 3) * 0.008

    const runningHours = Number(Math.max(0, base.runningHours * hoursFactor).toFixed(1))
    const plannedHours = Number(
      Math.max(runningHours, base.plannedHours * plannedFactor).toFixed(1),
    )
    const totalSheets = Math.round(Math.max(0, base.totalSheets * sheetFactor))
    const goodSheets = Math.round(totalSheets * Math.min(1, qualityFactor))

    const metrics = computeOeeMetrics({
      plannedHours,
      runningHours: runningHours || 0,
      totalSheets,
      goodSheets,
      idealCycleTimeSec: base.idealCycleTimeSec,
    })

    return {
      date: `2026-10-${day}`,
      ...metrics,
      sheets: totalSheets,
      runningHours,
      goodSheets,
    }
  })
}

function buildProcessSummaries(machines: Machine[]): ProcessSummary[] {
  return PROCESS_STEPS.map((step) => {
    const list = machines.filter((machine) => machine.processId === step.id)
    const avg = (key: 'availability' | 'performance' | 'quality' | 'oee') =>
      list.length ? list.reduce((sum, machine) => sum + machine[key], 0) / list.length : 0

    return {
      processId: step.id,
      title: step.title,
      running: list.filter((machine) => machine.status === 'running').length,
      idle: list.filter((machine) => machine.status === 'idle').length,
      offline: list.filter((machine) => machine.status === 'offline').length,
      breakdown: list.filter((machine) => machine.status === 'breakdown').length,
      availability: Number(avg('availability').toFixed(1)),
      performance: Number(avg('performance').toFixed(1)),
      quality: Number(avg('quality').toFixed(1)),
      oee: Number(avg('oee').toFixed(1)),
      sheets: list.reduce((sum, machine) => sum + machine.sheetsToday, 0),
    }
  })
}

export function machineReliability(machine: Machine): number {
  const downtimeMinutes = (downtimeByMachine[machine.id] ?? []).reduce(
    (sum, item) => sum + item.durationMinutes,
    0,
  )
  return computeReliability({
    runningHours: machine.runningHoursToday,
    plannedHours: machine.oeeInputs.plannedHours,
    downtimeMinutes,
    status: machine.status,
  })
}

export async function fetchMachines(processId?: ProcessStepId): Promise<Machine[]> {
  await delay()
  if (!processId) return [...mockMachines]
  return mockMachines.filter((machine) => machine.processId === processId)
}

export async function fetchMachineDetail(id: string): Promise<MachineDetail | null> {
  await delay()
  const machine = mockMachines.find((item) => item.id === id)
  if (!machine) return null

  return {
    ...machine,
    performanceTrend: buildTrend(machine),
    downtimeHistory: downtimeByMachine[id] ?? [],
    runningHoursLogs: buildRunningHoursLogs(machine),
  }
}

/** Mock sumber MAPS — agregasi kerusakan semua mesin */
export async function fetchDowntimeList(): Promise<DowntimeListItem[]> {
  await delay()
  const items: DowntimeListItem[] = []

  for (const [machineId, history] of Object.entries(downtimeByMachine)) {
    const machine = mockMachines.find((item) => item.id === machineId)
    for (const item of history) {
      items.push({
        ...item,
        machineName: machine?.name ?? machineId,
        machineCode: machine?.code ?? machineId,
      })
    }
  }

  return items.sort((a, b) => b.reportedAt.localeCompare(a.reportedAt))
}

/** Input kerusakan manual melalui MES (mock) */
export async function createDowntimeReason(
  input: CreateDowntimeInput,
): Promise<DowntimeListItem> {
  await delay()

  const machine = mockMachines.find((item) => item.id === input.machineId)
  if (!machine) {
    throw new Error('Mesin tidak ditemukan')
  }

  const operator =
    mockOperators.find((item) => item.np === input.operatorNp) ??
    ({ np: input.operatorNp, name: input.operatorNp, shift: 'Pagi' } satisfies MasterOperator)

  const entry: DowntimeReason = {
    id: `DT-${String(Date.now()).slice(-6)}`,
    machineId: machine.id,
    reportedAt: input.reportedAt,
    workOrderNumber: input.workOrderNumber.trim(),
    operatorNp: operator.np,
    operatorName: operator.name,
    category: input.category,
    reason: input.reason.trim(),
    status: input.status,
    durationMinutes: input.durationMinutes,
  }

  if (!downtimeByMachine[machine.id]) {
    downtimeByMachine[machine.id] = []
  }
  downtimeByMachine[machine.id].unshift(entry)

  return {
    ...entry,
    machineName: machine.name,
    machineCode: machine.code,
  }
}

export async function fetchMaintenanceSummary(): Promise<MaintenanceSummary> {
  await delay()
  const total = mockMachines.length
  const avg = (key: 'oee' | 'availability') =>
    total ? mockMachines.reduce((sum, machine) => sum + machine[key], 0) / total : 0

  return {
    totalMachines: total,
    running: mockMachines.filter((machine) => machine.status === 'running').length,
    idle: mockMachines.filter((machine) => machine.status === 'idle').length,
    offline: mockMachines.filter((machine) => machine.status === 'offline').length,
    breakdown: mockMachines.filter((machine) => machine.status === 'breakdown').length,
    avgOee: Number(avg('oee').toFixed(1)),
    avgAvailability: Number(avg('availability').toFixed(1)),
    openWorkRequests: Object.values(downtimeByMachine)
      .flat()
      .filter((item) => item.status !== 'resolved').length,
    processes: buildProcessSummaries(mockMachines),
  }
}
