import { Link } from 'react-router-dom'
import { Mail } from 'lucide-react'
import { useThemeLanguage } from '../context/themeLanguageState'

const CONTACT_EMAIL = 'spottedapp247@gmail.com'

const linkClass =
  'inline-flex min-h-[44px] items-center text-sm font-semibold text-indigo-700 hover:text-indigo-900 dark:text-indigo-300 dark:hover:text-indigo-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 rounded-md'

export default function Footer() {
  const { t } = useThemeLanguage()

  const addVenueHref = `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(
    t('footerAddVenueSubject'),
  )}&body=${encodeURIComponent(t('footerAddVenueBody'))}`

  return (
    <footer className="mt-16 border-t border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
      <div className="mx-auto grid max-w-7xl gap-8 px-5 py-10 md:grid-cols-3">
        {/* Brand */}
        <div className="space-y-2">
          <p className="font-mono text-xl font-black tracking-tight text-slate-950 dark:text-white">
            Spotted<span className="text-indigo-600 dark:text-indigo-400">.</span>
          </p>
          <p className="text-sm text-slate-600 dark:text-slate-400">{t('footerTagline')}</p>
        </div>

        {/* Quick links */}
        <nav aria-label={t('footerLinks')}>
          <h2 className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">
            {t('footerLinks')}
          </h2>
          <ul className="mt-1">
            <li>
              <Link to="/" className={linkClass}>{t('explore')}</Link>
            </li>
            <li>
              <Link to="/compare" className={linkClass}>{t('compare')}</Link>
            </li>
            <li>
              <Link to="/saved" className={linkClass}>{t('saved')}</Link>
            </li>
          </ul>
        </nav>

        {/* Contact + add your venue */}
        <div className="space-y-5">
          <div>
            <h2 className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">
              {t('footerContact')}
            </h2>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">{t('footerContactText')}</p>
            <a href={`mailto:${CONTACT_EMAIL}`} className={`${linkClass} gap-1.5 break-all`}>
              <Mail className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span dir="ltr">{CONTACT_EMAIL}</span>
            </a>
          </div>

          <div>
            <h2 className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">
              {t('footerOwnVenue')}
            </h2>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">{t('footerOwnVenueText')}</p>
            <a
              href={addVenueHref}
              className="mt-2 inline-flex min-h-[44px] items-center rounded-lg bg-indigo-700 px-4 text-sm font-bold text-white transition-colors hover:bg-indigo-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600"
            >
              {t('footerAddVenue')}
            </a>
          </div>
        </div>
      </div>

      <div className="border-t border-slate-200 dark:border-slate-800">
        <div className="mx-auto flex max-w-7xl flex-col gap-1 px-5 py-4 text-xs text-slate-600 dark:text-slate-400 sm:flex-row sm:items-center sm:justify-between">
          <span>© 2026 Spotted</span>
          <span>{t('footerCourse')}</span>
        </div>
      </div>
    </footer>
  )
}
