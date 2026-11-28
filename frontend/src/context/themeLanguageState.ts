import { createContext, useContext } from 'react'
import type { Language, Theme, TranslationKey } from './translations'

export interface ThemeLanguageContextType {
  theme: Theme
  setTheme: (t: Theme) => void
  toggleTheme: () => void
  language: Language
  setLanguage: (l: Language) => void
  toggleLanguage: () => void
  isRtl: boolean
  isDark: boolean
  t: (key: TranslationKey) => string
}

export const ThemeLanguageContext = createContext<ThemeLanguageContextType | null>(null)

export function useThemeLanguage() {
  const ctx = useContext(ThemeLanguageContext)
  if (!ctx) {
    throw new Error('useThemeLanguage must be used within a ThemeLanguageProvider')
  }
  return ctx
}
