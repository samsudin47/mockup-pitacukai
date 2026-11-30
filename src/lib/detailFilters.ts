import { computeOeeMetrics } from '@/lib/machine'
import type { MachineDetail, MachinePerformancePoint, RunningHoursLog } from '@/types/machine'

/** Mapping nomor gilir ke nama shift mock data (sistem 2 gilir) */
const GILIR_SHIFT_MAP: Record<string, string> = {
  '1': 'Pagi',
  '2': 'Siang',
}

export function matchesGilir(shiftName: string, gilir: string): boolean {
  if (gilir === 'all') return true
  return GILIR_SHIFT_MAP[gilir] === shiftName
}

export function isDateInRange(date: string, startDate: string, endDate: string): boolean {
  if (startDate && date < startDate) return false
  if (endDate && date > endDate) return false
  return true
}

export const DEFAULT_FILTER_START = '2026-10-20'
export const DEFAULT_FILTER_END = '2026-10-26'
export const DEFAULT_FILTER_SHIFT = '2'

export interface PeriodOeeSummary {
  availability: number
  performance: number
  quality: number
  oee: number
  plannedHours: number
  runningHours: number
  totalSheets: number
  goodSheets: number
  idealCycleTimeSec: number
  trendPoints: MachinePerformancePoint[]
  logs: RunningHoursLog[]
}

/** Agregasi OEE + running hours berdasarkan filter tanggal & gilir */
export function buildPeriodOeeSummary(
  detail: MachineDetail,
  startDate: string,
  endDate: string,
  shift: string,
): PeriodOeeSummary {
  const trendPoints = detail.performanceTrend.filter((point) =>
    isDateInRange(point.date, startDate, endDate),
  )
  const logs = detail.runningHoursLogs.filter(
    (log) =>
      isDateInRange(log.date, startDate, endDate) && matchesGilir(log.shift, shift),
  )

  const idealCycleTimeSec = detail.oeeInputs.idealCycleTimeSec

  if (shift !== 'all' && logs.length > 0) {
    const runningHours = Number(
      logs.reduce((sum, log) => sum + log.runningHours, 0).toFixed(1),
    )
    const totalSheets = logs.reduce((sum, log) => sum + log.sheets, 0)
    const qualityBase =
      trendPoints.length > 0
        ? trendPoints.reduce((sum, point) => sum + point.quality, 0) / trendPoints.length
        : detail.quality
    const goodSheets = Math.round(totalSheets * (qualityBase / 100))
    const plannedRatio =
      detail.oeeInputs.runningHours > 0
        ? detail.oeeInputs.plannedHours / detail.oeeInputs.runningHours
        : 1.1
    const plannedHours = Number(Math.max(runningHours, runningHours * plannedRatio).toFixed(1))
    const metrics = computeOeeMetrics({
      plannedHours,
      runningHours,
      totalSheets,
      goodSheets,
      idealCycleTimeSec,
    })

    return {
      ...metrics,
      plannedHours,
      runningHours,
      totalSheets,
      goodSheets,
      idealCycleTimeSec,
      trendPoints,
      logs,
    }
  }

  if (trendPoints.length > 0) {
    const runningHours = Number(
      trendPoints.reduce((sum, point) => sum + point.runningHours, 0).toFixed(1),
    )
    const totalSheets = trendPoints.reduce((sum, point) => sum + point.sheets, 0)
    const goodSheets = trendPoints.reduce((sum, point) => sum + point.goodSheets, 0)
    const avgAvailability =
      trendPoints.reduce((sum, point) => sum + point.availability, 0) / trendPoints.length
    const plannedHours =
      avgAvailability > 0
        ? Number((runningHours / (avgAvailability / 100)).toFixed(1))
        : runningHours
    const metrics = computeOeeMetrics({
      plannedHours,
      runningHours,
      totalSheets,
      goodSheets,
      idealCycleTimeSec,
    })

    return {
      ...metrics,
      plannedHours,
      runningHours,
      totalSheets,
      goodSheets,
      idealCycleTimeSec,
      trendPoints,
      logs,
    }
  }

  return {
    availability: detail.availability,
    performance: detail.performance,
    quality: detail.quality,
    oee: detail.oee,
    plannedHours: detail.oeeInputs.plannedHours,
    runningHours: detail.oeeInputs.runningHours,
    totalSheets: detail.oeeInputs.totalSheets,
    goodSheets: detail.oeeInputs.goodSheets,
    idealCycleTimeSec,
    trendPoints,
    logs,
  }
}
