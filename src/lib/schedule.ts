import type { ProductionSchedule } from '@/types/production'

/** Jadwal yang sedang dikerjakan di satu mesin. */
export function findActiveSchedule(rows: ProductionSchedule[], machineId: string) {
  return rows.find((item) => item.machineId === machineId && item.status === 'berjalan') ?? null
}
