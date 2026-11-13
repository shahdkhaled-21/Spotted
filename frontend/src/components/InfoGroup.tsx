import type { ReactNode } from 'react'
import type { Provenanced } from '../types/venue'
import DataQualityBadge from './DataQualityBadge'

interface Props<T> {
  title: string
  group: Provenanced<T>
  // How to show the value. It is only called when there IS a value.
  render: (value: T) => ReactNode
}

// A titled profile section with its data-quality badge.
// With no data it shows "Not available" and never an empty or guessed value.
export default function InfoGroup<T>({ title, group, render }: Props<T>) {
  return (
    <section className="border-t border-gray-200 py-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-lg font-bold">{title}</h2>
        <DataQualityBadge
          label={group.quality}
          updatedAt={group.updatedAt}
          sourceNote={group.sourceNote}
        />
      </div>
      <div className="mt-1 text-gray-800">
        {group.value !== null ? render(group.value) : <p>Not available</p>}
      </div>
    </section>
  )
}