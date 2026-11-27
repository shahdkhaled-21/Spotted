import { PRICE_LEVELS, describePrice, nextPriceRange, type PriceFilterValue } from './priceLevels'
import { focusRing, legendClass, toggleButtonClass } from './styles'

interface Props extends PriceFilterValue {
  /** A cleared filter is sent as undefined for BOTH keys. */
  onChange: (next: PriceFilterValue) => void
}

export default function PriceFilter({ priceMin, priceMax, onChange }: Props) {
  return (
    <fieldset className="m-0 border-0 p-0">
      <legend className={legendClass}>Price</legend>
      <div className="grid grid-cols-4 gap-2">
        {PRICE_LEVELS.map(({ level, symbol, spend }) => {
          const selected = priceMin !== undefined && priceMax !== undefined && level >= priceMin && level <= priceMax
          return (
            <button
              key={level}
              type="button"
              aria-pressed={selected}
              aria-label={`Price level ${level}, ${spend}`}
              onClick={() => onChange(nextPriceRange(level, priceMin, priceMax))}
              className={`${toggleButtonClass(selected)} ${focusRing}`}
            >
              {selected && <span aria-hidden="true">✓</span>}
              {symbol}
            </button>
          )
        })}
      </div>
      <p className="mt-2 text-xs text-slate-600 dark:text-slate-400" aria-live="polite">
        {describePrice(priceMin, priceMax)}
      </p>
    </fieldset>
  )
}
