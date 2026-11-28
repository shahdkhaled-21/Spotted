import { useCallback, useEffect, useState, type ReactNode } from 'react'
import { TRANSLATIONS, type Language, type Theme, type TranslationKey } from './translations'
import { ThemeLanguageContext } from './themeLanguageState'

export function ThemeLanguageProvider({ children }: { children: ReactNode }) {
  const [theme, setThemeState] = useState<Theme>(() => {
    try {
      const saved = localStorage.getItem('spotted_theme')
      if (saved === 'dark' || saved === 'light') return saved
    } catch {
      // ignore
    }
    return 'light'
  })

  const [language, setLanguageState] = useState<Language>(() => {
    try {
      const saved = localStorage.getItem('spotted_lang')
      if (saved === 'ar' || saved === 'en') return saved
    } catch {
      // ignore
    }
    return 'en'
  })

  // Synchronize DOM classes and attributes
  useEffect(() => {
    const root = document.documentElement
    if (theme === 'dark') {
      root.classList.add('dark')
    } else {
      root.classList.remove('dark')
    }
    try {
      localStorage.setItem('spotted_theme', theme)
    } catch {
      // ignore
    }
    window.dispatchEvent(new Event('theme-changed'))
  }, [theme])

  useEffect(() => {
    const root = document.documentElement
    root.setAttribute('lang', language)
    root.setAttribute('dir', language === 'ar' ? 'rtl' : 'ltr')
    try {
      localStorage.setItem('spotted_lang', language)
    } catch {
      // ignore
    }
    window.dispatchEvent(new Event('language-changed'))
  }, [language])

  const setTheme = useCallback((nextTheme: Theme) => setThemeState(nextTheme), [])
  const toggleTheme = useCallback(() => setThemeState((prev) => (prev === 'light' ? 'dark' : 'light')), [])

  const setLanguage = useCallback((nextLang: Language) => setLanguageState(nextLang), [])
  const toggleLanguage = useCallback(() => setLanguageState((prev) => (prev === 'en' ? 'ar' : 'en')), [])

  const t = useCallback(
    (key: TranslationKey): string => {
      const dict = TRANSLATIONS[language] || TRANSLATIONS['en']
      return dict[key] || TRANSLATIONS['en'][key] || key
    },
    [language],
  )

  return (
    <ThemeLanguageContext.Provider
      value={{
        theme,
        setTheme,
        toggleTheme,
        language,
        setLanguage,
        toggleLanguage,
        isRtl: language === 'ar',
        isDark: theme === 'dark',
        t,
      }}
    >
      {children}
    </ThemeLanguageContext.Provider>
  )
}
