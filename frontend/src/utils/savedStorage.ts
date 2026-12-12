import { savePlace, unsavePlace, getSavedPlaces } from '../api/account'
import { getToken } from '../api/client'

const STORAGE_KEY = 'spotted_saved_ids_v1'
const NOTES_KEY = 'spotted_saved_notes_v1'

/** When logged in, every change is also sent to the account (POST or DELETE /me/saved-places). */
function pushToServer(id: number, nowSaved: boolean): void {
  if (!getToken()) return
  const call = nowSaved ? savePlace(id) : unsavePlace(id)
  call.catch(() => {})
}

/**
 * Called after login. Places saved as a guest are sent up, then the list from the
 * account replaces the local one, so the same places show on every device.
 */
export async function syncSavedWithServer(): Promise<void> {
  if (!getToken()) return
  try {
    const server = (await getSavedPlaces()).data.map((v) => v.id)
    const local = getSavedIds()
    for (const id of local.filter((x) => !server.includes(x))) await savePlace(id).catch(() => {})
    const merged = Array.from(new Set([...server, ...local]))
    localStorage.setItem(STORAGE_KEY, JSON.stringify(merged))
    window.dispatchEvent(new Event('saved-updated'))
  } catch {
    // keep the local list if the server cannot be reached
  }
}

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
  pushToServer(id, nowSaved)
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
  pushToServer(id, false)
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
  getSavedIds().forEach((id) => pushToServer(id, false))
  try {
    localStorage.removeItem(STORAGE_KEY)
    localStorage.removeItem(NOTES_KEY)
  } catch {
    // ignore
  }
  window.dispatchEvent(new Event('saved-updated'))
}
