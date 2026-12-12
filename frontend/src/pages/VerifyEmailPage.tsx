import { useEffect, useState, type FormEvent } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { CheckCircle2, Loader2, Mail, AlertCircle } from 'lucide-react'
import { resendVerification, verifyEmail } from '../api/account'
import { ApiRequestError } from '../api/client'
import { useAuth } from '../auth/useAuth'

// A verification link works only once, so send each token only once.
const requests = new Map<string, ReturnType<typeof verifyEmail>>()

function verifyOnce(token: string) {
  let request = requests.get(token)
  if (!request) {
    request = verifyEmail(token)
    requests.set(token, request)
  }
  return request
}

export default function VerifyEmailPage() {
  const [searchParams] = useSearchParams()
  const { user } = useAuth()
  const token = searchParams.get('token')?.trim() ?? ''

  const [verifyState, setVerifyState] = useState<{
    token: string
    status: 'verified' | 'error'
    message: string
  } | null>(null)

  const [resendEmail, setResendEmail] = useState(user?.email ?? '')
  const [resending, setResending] = useState(false)
  const [resendMessage, setResendMessage] = useState<string | null>(null)

  useEffect(() => {
    if (!token) return
    let active = true
    verifyOnce(token)
      .then(() => {
        if (active) {
          setVerifyState({
            token,
            status: 'verified',
            message: 'Your email address is now verified.',
          })
        }
      })
      .catch((err: unknown) => {
        if (active) {
          const msg =
            err instanceof ApiRequestError
              ? err.message
              : 'This verification link is invalid or has expired.'
          setVerifyState({ token, status: 'error', message: msg })
        }
      })
    return () => {
      active = false
    }
  }, [token])

  const verifying = Boolean(token) && verifyState?.token !== token

  const handleResend = async (e: FormEvent) => {
    e.preventDefault()
    if (!resendEmail.trim()) return
    setResending(true)
    setResendMessage(null)
    try {
      await resendVerification(resendEmail.trim())
      setResendMessage('If that account is unverified, a fresh verification link has been sent.')
    } catch (err) {
      setResendMessage(
        err instanceof ApiRequestError ? err.message : 'Could not resend verification email.',
      )
    } finally {
      setResending(false)
    }
  }

  return (
    <div className="max-w-md mx-auto my-12 rounded-2xl border border-slate-200 bg-white p-8 shadow-xs dark:border-slate-800 dark:bg-slate-900 space-y-5 font-sans">
      <div className="flex items-center gap-2.5">
        <Mail className="w-5 h-5 text-indigo-600 dark:text-indigo-400" aria-hidden="true" />
        <h1 className="text-xl font-black text-slate-900 dark:text-white">Email verification</h1>
      </div>

      {verifying && (
        <div className="flex items-center gap-2 text-sm text-slate-600 dark:text-slate-300">
          <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
          <span>Verifying your email…</span>
        </div>
      )}

      {!verifying && verifyState?.status === 'verified' && (
        <div className="space-y-4">
          <div className="flex items-start gap-2.5 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-900 dark:border-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-200">
            <CheckCircle2 className="w-5 h-5 shrink-0 mt-0.5" aria-hidden="true" />
            <p className="font-semibold">{verifyState.message}</p>
          </div>
          <Link
            to="/"
            className="inline-flex min-h-[44px] w-full items-center justify-center rounded-xl bg-indigo-700 px-4 text-sm font-bold text-white hover:bg-indigo-800"
          >
            Continue to Spotted
          </Link>
        </div>
      )}

      {!verifying && verifyState?.status === 'error' && (
        <div className="flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-900 dark:border-rose-800 dark:bg-rose-950/60 dark:text-rose-200">
          <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" aria-hidden="true" />
          <p className="font-semibold">{verifyState.message}</p>
        </div>
      )}

      {(!token || (!verifying && verifyState?.status === 'error')) && (
        <form onSubmit={handleResend} className="space-y-3 pt-2 border-t border-slate-200 dark:border-slate-800">
          <p className="text-xs text-slate-600 dark:text-slate-400">
            Enter your email to receive a new verification link.
          </p>
          <div>
            <label htmlFor="verify-resend-email" className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
              Email address
            </label>
            <input
              id="verify-resend-email"
              type="email"
              required
              value={resendEmail}
              onChange={(e) => setResendEmail(e.target.value)}
              placeholder="you@example.com"
              className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-indigo-600 focus:outline-none focus:ring-2 focus:ring-indigo-600/20 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
            />
          </div>

          {resendMessage && (
            <p role="status" className="text-xs font-semibold text-indigo-700 dark:text-indigo-300">
              {resendMessage}
            </p>
          )}

          <button
            type="submit"
            disabled={resending}
            className="inline-flex min-h-[44px] w-full items-center justify-center rounded-xl bg-indigo-700 px-4 text-sm font-bold text-white hover:bg-indigo-800 disabled:opacity-60 cursor-pointer"
          >
            {resending ? 'Sending…' : 'Resend verification email'}
          </button>
        </form>
      )}
    </div>
  )
}
