const STORAGE_KEY = 'spotted_compare_ids_v2'

export function getCompareIds(): number[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

export function addToCompare(id: number): { success: boolean; message: string; count: number } {
  const current = getCompareIds()
  if (current.includes(id)) {
    return { success: false, message: 'Already in comparison', count: current.length }
  }
  if (current.length >= 3) {
    return { success: false, message: 'Max 3 places can be compared at once', count: current.length }
  }
  const updated = [...current, id]
  localStorage.setItem(STORAGE_KEY, JSON.stringify(updated))
  window.dispatchEvent(new Event('compare-updated'))
  return { success: true, message: 'Added to comparison', count: updated.length }
}

export function removeFromCompare(id: number): number[] {
  const current = getCompareIds()
  const updated = current.filter((x) => x !== id)
  localStorage.setItem(STORAGE_KEY, JSON.stringify(updated))
  window.dispatchEvent(new Event('compare-updated'))
  return updated
}

export function isInCompare(id: number): boolean {
  return getCompareIds().includes(id)
}

export function setCompareIds(ids: number[]): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(ids.slice(0, 3)))
  window.dispatchEvent(new Event('compare-updated'))
}

export function clearCompare(): void {
  setCompareIds([])
}
