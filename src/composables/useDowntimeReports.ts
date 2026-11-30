import { ref } from 'vue'
import { fetchDowntimeReports, validateDowntime } from '@/mock/production'
import type { OperatorDowntimeReport } from '@/types/production'

const reports = ref<OperatorDowntimeReport[]>([])
const loading = ref(false)
let loadPromise: Promise<void> | null = null

export function useDowntimeReports() {
  async function load() {
    if (!loadPromise) {
      loading.value = true
      loadPromise = fetchDowntimeReports()
        .then((rows) => {
          reports.value = rows
        })
        .finally(() => {
          loading.value = false
        })
    }
    await loadPromise
  }

  function forMachine(machineName: string) {
    return reports.value.filter((item) => item.machineName === machineName)
  }

  function pendingCount(machineName: string) {
    return forMachine(machineName).filter((item) => item.validation === 'pending').length
  }

  async function decide(id: string, validation: 'disetujui' | 'ditolak') {
    const updated = await validateDowntime(id, validation)
    if (updated) {
      reports.value = reports.value.map((item) => (item.id === id ? updated : item))
    }
    return updated
  }

  return { reports, loading, load, forMachine, pendingCount, decide }
}
