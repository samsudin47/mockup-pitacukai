import type { ProcessStepId } from '@/types/machine'

export const PROCESS_LIST_PATH: Record<ProcessStepId, string> = {
  'persiapan-bahan': '/sbu-hss/persiapan-bahan',
  'cetak-offset': '/sbu-hss/cetak-offset',
  'monitoring-mesin': '/sbu-hss/monitoring-mesin',
  'hitung-bahan-baku': '/sbu-hss/hitung-bahan-baku',
  'hitung-hasil-cetak': '/sbu-hss/hitung-hasil-cetak',
  verifikasi: '/sbu-hss/verifikasi',
  'hitung-hcs': '/sbu-hss/hitung-hcs',
  kemas: '/sbu-hss/pengemasan',
  kirim: '/sbu-hss/pengiriman',
}
