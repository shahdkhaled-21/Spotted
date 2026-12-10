import { useEffect, useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { Check, KeyRound, Loader2, MapPin, Moon, Sun, User as UserIcon, Globe } from 'lucide-react'
import { getMyCrowdReports, updateProfile, type UserCrowdReport } from '../api/account'
import { ApiRequestError } from '../api/client'
import { useAuth } from '../auth/useAuth'
import { useThemeLanguage } from '../context/themeLanguageState'
import { translateCategory } from '../context/translations'
import { formatRelative } from '../utils/time'
import DataQualityBadge from '../components/DataQualityBadge'

const LEVEL_BADGE: Record<UserCrowdReport['level'], { label: string; cls: string }> = {
  quiet: {
    label: 'Quiet',
    cls: 'bg-emerald-50 text-emerald-800 border-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-800',
  },
  moderate: {
    label: 'Moderate',
    cls: 'bg-amber-50 text-amber-800 border-amber-200 dark:bg-amber-950/60 dark:text-amber-300 dark:border-amber-800',
  },
  busy: {
    label: 'Busy',
    cls: 'bg-rose-50 text-rose-800 border-rose-200 dark:bg-rose-950/60 dark:text-rose-300 dark:border-rose-800',
  },
}

export default function ProfilePage() {
  const { user } = useAuth()
  const { theme, toggleTheme, language, setLanguage } = useThemeLanguage()

  // Name form state
  const [name, setName] = useState(user?.name ?? '')
  const [nameSaving, setNameSaving] = useState(false)
  const [nameFeedback, setNameFeedback] = useState<{ ok: boolean; text: string } | null>(null)

  // Password form state
  const [currentPassword, setCurrentPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [passwordSaving, setPasswordSaving] = useState(false)
  const [passwordFeedback, setPasswordFeedback] = useState<{ ok: boolean; text: string } | null>(null)

  // Submitted crowd reports state
  const [reports, setReports] = useState<UserCrowdReport[]>([])
  const [reportsLoading, setReportsLoading] = useState(true)
  const [reportsError, setReportsError] = useState<string | null>(null)

  useEffect(() => {
    let active = true
    getMyCrowdReports()
      .then((res) => {
        if (!active) return
        setReports(res.data)
        setReportsError(null)
      })
      .catch((e: Error) => {
        if (!active) return
        setReportsError(e.message)
      })
      .finally(() => {
        if (active) setReportsLoading(false)
      })
    return () => {
      active = false
    }
  }, [])

  const handleSaveName = async (e: FormEvent) => {
    e.preventDefault()
    const trimmed = name.trim()
    if (!trimmed) {
      setNameFeedback({ ok: false, text: 'Name cannot be empty.' })
      return
    }
    setNameSaving(true)
    setNameFeedback(null)
    try {
      await updateProfile({ name: trimmed })
      window.dispatchEvent(new Event('auth-changed'))
      setNameFeedback({ ok: true, text: 'Display name updated.' })
    } catch (err) {
      const msg = err instanceof ApiRequestError ? err.message : 'Could not update name.'
      setNameFeedback({ ok: false, text: msg })
    } finally {
      setNameSaving(false)
    }
  }

  const handleChangePassword = async (e: FormEvent) => {
    e.preventDefault()
    if (!currentPassword) {
      setPasswordFeedback({ ok: false, text: 'Enter your current password.' })
      return
    }
    if (newPassword.length < 8) {
      setPasswordFeedback({ ok: false, text: 'New password must be at least 8 characters.' })
      return
    }
    if (newPassword !== confirmPassword) {
      setPasswordFeedback({ ok: false, text: 'New passwords do not match.' })
      return
    }
    setPasswordSaving(true)
    setPasswordFeedback(null)
    try {
      await updateProfile({ currentPassword, newPassword })
      setCurrentPassword('')
      setNewPassword('')
      setConfirmPassword('')
      setPasswordFeedback({ ok: true, text: 'Password updated.' })
    } catch (err) {
      const msg = err instanceof ApiRequestError ? err.message : 'Could not update password.'
      setPasswordFeedback({ ok: false, text: msg })
    } finally {
      setPasswordSaving(false)
    }
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6 pb-20 font-sans">
      <div>
        <h1 className="text-3xl font-black tracking-tight text-slate-900 dark:text-white">
          Profile &amp; Settings
        </h1>
        <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
          Manage your account details, preferences, and submitted crowd reports.
        </p>
      </div>

      {/* ── 1. Account & Password Grid ── */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* General Account Info */}
        <form
          onSubmit={handleSaveName}
          className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900 space-y-4"
        >
          <div className="flex items-center gap-2">
            <UserIcon className="w-4 h-4 text-indigo-600 dark:text-indigo-400" aria-hidden="true" />
            <h2 className="text-base font-bold text-slate-900 dark:text-white">Account details</h2>
          </div>

          <div className="space-y-1">
            <label htmlFor="profile-email" className="block text-xs font-bold text-slate-700 dark:text-slate-300">
              Email
            </label>
            <input
              id="profile-email"
              type="email"
              value={user?.email ?? ''}
              disabled
              className="w-full rounded-lg border border-slate-200 bg-slate-100 px-3 py-2 text-xs text-slate-600 dark:border-slate-700 dark:bg-slate-800/60 dark:text-slate-400"
            />
          </div>

          <div className="space-y-1">
            <label htmlFor="profile-name" className="block text-xs font-bold text-slate-700 dark:text-slate-300">
              Display name
            </label>
            <input
              id="profile-name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              maxLength={100}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 focus:border-indigo-600 focus:outline-none focus:ring-2 focus:ring-indigo-600/20 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
            />
          </div>

          {nameFeedback && (
            <p
              role="status"
              className={`text-xs font-semibold ${
                nameFeedback.ok ? 'text-emerald-700 dark:text-emerald-300' : 'text-rose-700 dark:text-rose-300'
              }`}
            >
              {nameFeedback.text}
            </p>
          )}

          <button
            type="submit"
            disabled={nameSaving}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-indigo-700 px-4 text-xs font-bold text-white hover:bg-indigo-800 disabled:opacity-60 cursor-pointer transition-colors"
          >
            {nameSaving ? <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" /> : <Check className="w-4 h-4" aria-hidden="true" />}
            <span>Save name</span>
          </button>
        </form>

        {/* Change Password */}
        <form
          onSubmit={handleChangePassword}
          className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900 space-y-4"
        >
          <div className="flex items-center gap-2">
            <KeyRound className="w-4 h-4 text-indigo-600 dark:text-indigo-400" aria-hidden="true" />
            <h2 className="text-base font-bold text-slate-900 dark:text-white">Change password</h2>
          </div>

          <div className="space-y-1">
            <label htmlFor="current-password" className="block text-xs font-bold text-slate-700 dark:text-slate-300">
              Current password
            </label>
            <input
              id="current-password"
              type="password"
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              autoComplete="current-password"
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 focus:border-indigo-600 focus:outline-none focus:ring-2 focus:ring-indigo-600/20 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
            />
          </div>

          <div className="space-y-1">
            <label htmlFor="new-password" className="block text-xs font-bold text-slate-700 dark:text-slate-300">
              New password (min 8 characters)
            </label>
            <input
              id="new-password"
              type="password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              autoComplete="new-password"
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 focus:border-indigo-600 focus:outline-none focus:ring-2 focus:ring-indigo-600/20 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
            />
          </div>

          <div className="space-y-1">
            <label htmlFor="confirm-password" className="block text-xs font-bold text-slate-700 dark:text-slate-300">
              Confirm new password
            </label>
            <input
              id="confirm-password"
              type="password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              autoComplete="new-password"
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 focus:border-indigo-600 focus:outline-none focus:ring-2 focus:ring-indigo-600/20 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
            />
          </div>

          {passwordFeedback && (
            <p
              role="status"
              className={`text-xs font-semibold ${
                passwordFeedback.ok ? 'text-emerald-700 dark:text-emerald-300' : 'text-rose-700 dark:text-rose-300'
              }`}
            >
              {passwordFeedback.text}
            </p>
          )}

          <button
            type="submit"
            disabled={passwordSaving}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-slate-900 px-4 text-xs font-bold text-white hover:bg-slate-800 dark:bg-indigo-700 dark:hover:bg-indigo-800 disabled:opacity-60 cursor-pointer transition-colors"
          >
            {passwordSaving ? <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" /> : <KeyRound className="w-4 h-4" aria-hidden="true" />}
            <span>Update password</span>
          </button>
        </form>
      </div>

      {/* ── 2. General Preferences ── */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900 space-y-3">
        <h2 className="text-base font-bold text-slate-900 dark:text-white">General settings</h2>
        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={toggleTheme}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-slate-300 bg-slate-50 px-4 text-xs font-bold text-slate-800 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 cursor-pointer"
          >
            {theme === 'dark' ? <Sun className="w-4 h-4 text-amber-500" /> : <Moon className="w-4 h-4 text-indigo-600" />}
            <span>Theme: {theme === 'dark' ? 'Dark' : 'Light'}</span>
          </button>

          <button
            type="button"
            onClick={() => setLanguage(language === 'en' ? 'ar' : 'en')}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-slate-300 bg-slate-50 px-4 text-xs font-bold text-slate-800 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 cursor-pointer"
          >
            <Globe className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
            <span>Language: {language === 'en' ? 'English' : 'العربية'}</span>
          </button>
        </div>
      </section>

      {/* ── 3. My Submitted Crowd Reports ── */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-bold text-slate-900 dark:text-white">
            My crowd reports ({reports.length})
          </h2>
        </div>

        {reportsLoading && (
          <p className="text-xs text-slate-600 dark:text-slate-400">Loading your crowd reports…</p>
        )}

        {reportsError && (
          <p role="alert" className="text-xs font-semibold text-rose-700 dark:text-rose-300">
            {reportsError}
          </p>
        )}

        {!reportsLoading && !reportsError && reports.length === 0 && (
          <div className="rounded-xl border border-dashed border-slate-300 p-6 text-center dark:border-slate-700 space-y-2">
            <p className="text-sm font-bold text-slate-800 dark:text-slate-200">
              No crowd reports submitted yet
            </p>
            <p className="text-xs text-slate-600 dark:text-slate-400">
              Open any place profile and submit a crowd report to see your history here.
            </p>
            <Link
              to="/"
              className="inline-flex min-h-[44px] items-center rounded-xl bg-indigo-700 px-4 text-xs font-bold text-white hover:bg-indigo-800"
            >
              Browse places
            </Link>
          </div>
        )}

        {!reportsLoading && reports.length > 0 && (
          <ul className="divide-y divide-slate-200 dark:divide-slate-800">
            {reports.map((report) => {
              const badge = LEVEL_BADGE[report.level]
              return (
                <li key={report.id} className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <Link
                        to={`/place/${report.venueId}`}
                        className="inline-flex items-center gap-1 text-sm font-bold text-indigo-700 hover:underline dark:text-indigo-300"
                      >
                        <MapPin className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>{report.venueName}</span>
                      </Link>
                      <span className="text-xs text-slate-600 dark:text-slate-400">
                        · {translateCategory(report.venueCategory, language)}
                      </span>
                    </div>
                    <p className="text-xs text-slate-600 dark:text-slate-400">
                      Reported {formatRelative(report.reportedAt)}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <span className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-bold ${badge.cls}`}>
                      {badge.label}
                    </span>
                    {report.isStale && (
                      <span className="inline-flex items-center rounded-full border border-amber-300 bg-amber-50 px-2.5 py-0.5 text-xs font-semibold text-amber-900 dark:border-amber-800 dark:bg-amber-950/60 dark:text-amber-200">
                        Out of date
                      </span>
                    )}
                    <DataQualityBadge label={report.quality} updatedAt={report.reportedAt} />
                  </div>
                </li>
              )
            })}
          </ul>
        )}
      </section>
    </div>
  )
}
