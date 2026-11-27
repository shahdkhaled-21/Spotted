import { getCategories } from '../../api/venues'
import ListStatus from './ListStatus'
import { useNamedList } from './useNamedList'
import { legendClass, toggleButtonClass } from './styles'

interface Props {
  selected: string[]
  onChange: (next: string[]) => void
}

// Category pills from GET /categories. A venue matches if it is in ANY selected category (FR-4).
export default function CategoryFilter({ selected, onChange }: Props) {
  const { names, status, message, retry } = useNamedList(getCategories)
  const toggle = (name: string) =>
    onChange(selected.includes(name) ? selected.filter((c) => c !== name) : [...selected, name])

  return (
    <fieldset className="m-0 border-0 p-0">
      <legend className={legendClass}>Category</legend>
      <ListStatus status={status} message={message} noun="categories" onRetry={retry} />
      <div className="flex flex-wrap gap-2">
        {names.map((name) => {
          const on = selected.includes(name)
          return (
            <button key={name} type="button" aria-pressed={on} onClick={() => toggle(name)} className={toggleButtonClass(on)}>
              {on && <span aria-hidden="true">✓</span>}
              {name}
            </button>
          )
        })}
      </div>
    </fieldset>
  )
}
