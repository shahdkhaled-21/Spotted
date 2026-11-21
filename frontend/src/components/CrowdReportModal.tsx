import { useState, useEffect } from 'react'
import {
  X,
  Award,
  ChevronRight,
  ChevronLeft,
  CheckCircle2,
  Send,
  Zap,
  Wifi,
  Sparkles,
  Loader2,
} from 'lucide-react'
import { submitCrowdReport } from '../api/venues'
import { useThemeLanguage } from '../context/ThemeLanguageContext'

interface CrowdReportModalProps {
  venueId: number
  venueName: string
  isOpen: boolean
  onClose: () => void
  onSuccess: (report: { level: 'quiet' | 'moderate' | 'busy'; reportedAt: string }) => void
}

export default function CrowdReportModal({
  venueId,
  venueName,
  isOpen,
  onClose,
  onSuccess,
}: CrowdReportModalProps) {
  const { t, isRtl } = useThemeLanguage()
  const [step, setStep] = useState<1 | 2 | 3>(1)
  const [crowdLevel, setCrowdLevel] = useState<'quiet' | 'moderate' | 'busy'>('moderate')
  const [noiseLevel, setNoiseLevel] = useState<'whisper' | 'normal' | 'loud'>('normal')
  const [hasOutlets, setHasOutlets] = useState<boolean | null>(true)
  const [hasWifi, setHasWifi] = useState<boolean | null>(true)
  const [note, setNote] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [submitted, setSubmitted] = useState(false)
  const [error, setError] = useState<string | null>(null)

  // Reset form when modal opens
  useEffect(() => {
    if (isOpen) {
      setStep(1)
      setCrowdLevel('moderate')
      setNoiseLevel('normal')
      setHasOutlets(true)
      setHasWifi(true)
      setNote('')
      setSubmitting(false)
      setSubmitted(false)
      setError(null)
    }
  }, [isOpen])

  // ESC key to close
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) {
        onClose()
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [isOpen, onClose])

  if (!isOpen) return null

  const handleSubmit = async () => {
    setSubmitting(true)
    setError(null)

    try {
      const res = await submitCrowdReport(venueId, {
        level: crowdLevel,
        noiseLevel,
        hasOutlets,
        hasWifi,
        note: note.trim() || undefined,
      })

      setSubmitted(true)
      onSuccess({
        level: res.level,
        reportedAt: res.reportedAt,
      })

      setTimeout(() => {
        onClose()
      }, 1500)
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Failed to publish report'
      setError(message)
      setSubmitting(false)
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs animate-in fade-in duration-150"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/90 dark:border-slate-800 shadow-2xl overflow-hidden animate-in zoom-in-95 duration-200 font-sans"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Stepper Header */}
        <div className="px-5 py-3.5 border-b border-slate-100 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-850/80 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="p-1 rounded bg-amber-100 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300">
              <Award className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
            </div>
            <div>
              <h3 className="text-xs font-bold text-slate-800 dark:text-slate-100 leading-tight">
                {isRtl ? 'إشارة كشاف الإسكندرية' : 'Alexandria Scout Signal'}
              </h3>
              <p className="text-[10px] text-slate-400 font-mono truncate max-w-[200px]">
                {venueName}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {/* Progress indicators */}
            <div className="flex items-center gap-1">
              {[1, 2, 3].map((s) => (
                <span
                  key={s}
                  className={`h-1.5 rounded-full transition-all duration-300 ${
                    step === s ? 'bg-indigo-600 w-6' : step > s ? 'bg-indigo-300 dark:bg-indigo-700 w-2.5' : 'bg-slate-200 dark:bg-slate-700 w-2'
                  }`}
                />
              ))}
            </div>

            <button
              type="button"
              onClick={onClose}
              className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 p-1 rounded-lg transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Success Splash */}
        {submitted ? (
          <div className="p-8 text-center space-y-3 animate-in zoom-in-95 duration-200">
            <div className="w-14 h-14 mx-auto rounded-full bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800 flex items-center justify-center text-emerald-600 dark:text-emerald-400 shadow-xs">
              <CheckCircle2 className="w-8 h-8" />
            </div>
            <h4 className="text-base font-black text-slate-900 dark:text-slate-100">
              {t('reportSuccessTitle')}
            </h4>
            <p className="text-xs text-slate-500 dark:text-slate-400 max-w-xs mx-auto">
              {t('reportSuccessDesc')}
            </p>
          </div>
        ) : (
          <>
            {/* ── STEP 1: CROWD & SEATING ── */}
            {step === 1 && (
              <div className="p-5 sm:p-6 space-y-4">
                <div className="space-y-0.5">
                  <span className="text-[10px] font-mono font-bold text-indigo-600 dark:text-indigo-400 uppercase tracking-wider">
                    {isRtl ? 'الخطوة 1 من 3 · توفر الأماكن' : 'Step 1 of 3 · Seating Availability'}
                  </span>
                  <h4 className="font-black text-base text-slate-900 dark:text-slate-100">
                    {t('step1Heading')}
                  </h4>
                </div>

                <div className="space-y-2.5">
                  {[
                    { id: 'quiet', title: isRtl ? 'هادئ ومريح' : 'Quiet & Spacious', desc: isRtl ? 'طاولات فارغة كثيرة وسهولة في التركيز' : 'Plenty of free tables, easy to focus', icon: '🟢' },
                    { id: 'moderate', title: isRtl ? 'نشاط معتدل' : 'Comfortable Buzz', desc: isRtl ? 'أجواء حيوية ولا تزال بعض الأماكن متاحة' : 'Active vibe, still several spots open', icon: '🟡' },
                    { id: 'busy', title: isRtl ? 'مزدحم / لا توجد مقاعد' : 'Packed / Standing', desc: isRtl ? 'صعوبة في إيجاد مكان أو قائمة انتظار' : 'Hard to find a seat, line or waitlist', icon: '🔴' },
                  ].map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setCrowdLevel(item.id as 'quiet' | 'moderate' | 'busy')}
                      className={`w-full p-3 rounded-xl border text-start flex items-center justify-between transition-all cursor-pointer ${
                        crowdLevel === item.id
                          ? 'bg-indigo-50/90 dark:bg-indigo-950/60 border-indigo-400 dark:border-indigo-500 text-indigo-950 dark:text-indigo-200 font-bold shadow-2xs ring-1 ring-indigo-400/30'
                          : 'border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800/60 text-slate-700 dark:text-slate-300'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <span className="text-lg">{item.icon}</span>
                        <div>
                          <p className="text-xs font-bold leading-tight">{item.title}</p>
                          <p className="text-[11px] text-slate-500 dark:text-slate-400 font-normal mt-0.5">{item.desc}</p>
                        </div>
                      </div>
                      {crowdLevel === item.id && <CheckCircle2 className="w-4 h-4 text-indigo-600 dark:text-indigo-400 shrink-0" />}
                    </button>
                  ))}
                </div>

                <button
                  type="button"
                  onClick={() => setStep(2)}
                  className="w-full py-2.5 bg-indigo-700 hover:bg-indigo-800 text-white rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 shadow-2xs mt-4 transition-all cursor-pointer active:scale-98"
                >
                  <span>{isRtl ? 'التالي: الأجواء والمقابس' : 'Next: Vibe & Power'}</span>
                  <ChevronRight className="w-3.5 h-3.5 rtl:rotate-180" />
                </button>
              </div>
            )}

            {/* ── STEP 2: NOISE & AMENITIES ── */}
            {step === 2 && (
              <div className="p-5 sm:p-6 space-y-4">
                <div className="space-y-0.5">
                  <span className="text-[10px] font-mono font-bold text-indigo-600 dark:text-indigo-400 uppercase tracking-wider">
                    {isRtl ? 'الخطوة 2 من 3 · الأجواء والمميزات' : 'Step 2 of 3 · Vibe & Power'}
                  </span>
                  <h4 className="font-black text-base text-slate-900 dark:text-slate-100">
                    {t('step2Heading')}
                  </h4>
                </div>

                <div className="space-y-3.5">
                  {/* Noise 3-way toggle */}
                  <div>
                    <label className="text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5 block">
                      {isRtl ? 'مستوى الضوضاء المحيطة' : 'Ambient Noise Level'}
                    </label>
                    <div className="grid grid-cols-3 gap-2">
                      {[
                        { id: 'whisper', label: isRtl ? '🤫 هادئ' : '🤫 Silent' },
                        { id: 'normal', label: isRtl ? '💬 معتدل' : '💬 Normal' },
                        { id: 'loud', label: isRtl ? '📢 صاخب' : '📢 Loud' },
                      ].map((l) => (
                        <button
                          key={l.id}
                          type="button"
                          onClick={() => setNoiseLevel(l.id as 'whisper' | 'normal' | 'loud')}
                          className={`py-2 px-1 rounded-xl border text-xs font-bold transition-all cursor-pointer ${
                            noiseLevel === l.id
                              ? 'bg-indigo-50 dark:bg-indigo-950/60 border-indigo-400 dark:border-indigo-500 text-indigo-800 dark:text-indigo-200 shadow-2xs'
                              : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800/60'
                          }`}
                        >
                          {l.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Outlets & Wifi */}
                  <div className="grid grid-cols-2 gap-2.5 pt-1">
                    <button
                      type="button"
                      onClick={() => setHasOutlets(!hasOutlets)}
                      className={`p-3 rounded-xl border text-start transition-all cursor-pointer ${
                        hasOutlets
                          ? 'bg-amber-50/80 dark:bg-amber-950/50 border-amber-300 dark:border-amber-700 text-amber-950 dark:text-amber-200 font-bold'
                          : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800/60'
                      }`}
                    >
                      <Zap className="w-4 h-4 text-amber-500 mb-1.5" />
                      <p className="text-xs leading-tight">{isRtl ? 'مقابس الكهرباء' : 'Power Outlets'}</p>
                      <p className="text-[10px] text-slate-500 dark:text-slate-400 font-mono mt-0.5">
                        {hasOutlets ? (isRtl ? '✓ متوفرة' : '✓ Open outlets') : (isRtl ? '✕ غير متوفرة' : '✕ None free')}
                      </p>
                    </button>

                    <button
                      type="button"
                      onClick={() => setHasWifi(!hasWifi)}
                      className={`p-3 rounded-xl border text-start transition-all cursor-pointer ${
                        hasWifi
                          ? 'bg-emerald-50/80 dark:bg-emerald-950/50 border-emerald-300 dark:border-emerald-700 text-emerald-950 dark:text-emerald-200 font-bold'
                          : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800/60'
                      }`}
                    >
                      <Wifi className="w-4 h-4 text-emerald-500 mb-1.5" />
                      <p className="text-xs leading-tight">{isRtl ? 'سرعة الواي فاي' : 'Wi-Fi Speed'}</p>
                      <p className="text-[10px] text-slate-500 dark:text-slate-400 font-mono mt-0.5">
                        {hasWifi ? (isRtl ? '✓ اتصال سريع' : '✓ Fast connection') : (isRtl ? '✕ بطيء / معطل' : '✕ Slow / down')}
                      </p>
                    </button>
                  </div>
                </div>

                <div className="flex items-center gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setStep(1)}
                    className="px-3.5 py-2.5 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 rounded-xl text-xs font-bold flex items-center gap-1 transition-colors cursor-pointer"
                  >
                    <ChevronLeft className="w-3.5 h-3.5 rtl:rotate-180" />
                    <span>{t('backStep')}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setStep(3)}
                    className="flex-1 py-2.5 bg-indigo-700 hover:bg-indigo-800 text-white rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 shadow-2xs transition-all cursor-pointer active:scale-98"
                  >
                    <span>{isRtl ? 'التالي: نصيحة وإرسال' : 'Next: Tip & Review'}</span>
                    <ChevronRight className="w-3.5 h-3.5 rtl:rotate-180" />
                  </button>
                </div>
              </div>
            )}

            {/* ── STEP 3: TIP & PUBLISH ── */}
            {step === 3 && (
              <div className="p-5 sm:p-6 space-y-4">
                <div className="space-y-0.5">
                  <span className="text-[10px] font-mono font-bold text-indigo-600 dark:text-indigo-400 uppercase tracking-wider">
                    {isRtl ? 'الخطوة 3 من 3 · نصيحة الكشاف' : 'Step 3 of 3 · Final Check & Scout Tip'}
                  </span>
                  <h4 className="font-black text-base text-slate-900 dark:text-slate-100">
                    {t('step3Heading')}
                  </h4>
                </div>

                <textarea
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  rows={2}
                  placeholder={isRtl ? 'مثال: ركن هادئ في الدور العلوي، شرفة جميلة ومشمشة، قهوة ممتازة...' : 'e.g. Quiet upstairs corner, patio is windy today, great coffee...'}
                  className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-600/30 font-medium"
                />

                {/* Preset quick tag chips */}
                <div className="flex flex-wrap gap-1.5">
                  {(isRtl
                    ? ['مقابس متاحة', 'واي فاي سريع', 'دور علوي هادئ', 'تراس مشمس', 'موسيقى هادئة']
                    : ['Outlets free', 'Fast WiFi', 'Quiet upstairs', 'Sunny terrace', 'Good music']
                  ).map((tag) => (
                    <button
                      key={tag}
                      type="button"
                      onClick={() => setNote((prev) => (prev ? `${prev} · ${tag}` : tag))}
                      className="px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 hover:bg-indigo-50 dark:hover:bg-indigo-950 hover:text-indigo-700 dark:hover:text-indigo-300 text-slate-600 dark:text-slate-300 text-[11px] font-medium border border-slate-200/80 dark:border-slate-700 transition-colors"
                    >
                      + {tag}
                    </button>
                  ))}
                </div>

                {/* Scout reward callout */}
                <div className="p-3 rounded-xl bg-amber-50/80 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-900/60 flex items-center gap-2.5 text-xs text-amber-950 dark:text-amber-200">
                  <Sparkles className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0" />
                  <p className="text-[11px] leading-tight">
                    {isRtl
                      ? 'سيظهر تقريرك مع شارة "تقرير مستخدم" للأعضاء خلال الـ 45 دقيقة القادمة.'
                      : 'Your report marks this venue with a User-reported badge for the next 45 minutes.'}
                  </p>
                </div>

                {error && (
                  <div className="p-2.5 rounded-lg bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-800 text-xs text-rose-700 dark:text-rose-300 font-medium">
                    {error}
                  </div>
                )}

                <div className="flex items-center gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setStep(2)}
                    disabled={submitting}
                    className="px-3.5 py-2.5 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 rounded-xl text-xs font-bold flex items-center gap-1 transition-colors cursor-pointer"
                  >
                    <ChevronLeft className="w-3.5 h-3.5 rtl:rotate-180" />
                    <span>{t('backStep')}</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleSubmit}
                    disabled={submitting}
                    className="flex-1 py-2.5 bg-indigo-700 hover:bg-indigo-800 text-white rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 shadow-2xs transition-all cursor-pointer active:scale-98 disabled:opacity-60"
                  >
                    {submitting ? (
                      <>
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        <span>{isRtl ? 'جاري نشر التقرير...' : 'Publishing Signal...'}</span>
                      </>
                    ) : (
                      <>
                        <Send className="w-3.5 h-3.5 rtl:rotate-180" />
                        <span>{isRtl ? 'نشر الإشارة المباشرة' : 'Publish Live Signal'}</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  )
}
