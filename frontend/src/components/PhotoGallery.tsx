import { useState } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'

type Photo = { url: string; alt: string }

const arrow =
  'absolute top-1/2 z-10 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-black/60 text-white hover:bg-black/80 cursor-pointer'

/** Shows one photo at a time, with arrows and thumbnails for the rest. Fills its parent. */
export default function PhotoGallery({ photos }: { photos: Photo[] }) {
  const [selected, setSelected] = useState(0)
  const index = selected < photos.length ? selected : 0
  const photo = photos[index]
  if (!photo) return null

  const step = (by: number) => setSelected((index + by + photos.length) % photos.length)

  return (
    <div dir="ltr" className="relative h-full min-h-64 w-full">
      <img src={photo.url} alt={photo.alt} className="absolute inset-0 h-full w-full object-cover" />
      {photos.length > 1 && (
        <>
          <button type="button" aria-label="Previous photo" onClick={() => step(-1)} className={`${arrow} left-2`}>
            <ChevronLeft className="h-6 w-6" aria-hidden="true" />
          </button>
          <button type="button" aria-label="Next photo" onClick={() => step(1)} className={`${arrow} right-2`}>
            <ChevronRight className="h-6 w-6" aria-hidden="true" />
          </button>
          <div className="absolute inset-x-0 bottom-0 z-10 flex gap-2 overflow-x-auto bg-black/50 p-2">
            {photos.map((item, i) => (
              <button
                key={item.url}
                type="button"
                aria-label={`Photo ${i + 1} of ${photos.length}`}
                aria-current={i === index}
                onClick={() => setSelected(i)}
                className={`h-12 w-16 shrink-0 overflow-hidden rounded-md border-2 cursor-pointer ${i === index ? 'border-white' : 'border-transparent opacity-70'}`}
              >
                <img src={item.url} alt="" loading="lazy" className="h-full w-full object-cover" />
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  )
}
