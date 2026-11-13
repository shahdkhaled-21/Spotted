import { BadgeCheck, CircleSlash, FlaskConical, User } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import type { DataQualityLabel } from '../types/venue'

interface LabelStyle {
  text: string // display text
  icon: LucideIcon | null // null means the badge shows the "≈" symbol instead
  classes: string // Tailwind colours (text on light background)
  explanation: string // one sentence shown in the popover
}

// Single source of truth for how each data-quality label looks.
// Class names are written out in full so Tailwind can find them.
export const LABEL_STYLES: Record<DataQualityLabel, LabelStyle> = {
  verified: {
    text: 'Verified',
    icon: BadgeCheck,
    classes: 'bg-green-100 text-green-800',
    explanation: 'The team checked this information in person or against an official source.',
  },
  estimated: {
    text: 'Estimated',
    icon: null,
    classes: 'bg-amber-100 text-amber-900',
    explanation: 'This is an approximation based on public information and may be off.',
  },
  user_reported: {
    text: 'User-reported',
    icon: User,
    classes: 'bg-blue-100 text-blue-800',
    explanation: 'This was reported by a Spotted user and has not been checked by the team.',
  },
  simulated: {
    text: 'Simulated',
    icon: FlaskConical,
    classes: 'bg-purple-100 text-purple-800',
    explanation: 'This is placeholder data used for development and is not real.',
  },
  unavailable: {
    text: 'Not available',
    icon: CircleSlash,
    classes: 'bg-gray-100 text-gray-700',
    explanation: 'We have no reliable information for this, so we show nothing rather than guess.',
  },
}