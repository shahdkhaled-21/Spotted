import { getAmenities } from '../../api/venues'
import ListStatus from './ListStatus'
import { useNamedList } from './useNamedList'
import { focusRing, legendClass } from './styles'
import { useThemeLanguage } from '../../context/themeLanguageState'
import { translateAmenity } from '../../context/translations'

interface Props {
  selected: string[]
  onChange: (next: string[]) => void
}

// Amenity checkboxes from GET /amenities. A venue must have ALL selected ones (FR-8).
export default function AmenityFilter({ selected, onChange }: Props) {
  const { t, language } = useThemeLanguage()
  const { names, status, message, retry } = useNamedList(getAmenities)
  const toggle = (name: string) =>
    onChange(selected.includes(name) ? selected.filter((a) => a !== name) : [...selected, name])

  return (
    <fieldset className="m-0 border-0 p-0">
      <legend className={legendClass}>{t('filterAmenities')}</legend>
      <p className="mb-1 text-xs text-slate-600 dark:text-slate-400">{t('amenitiesHint')}</p>
      <ListStatus status={status} message={message} noun="amenities" onRetry={retry} />
      <ul className="m-0 list-none p-0">
        {names.map((name) => (
          <li key={name}>
            <label className="flex min-h-[44px] cursor-pointer items-center gap-3 text-xs font-semibold text-slate-800 dark:text-slate-200">
              <input
                type="checkbox"
                checked={selected.includes(name)}
                onChange={() => toggle(name)}
                className={`h-5 w-5 cursor-pointer accent-indigo-700 ${focusRing}`}
              />
              {translateAmenity(name, language)}
            </label>
          </li>
        ))}
      </ul>
    </fieldset>
  )
}
