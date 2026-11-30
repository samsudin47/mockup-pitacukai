import { computed, ref } from 'vue'
import { fetchMaterialPlans, requestMaterialChangeover } from '@/mock/production'
import type { MaterialAlert, MaterialPlan } from '@/types/production'

const plans = ref<MaterialPlan[]>([])
const loading = ref(false)
let loadPromise: Promise<void> | null = null

const alertRank: Record<MaterialAlert, number> = {
  'di-bawah-minimum': 2,
  'akan-habis': 1,
  aman: 0,
}

export function materialAlertLabel(alert: MaterialAlert) {
  if (alert === 'di-bawah-minimum') return 'Di bawah minimum'
  if (alert === 'akan-habis') return 'Akan habis'
  return 'Aman'
}

export function materialAlertHint(item: MaterialPlan) {
  if (item.alert === 'di-bawah-minimum') return 'Stok mesin di bawah batas'
  if (item.alert === 'akan-habis' && item.shortage > 0) return 'Tidak menutup sisa order'
  if (item.alert === 'akan-habis') return 'Habis sebelum buffer minimum'
  return 'Stok menutup sisa order'
}

export interface MachineMaterialGroup {
  machineId: string
  machineName: string
  alert: MaterialAlert
  materials: MaterialPlan[]
}

export function groupMaterialPlans(items: MaterialPlan[]): MachineMaterialGroup[] {
  const groups = new Map<string, MaterialPlan[]>()
  for (const item of items) {
    const list = groups.get(item.material.machineId) ?? []
    list.push(item)
    groups.set(item.material.machineId, list)
  }

  return [...groups.entries()].map(([machineId, materials]) => ({
    machineId,
    machineName: materials[0]?.material.machineName ?? machineId,
    alert: worstMaterialAlert(materials),
    materials,
  }))
}

function worstMaterialAlert(materials: MaterialPlan[]): MaterialAlert {
  if (materials.some((item) => item.alert === 'di-bawah-minimum')) return 'di-bawah-minimum'
  if (materials.some((item) => item.alert === 'akan-habis')) return 'akan-habis'
  return 'aman'
}

export function useMaterialPlans() {
  const warnings = computed(() =>
    plans.value
      .filter((item) => item.material.processId === 'persiapan-bahan' && item.alert !== 'aman')
      .slice()
      .sort((a, b) => alertRank[b.alert] - alertRank[a.alert]),
  )

  async function load() {
    if (loadPromise) return loadPromise
    loading.value = true
    loadPromise = fetchMaterialPlans()
      .then((rows) => {
        plans.value = rows
      })
      .finally(() => {
        loading.value = false
        loadPromise = null
      })
    return loadPromise
  }

  async function requestChangeover(id: string) {
    const updated = await requestMaterialChangeover(id)
    if (updated) {
      plans.value = plans.value.map((item) => (item.material.id === id ? updated : item))
    }
    return updated
  }

  return { plans, loading, warnings, load, requestChangeover }
}
