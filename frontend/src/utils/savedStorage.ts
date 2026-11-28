const STORAGE_KEY = 'spotted_saved_ids_v1'
const NOTES_KEY = 'spotted_saved_notes_v1'

export function getSavedIds(): number[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

export function isSaved(id: number): boolean {
  return getSavedIds().includes(id)
}

export function toggleSave(id: number): { isSaved: boolean; count: number } {
  const current = getSavedIds()
  let updated: number[]
  let nowSaved: boolean

  if (current.includes(id)) {
    updated = current.filter((x) => x !== id)
    nowSaved = false
  } else {
    updated = [...current, id]
    nowSaved = true
  }

  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated))
  } catch {
    // ignore
  }
  window.dispatchEvent(new Event('saved-updated'))
  return { isSaved: nowSaved, count: updated.length }
}

export function removeSaved(id: number): number[] {
  const current = getSavedIds()
  const updated = current.filter((x) => x !== id)
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated))
  } catch {
    // ignore
  }
  window.dispatchEvent(new Event('saved-updated'))
  return updated
}

export function getSavedNotes(): Record<number, string> {
  try {
    const raw = localStorage.getItem(NOTES_KEY)
    if (!raw) return {}
    return JSON.parse(raw) || {}
  } catch {
    return {}
  }
}

export function setSavedNote(id: number, note: string) {
  try {
    const current = getSavedNotes()
    if (!note.trim()) {
      delete current[id]
    } else {
      current[id] = note.trim()
    }
    localStorage.setItem(NOTES_KEY, JSON.stringify(current))
    window.dispatchEvent(new Event('saved-notes-updated'))
  } catch {
    // ignore
  }
}

export function clearAllSaved(): void {
  try {
    localStorage.removeItem(STORAGE_KEY)
    localStorage.removeItem(NOTES_KEY)
  } catch {
    // ignore
  }
  window.dispatchEvent(new Event('saved-updated'))
}
