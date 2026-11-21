import { BadgeCheck, CircleSlash, FlaskConical, User } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import type { DataQualityLabel } from '../types/venue'

interface LabelStyle {
  text: string
  icon: LucideIcon | null
  badgeClass: string
  dotClass: string
  explanation: string
}

// Single source of truth for Option A (Pill + Dot) styling
export const LABEL_STYLES: Record<DataQualityLabel, LabelStyle> = {
  verified: {
    text: 'Verified',
    icon: BadgeCheck,
    badgeClass: 'bg-emerald-50 text-emerald-800 border-emerald-200/80',
    dotClass: 'bg-emerald-500',
    explanation: 'The team checked this information in person or against an official source.',
  },
  estimated: {
    text: 'Estimated',
    icon: null,
    badgeClass: 'bg-sky-50 text-sky-800 border-sky-200/80',
    dotClass: 'bg-sky-400',
    explanation: 'This is an approximation based on public information and may be off.',
  },
  user_reported: {
    text: 'User-reported',
    icon: User,
    badgeClass: 'bg-violet-50 text-violet-800 border-violet-200/80',
    dotClass: 'bg-violet-500',
    explanation: 'This was reported by a Spotted user and has not been checked by the team.',
  },
  simulated: {
    text: 'Simulated',
    icon: FlaskConical,
    badgeClass: 'bg-amber-50 text-amber-800 border-amber-200/80',
    dotClass: 'bg-amber-400',
    explanation: 'This is placeholder data used for development and is not real.',
  },
  unavailable: {
    text: 'Not available',
    icon: CircleSlash,
    badgeClass: 'bg-slate-100 text-slate-600 border-slate-200/80',
    dotClass: 'bg-slate-400',
    explanation: 'We have no reliable information for this, so we show nothing rather than guess.',
  },
}
