import { useState, useRef, useEffect } from 'react'
import { Link, NavLink, useNavigate } from 'react-router-dom'
import { Compass, Scale, Bookmark, MapPin, Loader2, ChevronDown, Check, RotateCcw, Navigation, LogOut, User } from 'lucide-react'
import { useUserLocation, ALEXANDRIA_DISTRICTS } from '../hooks/useUserLocation'
import { getSavedIds } from '../utils/savedStorage'
import { useAuth } from '../auth/useAuth'
import { useThemeLanguage } from '../context/themeLanguageState'
import { translateDistrict } from '../context/translations'

const NAV_LINKS = [
  { to: '/',        key: 'explore' as const, icon: Compass  },
  { to: '/compare', key: 'compare' as const, icon: Scale    },
  { to: '/saved',   key: 'saved'   as const, icon: Bookmark },
] as const

export default function AppHeader() {
  const navigate = useNavigate()
  const userLoc = useUserLocation()
  const { t, language, isRtl } = useThemeLanguage()
  const [dropdownOpen, setDropdownOpen] = useState(false)
  const [savedCount, setSavedCount] = useState(() => getSavedIds().length)
  const { user: currentUser, logout } = useAuth()
  const [userMenuOpen, setUserMenuOpen] = useState(false)
  const menuRef = useRef<HTMLDivElement>(null)
  const userMenuRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const handleSavedChange = () => setSavedCount(getSavedIds().length)
    window.addEventListener('saved-updated', handleSavedChange)
    return () => window.removeEventListener('saved-updated', handleSavedChange)
  }, [])

  // Close dropdown on outside click
  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setDropdownOpen(false)
      }
      if (userMenuRef.current && !userMenuRef.current.contains(e.target as Node)) {
        setUserMenuOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  return (
    <header className="sticky top-0 z-50 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 shadow-xs transition-colors">
      <div className="max-w-7xl mx-auto px-5 py-2.5 flex flex-wrap items-center justify-between gap-x-3 gap-y-2">

        {/* LEFT — Monospace brand + Dynamic Real-time Location Badge */}
        <div className="flex items-center gap-4">
          <NavLink to="/" className="flex items-center gap-1.5">
            <span className="text-xl font-black tracking-tight text-slate-950 dark:text-white font-mono">
              Spotted<span className="text-indigo-600 dark:text-indigo-400">.</span>
            </span>
          </NavLink>

          {/* Dynamic / Changeable Location Dropdown */}
          <div className="relative" ref={menuRef}>
            <button
              type="button"
              onClick={() => setDropdownOpen((o) => !o)}
              title={t('setYourLocation')}
              className="hidden sm:inline-flex items-center gap-1.5 text-[11px] font-mono bg-slate-100/90 dark:bg-slate-800/90 hover:bg-slate-200/80 dark:hover:bg-slate-700/80 px-2.5 py-1 rounded-md border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-200 select-none transition-all cursor-pointer group"
            >
              {userLoc.loading ? (
                <Loader2 className="w-3 h-3 text-indigo-600 dark:text-indigo-400 animate-spin" />
              ) : (
                <MapPin className="w-3 h-3 text-indigo-700 dark:text-indigo-400" />
              )}
              <span className="font-semibold">
                {isRtl ? 'الإسكندرية' : userLoc.city} · {translateDistrict(userLoc.district ?? '', language)}
              </span>
              <ChevronDown className={`w-3 h-3 text-slate-400 dark:text-slate-500 group-hover:text-slate-700 dark:group-hover:text-slate-300 transition-transform ${dropdownOpen ? 'rotate-180' : ''}`} />
            </button>

            {/* Dropdown Menu */}
            {dropdownOpen && (
              <div className="absolute start-0 top-full mt-2 w-64 bg-white dark:bg-slate-900 rounded-xl shadow-xl border border-slate-200 dark:border-slate-800 p-2 z-50 animate-in fade-in zoom-in-95 duration-100 font-sans">
                <div className="px-2.5 py-1.5 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
                  <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">
                    {t('setYourLocation')}
                  </span>
                  {userLoc.isManual && (
                    <button
                      onClick={() => {
                        userLoc.resetToGPS()
                        setDropdownOpen(false)
                      }}
                      className="text-[10px] font-mono font-bold text-indigo-600 dark:text-indigo-400 hover:text-indigo-800 dark:hover:text-indigo-300 flex items-center gap-0.5 cursor-pointer"
                    >
                      <RotateCcw className="w-2.5 h-2.5" />
                      {t('detectMyLocation')}
                    </button>
                  )}
                </div>

                <div className="max-h-60 overflow-y-auto divide-y divide-slate-50 dark:divide-slate-800 py-1">
                  {/* Current Location (GPS) option */}
                  <button
                    onClick={() => {
                      userLoc.resetToGPS()
                      setDropdownOpen(false)
                    }}
                    className={`w-full text-start px-2.5 py-2 rounded-lg text-xs flex items-center justify-between transition-colors cursor-pointer ${
                      !userLoc.isManual
                        ? 'bg-indigo-50 dark:bg-indigo-950/80 text-indigo-900 dark:text-indigo-300 font-bold'
                        : 'text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <Navigation className="w-3 h-3 text-indigo-600 dark:text-indigo-400 shrink-0" />
                      <div>
                        <p className="font-semibold text-xs leading-none">{t('detectMyLocation')}</p>
                        <p className="text-[10px] text-slate-400 dark:text-slate-500 font-mono mt-0.5">{t('useGpsPrompt')}</p>
                      </div>
                    </div>
                    {!userLoc.isManual && <Check className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" />}
                  </button>

                  {ALEXANDRIA_DISTRICTS.map((d) => {
                    const isSelected = userLoc.district === d.district
                    return (
                      <button
                        key={d.district}
                        onClick={() => {
                          userLoc.setCustomLocation(d)
                          setDropdownOpen(false)
                        }}
                        className={`w-full text-start px-2.5 py-2 rounded-lg text-xs flex items-center justify-between transition-colors cursor-pointer ${
                          isSelected
                            ? 'bg-indigo-50 dark:bg-indigo-950/80 text-indigo-900 dark:text-indigo-300 font-bold'
                            : 'text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'
                        }`}
                      >
                        <div>
                          <p className="font-semibold text-xs leading-none">{translateDistrict(d.district, language)}</p>
                          <p className="text-[10px] text-slate-400 dark:text-slate-500 font-mono mt-0.5">{t('alexandriaEgypt')}</p>
                        </div>
                        {isSelected && <Check className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" />}
                      </button>
                    )
                  })}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* MIDDLE — Icon-labeled nav tabs */}
        <nav aria-label="Main navigation" className="flex flex-wrap items-center gap-1">
          {NAV_LINKS.map(({ to, key, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              end={to === '/'}
              className={({ isActive }) =>
                `flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-bold transition-all ${
                  isActive
                    ? 'bg-indigo-50 dark:bg-indigo-950/80 text-indigo-800 dark:text-indigo-300 shadow-2xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-950 dark:hover:text-white hover:bg-slate-50 dark:hover:bg-slate-800'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  <Icon className={`w-3.5 h-3.5 ${isActive ? 'text-indigo-600 dark:text-indigo-400' : 'text-slate-500 dark:text-slate-400'}`} />
                  <span>{t(key)}</span>
                  {key === 'saved' && savedCount > 0 && (
                    <span className="text-[10px] font-mono font-bold bg-indigo-100 dark:bg-indigo-900 text-indigo-700 dark:text-indigo-300 px-1.5 py-0.2 rounded-full leading-tight">
                      {savedCount}
                    </span>
                  )}
                </>
              )}
            </NavLink>
          ))}
        </nav>

        {/* RIGHT — User profile / Sign out if logged in, else Sign in + Create account */}
        {currentUser ? (
          <div className="relative" ref={userMenuRef}>
            <button
              type="button"
              onClick={() => setUserMenuOpen((o) => !o)}
              className="flex items-center gap-2 p-1 ps-2.5 bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700 rounded-full transition-colors cursor-pointer group"
            >
              <span className="text-xs font-bold text-slate-800 dark:text-slate-200 max-w-[120px] truncate hidden sm:inline">
                {currentUser.name}
              </span>
              <span className="w-7 h-7 rounded-full bg-indigo-600 text-white font-bold text-xs flex items-center justify-center shadow-2xs">
                {currentUser.name.charAt(0).toUpperCase()}
              </span>
            </button>

            {userMenuOpen && (
              <div className="absolute end-0 top-full mt-2 w-48 bg-white dark:bg-slate-900 rounded-xl shadow-xl border border-slate-200 dark:border-slate-800 p-2 z-50 animate-in fade-in zoom-in-95 duration-100 font-sans">
                <div className="px-2.5 py-1.5 border-b border-slate-100 dark:border-slate-800 mb-1">
                  <p className="text-xs font-bold text-slate-900 dark:text-slate-100 truncate">{currentUser.name}</p>
                  <p className="text-[10px] text-slate-400 dark:text-slate-500 font-mono truncate">{currentUser.email}</p>
                </div>

                <Link
                  to="/profile"
                  onClick={() => setUserMenuOpen(false)}
                  className="w-full text-start px-2.5 py-1.5 rounded-lg text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center gap-1.5 transition-colors mb-1"
                >
                  <User className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" />
                  <span>Profile &amp; Settings</span>
                </Link>

                <button
                  type="button"
                  onClick={() => {
                    logout()
                    setUserMenuOpen(false)
                    navigate('/')
                  }}
                  className="w-full text-start px-2.5 py-1.5 rounded-lg text-xs font-semibold text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 flex items-center gap-1.5 transition-colors cursor-pointer"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span>{t('signOut')}</span>
                </button>
              </div>
            )}
          </div>
        ) : (
          <div className="flex items-center gap-2.5">
            <button
              onClick={() => navigate('/login')}
              className="text-xs font-semibold text-slate-700 dark:text-slate-300 hover:text-slate-950 dark:hover:text-white px-3 py-1.5 rounded-md transition-colors cursor-pointer"
            >
              {t('signIn')}
            </button>
            <button
              onClick={() => navigate('/register')}
              className="text-xs font-bold bg-indigo-700 hover:bg-indigo-800 text-white px-3.5 py-1.5 rounded-md shadow-2xs transition-all active:scale-98 cursor-pointer"
            >
              {t('createAccount')}
            </button>
          </div>
        )}

      </div>
    </header>
  )
}