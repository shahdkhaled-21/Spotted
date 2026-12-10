import { useEffect, useRef, useState } from 'react'
import { useLocation, useSearchParams } from 'react-router-dom'

interface TaskRecord {
  participant: string
  task: number
  start: string
  finish: string
  seconds: number
  clicks: number
  filterChanges: number
  pageChanges: number
  interactions: number
}

interface ActiveTask {
  task: number
  startMs: number
  startIso: string
  clicks: number
  filterChanges: number
  pageChanges: number
}

const PARTICIPANT_KEY = 'spotted_study_participant'
const RESULTS_KEY = 'spotted_study_results'
const TASKS = [1, 2, 3, 4, 5, 6] as const

function loadResults(): TaskRecord[] {
  try {
    const raw = localStorage.getItem(RESULTS_KEY)
    return raw ? (JSON.parse(raw) as TaskRecord[]) : []
  } catch {
    return []
  }
}

function saveResults(records: TaskRecord[]) {
  try {
    localStorage.setItem(RESULTS_KEY, JSON.stringify(records))
  } catch {
    // ignore storage errors
  }
}

function getStoredParticipant(): string | null {
  try {
    return sessionStorage.getItem(PARTICIPANT_KEY)
  } catch {
    return null
  }
}

function createActiveTask(task: number): ActiveTask {
  const now = new Date()
  return {
    task,
    startMs: now.getTime(),
    startIso: now.toISOString(),
    clicks: 0,
    filterChanges: 0,
    pageChanges: 0,
  }
}

function buildTaskRecord(participant: string, active: ActiveTask): TaskRecord {
  const now = new Date()
  const seconds = Number(((now.getTime() - active.startMs) / 1000).toFixed(1))
  const interactions = active.clicks + active.filterChanges + active.pageChanges
  return {
    participant,
    task: active.task,
    start: active.startIso,
    finish: now.toISOString(),
    seconds,
    clicks: active.clicks,
    filterChanges: active.filterChanges,
    pageChanges: active.pageChanges,
    interactions,
  }
}

/**
 * Study-mode logger (S-5): off by default, activated by ?study=P01, toggled with Ctrl+Shift+L.
 * Stores no personal data; records task timestamps and interaction counts in browser storage.
 */
export default function StudyLogger() {
  const [searchParams, setSearchParams] = useSearchParams()
  const location = useLocation()
  const queryParticipant = searchParams.get('study')?.trim() || null

  const [storedParticipant, setStoredParticipant] = useState<string | null>(getStoredParticipant)
  const participant = queryParticipant ?? storedParticipant

  const [panelOpen, setPanelOpen] = useState(false)
  const [activeTask, setActiveTask] = useState<ActiveTask | null>(null)
  const [records, setRecords] = useState<TaskRecord[]>(loadResults)

  const panelRef = useRef<HTMLDivElement | null>(null)
  const activeTaskRef = useRef<ActiveTask | null>(null)
  const prevPathRef = useRef(location.pathname)
  const prevSearchRef = useRef(location.search)

  useEffect(() => {
    activeTaskRef.current = activeTask
  }, [activeTask])

  // Persist ?study=P01 across route navigation during the session
  useEffect(() => {
    if (!queryParticipant) return
    try {
      sessionStorage.setItem(PARTICIPANT_KEY, queryParticipant)
    } catch {
      // ignore
    }
  }, [queryParticipant])

  // Keyboard shortcut: Ctrl + Shift + L toggles the logger panel
  useEffect(() => {
    if (!participant) return
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key.toLowerCase() === 'l') {
        e.preventDefault()
        setPanelOpen((prev) => !prev)
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [participant])

  // Count clicks/taps outside the logger panel while a task is active
  const isRunning = activeTask !== null
  useEffect(() => {
    if (!participant || !isRunning) return
    const onClick = (e: MouseEvent) => {
      if (panelRef.current && panelRef.current.contains(e.target as Node)) return
      setActiveTask((prev) => (prev ? { ...prev, clicks: prev.clicks + 1 } : null))
    }
    document.addEventListener('click', onClick, true)
    return () => document.removeEventListener('click', onClick, true)
  }, [participant, isRunning])

  // Count page changes and Explore filter changes in ref (synced when panel renders or task finishes)
  useEffect(() => {
    const pathChanged = prevPathRef.current !== location.pathname
    const searchChanged = prevSearchRef.current !== location.search
    prevPathRef.current = location.pathname
    prevSearchRef.current = location.search

    if (!participant || !activeTaskRef.current) return
    if (pathChanged) activeTaskRef.current.pageChanges += 1
    if (location.pathname === '/' && searchChanged) activeTaskRef.current.filterChanges += 1
  }, [location.pathname, location.search, participant])

  if (!participant || !panelOpen) {
    return null
  }

  const startTask = (task: number) => {
    setActiveTask(createActiveTask(task))
  }

  const finishTask = () => {
    const current = activeTaskRef.current ?? activeTask
    if (!current) return
    const record = buildTaskRecord(participant, current)
    const next = [...records, record]
    setRecords(next)
    saveResults(next)
    setActiveTask(null)
  }

  const downloadCsv = () => {
    const header = 'participant,task,start,finish,seconds,clicks,filterChanges,pageChanges,interactions'
    const rows = records.map(
      (r) =>
        `${r.participant},${r.task},${r.start},${r.finish},${r.seconds},${r.clicks},${r.filterChanges},${r.pageChanges},${r.interactions}`,
    )
    const blob = new Blob([[header, ...rows].join('\n')], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `spotted-study-${participant}.csv`
    a.click()
    URL.revokeObjectURL(url)
  }

  const clearResults = () => {
    setRecords([])
    saveResults([])
  }

  const exitStudyMode = () => {
    try {
      sessionStorage.removeItem(PARTICIPANT_KEY)
    } catch {
      // ignore
    }
    setActiveTask(null)
    setPanelOpen(false)
    setStoredParticipant(null)
    if (queryParticipant) {
      const next = new URLSearchParams(searchParams)
      next.delete('study')
      setSearchParams(next, { replace: true })
    }
  }

  return (
    <div
      ref={panelRef}
      role="region"
      aria-label="Study mode logger"
      className="fixed bottom-4 start-4 z-[9999] w-80 rounded-xl border border-slate-300 bg-white p-4 shadow-xl dark:border-slate-700 dark:bg-slate-900 space-y-3 text-xs"
    >
      <div className="flex items-center justify-between">
        <span className="font-mono font-bold text-indigo-700 dark:text-indigo-300">
          Study: {participant}
        </span>
        <button
          type="button"
          onClick={() => setPanelOpen(false)}
          className="rounded px-2 py-1 text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800 cursor-pointer"
        >
          Hide (Ctrl+Shift+L)
        </button>
      </div>

      {activeTask ? (
        <div className="rounded-lg border border-emerald-300 bg-emerald-50 p-3 dark:border-emerald-800 dark:bg-emerald-950/60 space-y-2">
          <p className="font-bold text-emerald-900 dark:text-emerald-200">
            Task {activeTask.task} running…
          </p>
          <p className="text-[11px] text-emerald-800 dark:text-emerald-300">
            Clicks: {activeTask.clicks} · Filters: {activeTask.filterChanges} · Pages: {activeTask.pageChanges}
          </p>
          <button
            type="button"
            onClick={finishTask}
            className="w-full min-h-[36px] rounded-lg bg-emerald-700 px-3 font-bold text-white hover:bg-emerald-800 cursor-pointer"
          >
            Finish task {activeTask.task}
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-3 gap-1.5">
          {TASKS.map((n) => (
            <button
              key={n}
              type="button"
              onClick={() => startTask(n)}
              className="min-h-[36px] rounded-lg border border-slate-300 bg-slate-50 font-bold text-slate-800 hover:bg-indigo-50 hover:border-indigo-300 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 cursor-pointer"
            >
              Start T{n}
            </button>
          ))}
        </div>
      )}

      <div className="flex items-center justify-between gap-2 pt-2 border-t border-slate-200 dark:border-slate-800">
        <button
          type="button"
          onClick={downloadCsv}
          disabled={records.length === 0}
          className="flex-1 min-h-[36px] rounded-lg bg-indigo-700 px-3 font-bold text-white hover:bg-indigo-800 disabled:opacity-50 cursor-pointer"
        >
          Download results ({records.length})
        </button>
        <button
          type="button"
          onClick={clearResults}
          disabled={records.length === 0}
          className="min-h-[36px] rounded-lg border border-slate-300 px-2.5 font-semibold text-slate-700 hover:bg-slate-100 disabled:opacity-50 dark:border-slate-700 dark:text-slate-300 cursor-pointer"
        >
          Clear
        </button>
        <button
          type="button"
          onClick={exitStudyMode}
          className="min-h-[36px] rounded-lg border border-rose-300 px-2.5 font-semibold text-rose-700 hover:bg-rose-50 dark:border-rose-800 dark:text-rose-300 cursor-pointer"
        >
          Exit
        </button>
      </div>
    </div>
  )
}
