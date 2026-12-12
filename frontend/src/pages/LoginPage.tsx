import { useState, type FormEvent } from 'react'
import { Link, Navigate, useLocation, useNavigate, useSearchParams } from 'react-router-dom'
import { Lock, Mail, User, ArrowRight, Eye, EyeOff, Loader2, Sparkles } from 'lucide-react'
import { ApiRequestError } from '../api/client'
import { forgotPassword } from '../api/account'
import { useAuth } from '../auth/useAuth'
import { safeNext } from '../auth/safeNext'
import { useThemeLanguage } from '../context/themeLanguageState'

type Field = 'name' | 'email' | 'password'
type FieldErrors = Partial<Record<Field, string>>

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const MIN_PASSWORD_LENGTH = 8 // same rule as the API
const MAX_NAME_LENGTH = 100

const INPUT_CLASS =
  'w-full min-h-11 ps-10 pe-4 py-2 bg-slate-50 dark:bg-slate-800 border rounded-xl text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-600/30 focus:border-indigo-600 font-medium'
const okBorder = 'border-slate-200 dark:border-slate-700'
const errorBorder = 'border-rose-600 dark:border-rose-500'

export default function LoginPage() {
  const { isRtl, t } = useThemeLanguage()
  const { login, register, status } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [searchParams] = useSearchParams()

  // /login is the log-in form; /signup and /register are the sign-up form (one page, two tabs).
  const mode: 'login' | 'register' = location.pathname === '/login' ? 'login' : 'register'
  const next = safeNext(searchParams.get('next'))
  const m = (en: string, ar: string) => (isRtl ? ar : en)

  const [name, setName] = useState('')
  const [email, setEmail] = useState((location.state as { email?: string } | null)?.email ?? '')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [banner, setBanner] = useState<string | null>(null)
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({})
  const [emailTaken, setEmailTaken] = useState(false)
  const [forgotMode, setForgotMode] = useState(false)
  const [forgotSending, setForgotSending] = useState(false)
  const [forgotMessage, setForgotMessage] = useState<string | null>(null)

  // Already logged in (or just logged in): go to the page the user came from, and keep that page's action going.
  if (status === 'signedIn') return <Navigate to={next} replace />

  const search = searchParams.toString() ? `?${searchParams.toString()}` : ''
  const switchMode = (to: 'login' | 'register') => {
    setBanner(null)
    setFieldErrors({})
    setEmailTaken(false)
    navigate(`${to === 'login' ? '/login' : '/signup'}${search}`, { replace: true, state: { email } })
  }

  const clearError = (field: Field) => {
    setFieldErrors((prev) => ({ ...prev, [field]: undefined }))
    if (field === 'email') setEmailTaken(false)
  }

  const validate = (): FieldErrors => {
    const errors: FieldErrors = {}
    if (mode === 'register') {
      if (!name.trim()) errors.name = m('Enter your name.', 'أدخل اسمك.')
      else if (name.trim().length > MAX_NAME_LENGTH)
        errors.name = m(`The name can have at most ${MAX_NAME_LENGTH} characters.`, `الاسم لا يزيد عن ${MAX_NAME_LENGTH} حرف.`)
    }
    if (!email.trim()) errors.email = m('Enter your email address.', 'أدخل بريدك الإلكتروني.')
    else if (!EMAIL_PATTERN.test(email.trim()))
      errors.email = m('Enter an email address like name@example.com.', 'أدخل بريداً إلكترونياً صحيحاً مثل name@example.com.')
    if (!password) errors.password = m('Enter your password.', 'أدخل كلمة المرور.')
    else if (mode === 'register' && password.length < MIN_PASSWORD_LENGTH)
      errors.password = m(
        `The password needs at least ${MIN_PASSWORD_LENGTH} characters.`,
        `كلمة المرور تحتاج ${MIN_PASSWORD_LENGTH} أحرف على الأقل.`,
      )
    return errors
  }

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    if (loading) return
    setBanner(null)
    setEmailTaken(false)

    const errors = validate()
    setFieldErrors(errors)
    const firstInvalid = (['name', 'email', 'password'] as Field[]).find((f) => errors[f])
    if (firstInvalid) {
      document.getElementById(`auth-${firstInvalid}`)?.focus()
      return
    }

    setLoading(true)
    try {
      if (mode === 'register') await register(name.trim(), email.trim(), password)
      else await login(email.trim(), password)
      // On success status becomes 'signedIn' and the redirect above runs.
    } catch (err) {
      setLoading(false)
      if (err instanceof ApiRequestError && err.status === 409) {
        // The typed email is kept and the error sits under the field that caused it.
        setFieldErrors({ email: m('An account with this email already exists.', 'يوجد حساب بهذا البريد الإلكتروني بالفعل.') })
        setEmailTaken(true)
        document.getElementById('auth-email')?.focus()
      } else if (err instanceof ApiRequestError) {
        setBanner(err.message) // the API message is written for users
      } else {
        setBanner(m('Something went wrong. Please try again.', 'حدث خطأ ما. حاول مرة أخرى.'))
      }
    }
  }

  const handleForgotSubmit = async (e: FormEvent) => {
    e.preventDefault()
    const trimmed = email.trim()
    if (!EMAIL_PATTERN.test(trimmed)) {
      setFieldErrors({ email: m('Enter a valid email address.', 'أدخل بريداً إلكترونياً صحيحاً.') })
      document.getElementById('auth-email')?.focus()
      return
    }
    setForgotSending(true)
    setForgotMessage(null)
    setBanner(null)
    try {
      const res = await forgotPassword(trimmed)
      setForgotMessage(res.message)
    } catch (err) {
      setBanner(err instanceof ApiRequestError ? err.message : m('Could not send reset link.', 'تعذر إرسال رابط إعادة التعيين.'))
    } finally {
      setForgotSending(false)
    }
  }

  const describedBy = (field: Field, extra?: string) =>
    [fieldErrors[field] ? `auth-${field}-error` : null, extra].filter(Boolean).join(' ') || undefined

  return (
    <div className="min-h-[calc(100vh-100px)] flex items-center justify-center p-3 sm:p-6 font-sans">
      <div className="w-full max-w-4xl bg-white dark:bg-slate-900 rounded-3xl border border-slate-200/90 dark:border-slate-800 shadow-xl overflow-hidden grid grid-cols-1 md:grid-cols-12 min-h-[580px]">
        {/* ── LEFT PANE: Mediterranean Visual Showcase (5 cols on md+) ── */}
        <div className="md:col-span-5 relative bg-slate-950 overflow-hidden flex flex-col justify-between p-6 sm:p-8 text-white min-h-[260px] md:min-h-auto">
          <img
            src="https://images.unsplash.com/photo-1554118811-1e0d58224f24?auto=format&fit=crop&w=1200&q=80"
            alt=""
            className="absolute inset-0 w-full h-full object-cover opacity-45 brightness-75 scale-105 transition-transform duration-700 hover:scale-100"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/60 to-slate-900/30" />

          <div className="relative z-10">
            <Link to="/" className="inline-block">
              <span className="text-2xl font-black tracking-tight font-mono text-white">
                Spotted<span className="text-indigo-400">.</span>
              </span>
            </Link>
            <p className="text-xs text-indigo-200 mt-0.5 font-mono">Alexandria Local Venue Intelligence</p>
          </div>

          <div className="relative z-10 space-y-4 pt-6 md:pt-0">
            <div className="p-4 rounded-2xl bg-white/10 backdrop-blur-md border border-white/15 space-y-2 shadow-sm">
              <p className="text-xs leading-relaxed text-slate-100">
                {m(
                  'Every place profile shows where each fact comes from, when it was checked, and when data is unavailable.',
                  'يعرض ملف كل مكان مصدر كل معلومة، ومتى تم التحقق منها، ومتى تكون غير متوفرة.',
                )}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] font-mono text-slate-300">
              <span>✓ {m('Source-labelled facts', 'بيانات موثقة المصدر')}</span>
              <span>·</span>
              <span>✓ {m('Time-stamped crowd reports', 'تقارير ازدحام بوقت محدد')}</span>
            </div>
          </div>
        </div>

        {/* ── RIGHT PANE: Form (7 cols on md+) ── */}
        <div className="md:col-span-7 p-6 sm:p-10 md:p-12 flex flex-col justify-between">
          <div>
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
              <div>
                <h1 className="text-2xl font-black text-slate-900 dark:text-slate-100 tracking-tight">
                  {mode === 'login'
                    ? m('Welcome back', 'مرحباً بعودتك')
                    : m('Create your account', 'أنشئ حسابك')}
                </h1>
                <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
                  {mode === 'login'
                    ? m('Log in to save places and comparisons and to report crowd levels.', 'سجل الدخول لحفظ الأماكن والمقارنات وللإبلاغ عن الازدحام.')
                    : m('You are logged in straight after signing up.', 'سيتم تسجيل دخولك مباشرة بعد إنشاء الحساب.')}
                </p>
              </div>

              <div
                role="tablist"
                aria-label={m('Log in or sign up', 'تسجيل الدخول أو إنشاء حساب')}
                className="flex items-center p-1 bg-slate-100 dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 shrink-0 self-start sm:self-auto"
              >
                {(['login', 'register'] as const).map((tab) => (
                  <button
                    key={tab}
                    type="button"
                    role="tab"
                    id={`auth-tab-${tab}`}
                    aria-selected={mode === tab}
                    aria-controls="auth-panel"
                    onClick={() => mode !== tab && switchMode(tab)}
                    className={`min-h-11 px-4 rounded-lg text-sm font-bold transition-all cursor-pointer ${
                      mode === tab
                        ? 'bg-white dark:bg-slate-700 text-indigo-700 dark:text-indigo-300 shadow-2xs'
                        : 'text-slate-600 dark:text-slate-400'
                    }`}
                  >
                    {tab === 'login' ? t('signIn') : t('createAccount')}
                  </button>
                ))}
              </div>
            </div>

            {/* Error banner: starts with "!" and words, so it never relies on colour alone */}
            {banner && (
              <div
                role="alert"
                className="mb-4 p-3 rounded-xl bg-rose-50 dark:bg-rose-950/50 border border-rose-600 dark:border-rose-500 text-sm text-rose-800 dark:text-rose-200 font-medium"
              >
                ! {banner}
              </div>
            )}

            <form
              id="auth-panel"
              role="tabpanel"
              aria-labelledby={`auth-tab-${mode}`}
              onSubmit={handleSubmit}
              noValidate
              className="space-y-4"
            >
              {mode === 'register' && (
                <div className="space-y-1">
                  <label htmlFor="auth-name" className="text-sm font-bold text-slate-800 dark:text-slate-200 block">
                    {t('name')}
                  </label>
                  <div className="relative">
                    <User aria-hidden="true" className="w-4 h-4 text-slate-400 absolute start-3.5 top-3.5" />
                    <input
                      id="auth-name"
                      type="text"
                      autoComplete="name"
                      value={name}
                      onChange={(e) => {
                        setName(e.target.value)
                        clearError('name')
                      }}
                      aria-invalid={fieldErrors.name ? true : undefined}
                      aria-describedby={describedBy('name')}
                      className={`${INPUT_CLASS} ${fieldErrors.name ? errorBorder : okBorder}`}
                    />
                  </div>
                  {fieldErrors.name && (
                    <p id="auth-name-error" className="text-sm font-semibold text-rose-700 dark:text-rose-300">
                      ! {fieldErrors.name}
                    </p>
                  )}
                </div>
              )}

              <div className="space-y-1">
                <label htmlFor="auth-email" className="text-sm font-bold text-slate-800 dark:text-slate-200 block">
                  {t('emailAddress')}
                </label>
                <div className="relative">
                  <Mail aria-hidden="true" className="w-4 h-4 text-slate-400 absolute start-3.5 top-3.5" />
                  <input
                    id="auth-email"
                    type="email"
                    autoComplete="email"
                    inputMode="email"
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value)
                      clearError('email')
                    }}
                    aria-invalid={fieldErrors.email ? true : undefined}
                    aria-describedby={describedBy('email')}
                    className={`${INPUT_CLASS} ${fieldErrors.email ? errorBorder : okBorder}`}
                  />
                </div>
                {fieldErrors.email && (
                  <p id="auth-email-error" className="text-sm font-semibold text-rose-700 dark:text-rose-300">
                    ! {fieldErrors.email}{' '}
                    {emailTaken && (
                      <button
                        type="button"
                        onClick={() => switchMode('login')}
                        className="underline font-bold cursor-pointer min-h-11 px-1"
                      >
                        {m('Log in instead.', 'سجل الدخول بدلاً من ذلك.')}
                      </button>
                    )}
                  </p>
                )}
              </div>

              <div className="space-y-1">
                <div className="flex items-center justify-between">
                  <label htmlFor="auth-password" className="text-sm font-bold text-slate-800 dark:text-slate-200 block">
                    {t('password')}
                  </label>
                  {mode === 'login' && (
                    <button
                      type="button"
                      onClick={() => {
                        setForgotMode((prev) => !prev)
                        setForgotMessage(null)
                        setBanner(null)
                      }}
                      className="text-xs font-bold text-indigo-700 dark:text-indigo-300 hover:underline cursor-pointer"
                    >
                      {forgotMode ? m('Back to sign in', 'العودة لتسجيل الدخول') : m('Forgot password?', 'نسيت كلمة المرور؟')}
                    </button>
                  )}
                </div>
                {!forgotMode && (
                <div className="relative">
                  <Lock aria-hidden="true" className="w-4 h-4 text-slate-400 absolute start-3.5 top-3.5" />
                  <input
                    id="auth-password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                    value={password}
                    onChange={(e) => {
                      setPassword(e.target.value)
                      clearError('password')
                    }}
                    aria-invalid={fieldErrors.password ? true : undefined}
                    aria-describedby={describedBy('password', mode === 'register' ? 'auth-password-hint' : undefined)}
                    className={`${INPUT_CLASS} pe-14 ${fieldErrors.password ? errorBorder : okBorder}`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    aria-label={showPassword ? m('Hide password', 'إخفاء كلمة المرور') : m('Show password', 'إظهار كلمة المرور')}
                    aria-pressed={showPassword}
                    className="absolute end-0 top-0 w-11 h-11 flex items-center justify-center text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 cursor-pointer"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
                )}
                {!forgotMode && mode === 'register' && (
                  <p id="auth-password-hint" className="text-xs text-slate-600 dark:text-slate-400">
                    {m(`At least ${MIN_PASSWORD_LENGTH} characters.`, `${MIN_PASSWORD_LENGTH} أحرف على الأقل.`)}
                  </p>
                )}
                {fieldErrors.password && (
                  <p id="auth-password-error" className="text-sm font-semibold text-rose-700 dark:text-rose-300">
                    ! {fieldErrors.password}
                  </p>
                )}
              </div>

              {/* Development only: fills the seeded development account. Not shown in the production build. */}
              {import.meta.env.DEV && mode === 'login' && !forgotMode && (
                <button
                  type="button"
                  onClick={() => {
                    setEmail('dev@spotted.example')
                    setPassword('SpottedDev#2026')
                    setFieldErrors({})
                  }}
                  className="inline-flex items-center gap-1 min-h-11 font-mono text-xs text-indigo-700 dark:text-indigo-300 font-bold bg-indigo-50 dark:bg-indigo-950/60 px-3 rounded border border-indigo-200/80 dark:border-indigo-800 cursor-pointer"
                >
                  <Sparkles className="w-3 h-3" aria-hidden="true" />
                  <span>Fill development account</span>
                </button>
              )}

              {forgotMode && mode === 'login' ? (
                <div className="space-y-3">
                  <p className="text-xs text-slate-600 dark:text-slate-400">
                    {m(
                      'Enter your verified email address and we will send you a password reset link.',
                      'أدخل بريدك الإلكتروني المؤكد وسنرسل لك رابط إعادة تعيين كلمة المرور.',
                    )}
                  </p>
                  {forgotMessage && (
                    <p role="status" className="rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-xs font-semibold text-emerald-900 dark:border-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-200">
                      {forgotMessage}
                    </p>
                  )}
                  <button
                    type="button"
                    disabled={forgotSending}
                    onClick={handleForgotSubmit}
                    className="w-full min-h-11 py-2.5 bg-indigo-700 hover:bg-indigo-800 text-white rounded-xl text-sm font-bold shadow-xs transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
                  >
                    {forgotSending ? m('Sending…', 'جاري الإرسال...') : m('Send reset link', 'إرسال رابط إعادة التعيين')}
                  </button>
                </div>
              ) : (
              <button
                type="submit"
                disabled={loading}
                className="w-full min-h-11 py-2.5 bg-indigo-700 hover:bg-indigo-800 text-white rounded-xl text-sm font-bold shadow-xs transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                    <span>
                      {mode === 'login'
                        ? m('Logging in...', 'جاري تسجيل الدخول...')
                        : m('Creating account...', 'جاري إنشاء الحساب...')}
                    </span>
                  </>
                ) : (
                  <>
                    <span>{mode === 'login' ? m('Log in', 'تسجيل الدخول') : t('createAccount')}</span>
                    <ArrowRight className="w-3.5 h-3.5 rtl:rotate-180" aria-hidden="true" />
                  </>
                )}
              </button>
              )}
            </form>

            <p className="mt-4 text-sm text-slate-600 dark:text-slate-400">
              {mode === 'login' ? m('No account yet?', 'ليس لديك حساب؟') : m('Already have an account?', 'لديك حساب بالفعل؟')}{' '}
              <button
                type="button"
                onClick={() => switchMode(mode === 'login' ? 'register' : 'login')}
                className="font-bold text-indigo-700 dark:text-indigo-300 underline min-h-11 px-1 cursor-pointer"
              >
                {mode === 'login' ? m('Sign up', 'أنشئ حساباً') : m('Log in', 'سجل الدخول')}
              </button>
            </p>
          </div>

          <div className="pt-4 border-t border-slate-100 dark:border-slate-800 mt-4">
            <Link
              to="/"
              className="inline-flex items-center gap-1 min-h-11 text-sm font-bold text-indigo-700 dark:text-indigo-300 hover:underline"
            >
              <ArrowRight className="w-3.5 h-3.5 rotate-180 rtl:rotate-0" aria-hidden="true" />
              <span>{m('Continue without an account', 'المتابعة بدون حساب')}</span>
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}