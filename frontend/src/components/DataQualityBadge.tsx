import { useState } from 'react'
import type { DataQualityLabel } from '../types/venue'
import { formatDate, formatRelative } from '../utils/time'
import { LABEL_STYLES } from './dataQualityConfig'
import { useThemeLanguage } from '../context/themeLanguageState'

const ARABIC_LABELS: Record<DataQualityLabel, { text: string; explanation: string }> = {
  verified: {
    text: 'موثّق',
    explanation: 'تم التحقق من هذه البيانات شخصياً أو من مصدر رسمي.',
  },
  estimated: {
    text: 'تقديري',
    explanation: 'بيانات تقريبية مستندة إلى معلومات عامة وقد تحتمل الخطأ.',
  },
  user_reported: {
    text: 'تقرير مستخدم',
    explanation: 'تم الإبلاغ عنها بواسطة أحد أعضاء المجتمع ولم تُراجع بعد.',
  },
  simulated: {
    text: 'تجريبي',
    explanation: 'بيانات تجريبية لأغراض التطوير والاختبار.',
  },
  unavailable: {
    text: 'غير متوفر',
    explanation: 'لا تتوفر معلومات موثوقة حالياً، ونفضل عدم التخمين.',
  },
}

interface Props {
  label: DataQualityLabel
  updatedAt?: string | null
  sourceNote?: string | null
  size?: 'full' | 'compact' | 'mini' // full = profile, compact = list cards, mini = compare page
}

export default function DataQualityBadge({
  label,
  updatedAt = null,
  sourceNote = null,
  size = 'full',
}: Props) {
  const { isRtl } = useThemeLanguage()
  const [open, setOpen] = useState(false)
  const style = LABEL_STYLES[label]
  const badgeText = isRtl ? ARABIC_LABELS[label].text : style.text
  const explanationText = isRtl ? ARABIC_LABELS[label].explanation : style.explanation
  const isMini = size === 'mini'

  // Only the full badge shows a time, and never for "simulated" or "unavailable".
  // User reports show how long ago ("25 min ago"), everything else shows a date.
  let when: string | null = null
  if (size === 'full' && updatedAt && label !== 'unavailable' && label !== 'simulated') {
    when = label === 'user_reported' ? formatRelative(updatedAt) : formatDate(updatedAt)
  }

  return (
    <span className="relative inline-block" onKeyDown={(e) => e.key === 'Escape' && setOpen(false)}>
      <button
        type="button"
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
        className="inline-flex items-center justify-center rounded-full focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 transition-transform active:scale-95 cursor-pointer"
      >
        <span
          className={`inline-flex items-center rounded-full border font-semibold ${
            isMini ? 'gap-1 px-1.5 py-0 text-[10px] leading-4' : 'gap-1.5 px-2.5 py-0.5 text-xs'
          } ${style.badgeClass}`}
        >
          <span className={`${isMini ? 'w-1 h-1' : 'w-1.5 h-1.5'} rounded-full ${style.dotClass}`} aria-hidden="true" />
          <span>{badgeText}</span>
          {when && <span className="font-normal opacity-80"> · {when}</span>}
        </span>
      </button>

      {open && (
        <div
          role="dialog"
          aria-label={`About the ${badgeText} label`}
          className="absolute end-0 sm:start-0 sm:end-auto top-full z-50 mt-1.5 w-64 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-3.5 text-start text-xs text-slate-800 dark:text-slate-200 shadow-xl"
        >
          <div className="flex items-center gap-1.5 font-bold text-slate-900 dark:text-slate-100 mb-1">
            <span className={`w-2 h-2 rounded-full ${style.dotClass}`} />
            <span>{isRtl ? `جودة البيانات: ${badgeText}` : `${badgeText} Quality`}</span>
          </div>
          <p className="leading-relaxed text-slate-600 dark:text-slate-300">{explanationText}</p>
          {sourceNote && (
            <p className="mt-2 pt-2 border-t border-slate-100 dark:border-slate-800 text-slate-500 dark:text-slate-400 font-mono text-[11px]">
              {isRtl ? 'المصدر:' : 'Source:'} {sourceNote}
            </p>
          )}
          {updatedAt && label !== 'unavailable' && (
            <p className="mt-1 text-slate-400 dark:text-slate-500 font-mono text-[11px]">
              {isRtl ? 'تم التحديث في' : 'Updated'} {formatDate(updatedAt)}
            </p>
          )}
        </div>
      )}
    </span>
  )
}