import { Sun, Moon, Globe } from 'lucide-react'
import { useThemeLanguage } from '../context/ThemeLanguageContext'

export default function FloatingAmbientDock() {
  const { toggleTheme, language, toggleLanguage, isDark, isRtl } = useThemeLanguage()

  return (
    <aside
      aria-label={isRtl ? 'إعدادات المظهر واللغة' : 'Appearance and Language Settings'}
      className="fixed bottom-5 end-5 z-40 flex items-center gap-1.5 p-1 rounded-full border shadow-xl bg-slate-900/90 dark:bg-slate-800/95 text-white backdrop-blur-md border-slate-700/70 hover:border-indigo-500/80 transition-all duration-200 select-none hover:shadow-indigo-500/10 group"
    >
      {/* Language Toggle */}
      <button
        type="button"
        onClick={toggleLanguage}
        title={isRtl ? 'التبديل إلى الإنجليزية (Switch to English)' : 'Switch to Arabic (التبديل إلى العربية)'}
        className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold font-mono hover:bg-white/15 active:scale-95 transition-all cursor-pointer"
      >
        <Globe className="w-3.5 h-3.5 text-indigo-400" />
        <span>{language === 'en' ? 'عربي' : 'EN'}</span>
      </button>

      {/* Subtle Divider */}
      <div className="w-px h-4 bg-slate-700 dark:bg-slate-600" />

      {/* Theme Toggle */}
      <button
        type="button"
        onClick={toggleTheme}
        title={isDark ? (isRtl ? 'التبديل إلى الوضع النهاري' : 'Switch to Light Mode') : (isRtl ? 'التبديل إلى الوضع الليلي' : 'Switch to Dark Mode')}
        className="p-1.5 rounded-full hover:bg-white/15 active:scale-95 text-amber-400 dark:text-amber-300 transition-all cursor-pointer"
      >
        {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4 text-indigo-200" />}
      </button>
    </aside>
  )
}
