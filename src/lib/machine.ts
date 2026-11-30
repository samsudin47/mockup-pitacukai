import type { MachineStatus, OeeInputs, OeeMetrics } from '@/types/machine'

export function getMachineStatusLabel(status: MachineStatus): string {
  const labels: Record<MachineStatus, string> = {
    running: 'Running',
    idle: 'Offline',
    offline: 'Offline',
    breakdown: 'Breakdown',
  }
  return labels[status]
}

export function getMachineStatusColor(
  status: MachineStatus,
): 'success' | 'gray' | 'warning' | 'error' {
  const colors: Record<MachineStatus, 'success' | 'gray' | 'warning' | 'error'> = {
    running: 'success',
    idle: 'warning',
    offline: 'warning',
    breakdown: 'error',
  }
  return colors[status]
}

export function getMachineStatusClass(status: MachineStatus): string {
  const classes: Record<MachineStatus, string> = {
    running: 'border-green-200 dark:border-green-500/30',
    idle: 'border-amber-200 dark:border-amber-500/30',
    offline: 'border-amber-200 dark:border-amber-500/30',
    breakdown: 'border-red-200 dark:border-red-500/30',
  }
  return classes[status]
}

export function formatHours(value: number): string {
  return `${value.toFixed(1)} jam`
}

export function formatPercent(value: number): string {
  return `${value.toFixed(1)}%`
}

function clampPercent(value: number): number {
  if (!Number.isFinite(value)) return 0
  return Math.max(0, Math.min(100, value))
}

/**
 * OEE standar:
 * Availability = Run Time / Planned Production Time
 * Performance  = (Total Output × Ideal Cycle Time) / Run Time
 * Quality      = Good Count / Total Count
 * OEE          = A × P × Q
 */
export function computeOeeMetrics(inputs: OeeInputs): OeeMetrics {
  const { plannedHours, runningHours, totalSheets, goodSheets, idealCycleTimeSec } = inputs

  const availability =
    plannedHours > 0 ? clampPercent((runningHours / plannedHours) * 100) : 0

  const runTimeSec = runningHours * 3600
  const performance =
    runTimeSec > 0
      ? clampPercent(((totalSheets * idealCycleTimeSec) / runTimeSec) * 100)
      : 0

  const quality =
    totalSheets > 0 ? clampPercent((goodSheets / totalSheets) * 100) : 0

  const oee = clampPercent((availability / 100) * (performance / 100) * (quality / 100) * 100)

  return {
    availability: Number(availability.toFixed(1)),
    performance: Number(performance.toFixed(1)),
    quality: Number(quality.toFixed(1)),
    oee: Number(oee.toFixed(1)),
  }
}

/**
 * Reliability = waktu jalan / (waktu jalan + waktu gagal).
 * Waktu gagal memakai durasi kerusakan. Saat breakdown, sisa waktu rencana yang tidak jalan ikut dihitung.
 */
export function computeReliability(input: {
  runningHours: number
  plannedHours: number
  downtimeMinutes: number
  status: MachineStatus
}): number {
  const loggedDown = input.downtimeMinutes / 60
  const unmetPlan = Math.max(0, input.plannedHours - input.runningHours)
  const failureHours = input.status === 'breakdown' ? Math.max(loggedDown, unmetPlan) : loggedDown
  const total = input.runningHours + failureHours
  if (total <= 0) return input.status === 'running' ? 100 : 0
  return Number(((input.runningHours / total) * 100).toFixed(1))
}

export function sheetsPerHour(sheets: number, runningHours: number): number {
  if (!runningHours) return 0
  return Math.round(sheets / runningHours)
}
