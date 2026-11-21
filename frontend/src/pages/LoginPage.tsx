import { useState, useEffect } from 'react'
import { useNavigate, useLocation, Link } from 'react-router-dom'
import {
  Lock,
  Mail,
  User,
  ArrowRight,
  Eye,
  EyeOff,
  Loader2,
  CheckCircle2,
  Sparkles,
} from 'lucide-react'
import { login, register, getMe } from '../api/account'
import { getToken } from '../api/client'
import { useThemeLanguage } from '../context/ThemeLanguageContext'

export default function LoginPage() {
  const { t, isRtl } = useThemeLanguage()
  const navigate = useNavigate()
  const location = useLocation()

  // Determine initial mode based on route (/signup or /register)
  const isRegisterRoute =
    location.pathname === '/signup' || location.pathname === '/register'
  const [mode, setMode] = useState<'login' | 'register'>(
    isRegisterRoute ? 'register' : 'login'
  )

  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState(false)

  // If already authenticated, redirect to home
  useEffect(() => {
    if (getToken()) {
      getMe()
        .then(() => navigate('/', { replace: true }))
        .catch(() => {})
    }
  }, [navigate])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    setLoading(true)

    try {
      if (mode === 'register') {
        if (!name.trim()) {
          setError('Please enter your full name.')
          setLoading(false)
          return
        }
        await register(name.trim(), email.trim(), password)
      } else {
        await login(email.trim(), password)
      }

      setSuccess(true)
      setTimeout(() => {
        navigate('/', { replace: true })
      }, 700)
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : 'Authentication failed. Please try again.'
      setError(message)
      setLoading(false)
    }
  }

  const handleFillDemo = () => {
    setEmail('scout.alex@spotted.eg')
    setPassword('alexandria123')
    if (mode === 'register') setName('Nour El Din')
  }

  return (
    <div className="min-h-[calc(100vh-100px)] flex items-center justify-center p-3 sm:p-6 font-sans">
      <div className="w-full max-w-4xl bg-white dark:bg-slate-900 rounded-3xl border border-slate-200/90 dark:border-slate-800 shadow-xl overflow-hidden grid grid-cols-1 md:grid-cols-12 min-h-[580px]">
        {/* ── LEFT PANE: Mediterranean Visual Showcase (5 cols on md+) ── */}
        <div className="md:col-span-5 relative bg-slate-950 overflow-hidden flex flex-col justify-between p-6 sm:p-8 text-white min-h-[260px] md:min-h-auto">
          <img
            src="https://images.unsplash.com/photo-1554118811-1e0d58224f24?auto=format&fit=crop&w=1200&q=80"
            alt="Alexandria Coastline"
            className="absolute inset-0 w-full h-full object-cover opacity-45 brightness-75 scale-105 transition-transform duration-700 hover:scale-100"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/60 to-slate-900/30" />

          {/* Top Brand Logo */}
          <div className="relative z-10">
            <Link to="/" className="inline-block">
              <span className="text-2xl font-black tracking-tight font-mono text-white">
                Spotted<span className="text-indigo-400">.</span>
              </span>
            </Link>
            <p className="text-xs text-indigo-200 mt-0.5 font-mono">
              Alexandria Local Venue Intelligence
            </p>
          </div>

          {/* Middle/Bottom Quote & Trust Signals */}
          <div className="relative z-10 space-y-4 pt-6 md:pt-0">
            <div className="p-4 rounded-2xl bg-white/10 backdrop-blur-md border border-white/15 space-y-2 shadow-sm">
              <p className="text-xs leading-relaxed italic text-slate-100">
                "Spotted helps me navigate Alexandria's coastal cafes with verified crowd signals, actual
                power outlets, and transparent pricing."
              </p>
              <div className="flex items-center gap-2 pt-1 border-t border-white/10 text-[11px]">
                <span className="w-5 h-5 rounded-full bg-indigo-500 flex items-center justify-center font-bold text-[10px]">
                  K
                </span>
                <span className="font-bold">Karim Mansour</span>
                <span className="text-slate-300 font-mono">· Stanley Bay</span>
              </div>
            </div>

            <div className="flex items-center gap-3 text-[11px] font-mono text-slate-300">
              <span>✓ 100% Free</span>
              <span>·</span>
              <span>✓ Live Crowd Signals</span>
              <span>·</span>
              <span>✓ Alexandria Coast</span>
            </div>
          </div>
        </div>

        {/* ── RIGHT PANE: Clean Form (7 cols on md+) ── */}
        <div className="md:col-span-7 p-6 sm:p-10 md:p-12 flex flex-col justify-between">
          <div>
            {/* Header & Switcher */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
              <div>
                <h1 className="text-2xl font-black text-slate-900 dark:text-slate-100 tracking-tight">
                  {mode === 'login' ? (isRtl ? 'مرحباً بك مجدداً في الإسكندرية' : 'Welcome back to Alexandria') : (isRtl ? 'انضم إلى Spotted الإسكندرية' : 'Join Spotted Alexandria')}
                </h1>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                  {mode === 'login'
                    ? (isRtl ? 'سجل الدخول للوصول إلى أماكنك المحفوظة، ملاحظاتك الخاصة، والتقارير.' : 'Sign in to access your saved places, custom notes, and reports.')
                    : (isRtl ? 'أنشئ حسابك لحفظ الأماكن، إرسال تقارير الازدحام، ومتابعة الأجواء.' : 'Create your account to save spots, submit crowd signals, and track noise.')}
                </p>
              </div>

              {/* Mode Toggle Button Pill */}
              <div className="flex items-center p-1 bg-slate-100 dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 shrink-0 self-start sm:self-auto">
                <button
                  type="button"
                  onClick={() => {
                    setMode('login')
                    setError(null)
                  }}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                    mode === 'login' ? 'bg-white dark:bg-slate-700 text-indigo-700 dark:text-indigo-300 shadow-2xs' : 'text-slate-600 dark:text-slate-400'
                  }`}
                >
                  {t('signIn')}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMode('register')
                    setError(null)
                  }}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                    mode === 'register' ? 'bg-white dark:bg-slate-700 text-indigo-700 dark:text-indigo-300 shadow-2xs' : 'text-slate-600 dark:text-slate-400'
                  }`}
                >
                  {t('createAccount')}
                </button>
              </div>
            </div>

            {/* Error Banner */}
            {error && (
              <div
                role="alert"
                className="mb-4 p-3 rounded-xl bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-800 text-xs text-rose-700 dark:text-rose-300 font-medium"
              >
                {error}
              </div>
            )}

            {/* Form */}
            <form onSubmit={handleSubmit} className="space-y-3.5">
              {mode === 'register' && (
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block">{t('name')}</label>
                  <div className="relative">
                    <User className="w-4 h-4 text-slate-400 absolute start-3.5 top-3" />
                    <input
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      required
                      placeholder={isRtl ? 'مثال: نور الدين' : 'e.g. Nour El Din'}
                      className="w-full ps-10 pe-4 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-600/30 focus:border-indigo-600 font-medium"
                    />
                  </div>
                </div>
              )}

              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block">{t('emailAddress')}</label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-slate-400 absolute start-3.5 top-3" />
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    placeholder="you@domain.com"
                    className="w-full ps-10 pe-4 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-600/30 focus:border-indigo-600 font-medium"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block">{t('password')}</label>
                  {mode === 'login' && (
                    <button
                      type="button"
                      onClick={() => alert(isRtl ? 'وضع تجريبي: يمكنك استخدام أي كلمة مرور للتجربة.' : 'Demo mode: Use any test password.')}
                      className="text-[11px] text-indigo-600 dark:text-indigo-400 hover:underline font-semibold cursor-pointer"
                    >
                      {isRtl ? 'نسيت كلمة المرور؟' : 'Forgot password?'}
                    </button>
                  )}
                </div>
                <div className="relative">
                  <Lock className="w-4 h-4 text-slate-400 absolute start-3.5 top-3" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    placeholder="••••••••"
                    className="w-full ps-10 pe-10 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-600/30 focus:border-indigo-600 font-medium"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute end-3.5 top-2.5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 cursor-pointer"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              {/* Quick Auto-Fill Demo Chip */}
              <div className="pt-1 flex items-center justify-between text-[11px]">
                <button
                  type="button"
                  onClick={handleFillDemo}
                  className="inline-flex items-center gap-1 font-mono text-indigo-600 dark:text-indigo-400 hover:text-indigo-800 dark:hover:text-indigo-300 font-bold bg-indigo-50 dark:bg-indigo-950/60 px-2 py-0.5 rounded border border-indigo-200/80 dark:border-indigo-800 transition-colors cursor-pointer"
                >
                  <Sparkles className="w-3 h-3 text-indigo-500" />
                  <span>{isRtl ? 'ملء حساب تجريبي تلقائياً' : 'Auto-fill Demo Account'}</span>
                </button>
                <span className="text-slate-400 font-mono">{isRtl ? 'اختبار بنقرة واحدة' : '1-click test'}</span>
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                disabled={loading || success}
                className="w-full py-2.5 bg-indigo-700 hover:bg-indigo-800 text-white rounded-xl text-xs font-bold shadow-xs transition-all active:scale-98 flex items-center justify-center gap-2 mt-2 cursor-pointer disabled:opacity-60"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>{isRtl ? 'جاري تسجيل الدخول...' : 'Signing in...'}</span>
                  </>
                ) : success ? (
                  <>
                    <CheckCircle2 className="w-4 h-4 text-emerald-300" />
                    <span>{isRtl ? 'مرحباً بك! جاري التحويل...' : 'Welcome! Redirecting...'}</span>
                  </>
                ) : (
                  <>
                    <span>{mode === 'login' ? t('signIn') : t('createAccount')}</span>
                    <ArrowRight className="w-3.5 h-3.5 rtl:rotate-180" />
                  </>
                )}
              </button>
            </form>
          </div>

          {/* Bottom Guest Link */}
          <div className="pt-6 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 mt-6">
            <span>{isRtl ? 'تتصفح كزائر؟' : 'Browsing casually?'}</span>
            <Link
              to="/"
              className="font-bold text-indigo-600 dark:text-indigo-400 hover:underline flex items-center gap-1"
            >
              <span>{isRtl ? 'المتابعة كضيف' : 'Continue as Guest'}</span>
              <ArrowRight className="w-3 h-3 rtl:rotate-180" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}
