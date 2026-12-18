import { focusRing, legendClass } from './styles'
import { useThemeLanguage } from '../../context/themeLanguageState'

interface Props {
  value?: number // km; undefined = no distance limit
  enabled: boolean // false when there is no reference point
  referenceLabel?: string
  onToggle: (on: boolean) => void
  onChange: (km: number) => void
}

// Distance limit, 1 to 10 km (FR-6). Disabled, with a reason, when no reference point exists.
export default function DistanceFilter({ value, enabled, referenceLabel, onToggle, onChange }: Props) {
  const { t } = useThemeLanguage()
  const on = value !== undefined
  return (
    <fieldset className="m-0 border-0 p-0" disabled={!enabled}>
      <legend className={legendClass}>{t('filterDistance')}</legend>
      <label className="flex min-h-[44px] cursor-pointer items-center gap-3 text-xs font-semibold text-slate-800 dark:text-slate-200">
        <input
          type="checkbox"
          checked={on}
          onChange={(e) => onToggle(e.target.checked)}
          className={`h-5 w-5 cursor-pointer accent-indigo-700 ${focusRing}`}
        />
        {t('limitDistance')}
        {referenceLabel ? ` ${t('fromWord')} ${referenceLabel}` : ''}
      </label>

      {on && (
        <div className="mt-1">
          <label htmlFor="distance-km" className="text-xs font-semibold text-slate-800 dark:text-slate-200">
            {t('withinKm')} {value} {t('kmUnit')}
          </label>
          <input
            id="distance-km"
            type="range"
            min={1}
            max={10}
            step={1}
            value={value}
            onChange={(e) => onChange(Number(e.target.value))}
            className={`h-11 w-full cursor-pointer accent-indigo-700 ${focusRing}`}
          />
          <div className="flex justify-between text-xs text-slate-600 dark:text-slate-400" aria-hidden="true">
            <span>1 {t('kmUnit')}</span>
            <span>10 {t('kmUnit')}</span>
          </div>
        </div>
      )}

      {!enabled && (
        <p className="text-xs text-slate-600 dark:text-slate-400">{t('distanceNeedsLocation')}</p>
      )}
    </fieldset>
  )
}
