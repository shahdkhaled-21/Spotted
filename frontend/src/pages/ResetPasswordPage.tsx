import { useState, type FormEvent } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { KeyRound, CheckCircle2, Loader2 } from 'lucide-react'
import { resetPassword } from '../api/account'
import { ApiRequestError } from '../api/client'

export default function ResetPasswordPage() {
  const [searchParams] = useSearchParams()
  const token = searchParams.get('token')?.trim() ?? ''

  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [done, setDone] = useState(false)

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    if (newPassword.length < 8) {
      setError('Password must be at least 8 characters.')
      return
    }
    if (newPassword !== confirmPassword) {
      setError('Passwords do not match.')
      return
    }
    setSaving(true)
    setError(null)
    try {
      await resetPassword(token, newPassword)
      setDone(true)
    } catch (err) {
      setError(
        err instanceof ApiRequestError
          ? err.message
          : 'This password reset link is invalid or has expired.',
      )
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="max-w-md mx-auto my-12 rounded-2xl border border-slate-200 bg-white p-8 shadow-xs dark:border-slate-800 dark:bg-slate-900 space-y-5 font-sans">
      <div className="flex items-center gap-2.5">
        <KeyRound className="w-5 h-5 text-indigo-600 dark:text-indigo-400" aria-hidden="true" />
        <h1 className="text-xl font-black text-slate-900 dark:text-white">Set new password</h1>
      </div>

      {!token && (
        <div className="space-y-4">
          <p className="text-sm text-rose-700 dark:text-rose-300 font-semibold">
            This password reset link is missing a token. Request a new link from the login page.
          </p>
          <Link
            to="/login"
            className="inline-flex min-h-[44px] w-full items-center justify-center rounded-xl bg-indigo-700 px-4 text-sm font-bold text-white hover:bg-indigo-800"
          >
            Back to sign in
          </Link>
        </div>
      )}

      {token && done && (
        <div className="space-y-4">
          <div className="flex items-start gap-2.5 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-900 dark:border-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-200">
            <CheckCircle2 className="w-5 h-5 shrink-0 mt-0.5" aria-hidden="true" />
            <p className="font-semibold">Your password has been reset. You can now sign in.</p>
          </div>
          <Link
            to="/login"
            className="inline-flex min-h-[44px] w-full items-center justify-center rounded-xl bg-indigo-700 px-4 text-sm font-bold text-white hover:bg-indigo-800"
          >
            Sign in
          </Link>
        </div>
      )}

      {token && !done && (
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="reset-new-password" className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
              New password (min 8 characters)
            </label>
            <input
              id="reset-new-password"
              type="password"
              required
              autoComplete="new-password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-indigo-600 focus:outline-none focus:ring-2 focus:ring-indigo-600/20 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
            />
          </div>

          <div>
            <label htmlFor="reset-confirm-password" className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
              Confirm new password
            </label>
            <input
              id="reset-confirm-password"
              type="password"
              required
              autoComplete="new-password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-indigo-600 focus:outline-none focus:ring-2 focus:ring-indigo-600/20 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
            />
          </div>

          {error && (
            <p role="alert" className="text-xs font-semibold text-rose-700 dark:text-rose-300">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={saving}
            className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl bg-indigo-700 px-4 text-sm font-bold text-white hover:bg-indigo-800 disabled:opacity-60 cursor-pointer"
          >
            {saving && <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />}
            <span>{saving ? 'Updating…' : 'Reset password'}</span>
          </button>
        </form>
      )}
    </div>
  )
}
