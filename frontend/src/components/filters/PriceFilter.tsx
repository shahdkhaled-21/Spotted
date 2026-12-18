import { PRICE_LEVELS, describePrice, nextPriceRange, priceSpendText, type PriceFilterValue } from './priceLevels'
import { focusRing, legendClass, toggleButtonClass } from './styles'
import { useThemeLanguage } from '../../context/themeLanguageState'

interface Props extends PriceFilterValue {
  /** A cleared filter is sent as undefined for BOTH keys. */
  onChange: (next: PriceFilterValue) => void
}

export default function PriceFilter({ priceMin, priceMax, onChange }: Props) {
  const { t, language } = useThemeLanguage()
  return (
    <fieldset className="m-0 border-0 p-0">
      <legend className={legendClass}>{t('price')}</legend>
      <div className="grid grid-cols-2 gap-2">
        {PRICE_LEVELS.map(({ level }) => {
          const selected = priceMin !== undefined && priceMax !== undefined && level >= priceMin && level <= priceMax
          const spend = priceSpendText(level, language)
          return (
            <button
              key={level}
              type="button"
              aria-pressed={selected}
              aria-label={`${t('priceLevelLabel')} ${level}, ${spend}`}
              onClick={() => onChange(nextPriceRange(level, priceMin, priceMax))}
              className={`${toggleButtonClass(selected)} ${focusRing}`}
            >
              {selected && <span aria-hidden="true">✓</span>}
              {spend}
            </button>
          )
        })}
      </div>
      <p className="mt-2 text-xs text-slate-600 dark:text-slate-400" aria-live="polite">
        {describePrice(priceMin, priceMax, language)}
      </p>
    </fieldset>
  )
}
