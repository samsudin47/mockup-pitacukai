import type { ProcessStep } from '@/types/machine'

export const PROCESS_STEPS: ProcessStep[] = [
  { id: 'persiapan-bahan', title: 'Persiapan Bahan', order: 1 },
  { id: 'cetak-offset', title: 'Cetak Offset', order: 2 },
  { id: 'monitoring-mesin', title: 'Monitoring Mesin', order: 3 },
  { id: 'hitung-bahan-baku', title: 'Hitung Bahan Baku', order: 4 },
  { id: 'hitung-hasil-cetak', title: 'Hitung Hasil Cetak', order: 5 },
  { id: 'verifikasi', title: 'Verifikasi', order: 6 },
  { id: 'hitung-hcs', title: 'Hitung HCS', order: 7 },
  { id: 'kemas', title: 'Pengemasan', order: 8 },
  { id: 'kirim', title: 'Pengiriman', order: 9 },
]
