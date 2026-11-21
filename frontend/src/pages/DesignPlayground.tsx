import { useState } from 'react'
import {
  Sun,
  Moon,
  Globe,
  Compass,
  MapPin,
  Bookmark,
  Scale,
  Navigation,
  Check,
  Zap,
} from 'lucide-react'

export default function DesignPlayground() {
  const [activeOption, setActiveOption] = useState<'A' | 'B' | 'C'>('A')

  // Theme & Language state
  const [theme, setTheme] = useState<'light' | 'dark'>('dark')
  const [lang, setLang] = useState<'en' | 'ar'>('en')
  const [dropdownOpen, setDropdownOpen] = useState(false)

  const isRtl = lang === 'ar'
  const isDark = theme === 'dark'

  return (
    <div
      className={`min-h-screen transition-colors duration-300 pb-28 font-sans ${
        isDark ? 'bg-slate-950 text-slate-100' : 'bg-slate-50 text-slate-900'
      }`}
      dir={isRtl ? 'rtl' : 'ltr'}
    >
      {/* Top Banner */}
      <div
        className={`sticky top-0 z-50 backdrop-blur-md border-b px-6 py-4 shadow-xs transition-colors ${
          isDark
            ? 'bg-slate-900/95 border-slate-800 text-slate-100'
            : 'bg-white/95 border-slate-200 text-slate-900'
        }`}
      >
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="px-2.5 py-0.5 text-xs font-bold rounded bg-indigo-500/20 text-indigo-400">
                {isRtl ? 'القرار ١٥: الوضع الليلي واللغة' : 'Decision 15: Dark Mode & Language Options'}
              </span>
              <span className={`text-xs font-mono ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                {isRtl ? 'عربي / إنجليزي · ليلي / نهاري' : 'EN / AR · Light / Dark'}
              </span>
            </div>
            <h1 className="text-xl font-black tracking-tight mt-1 font-mono">
              Spotted<span className="text-indigo-500">.</span>{' '}
              {isRtl ? 'معاينة التصميم واللغة' : 'Theme & Language Exploration'}
            </h1>
            <p className={`text-xs mt-0.5 ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
              {isRtl
                ? 'جرب التبديل المباشر بين الوضع الليلي والنهاري، وبين العربية والإنجليزية أدناه.'
                : 'Test live switching between Dark & Light modes, and English & Arabic with RTL layout below.'}
            </p>
          </div>

          {/* Option Selector Tabs */}
          <div
            className={`flex items-center gap-1.5 p-1 rounded-xl border ${
              isDark ? 'bg-slate-800/80 border-slate-700' : 'bg-slate-100 border-slate-200'
            }`}
          >
            <button
              onClick={() => setActiveOption('A')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                activeOption === 'A'
                  ? 'bg-indigo-600 text-white shadow-xs'
                  : isDark
                  ? 'text-slate-400 hover:text-white'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Option A: Header Twin Pills
            </button>
            <button
              onClick={() => setActiveOption('B')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                activeOption === 'B'
                  ? 'bg-indigo-600 text-white shadow-xs'
                  : isDark
                  ? 'text-slate-400 hover:text-white'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Option B: Unified Settings Popover
            </button>
            <button
              onClick={() => setActiveOption('C')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                activeOption === 'C'
                  ? 'bg-indigo-600 text-white shadow-xs'
                  : isDark
                  ? 'text-slate-400 hover:text-white'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Option C: Floating Coastal Orb
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-6 pt-8 space-y-10">

        {/* ==================================================================== */}
        {/* INTERACTIVE CONTROLS BAR: TEST LIVE SWITCHING */}
        {/* ==================================================================== */}
        <div
          className={`p-5 rounded-2xl border shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4 transition-colors ${
            isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'
          }`}
        >
          <div>
            <h3 className="font-bold text-sm flex items-center gap-2">
              <Zap className="w-4 h-4 text-amber-500" />
              <span>{isRtl ? 'لوحة التحكم المباشرة' : 'Live Interactive Test Console'}</span>
            </h3>
            <p className={`text-xs mt-0.5 ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
              {isRtl
                ? 'انقر على الأزرار لاختبار التأثير الفوري على الواجهة بالكامل'
                : 'Click buttons below to see instant transformation on header, cards, map, and RTL orientation'}
            </p>
          </div>

          <div className="flex items-center gap-3">
            {/* Theme Toggle Button */}
            <button
              onClick={() => setTheme(isDark ? 'light' : 'dark')}
              className={`px-3 py-1.5 rounded-xl border text-xs font-bold flex items-center gap-2 transition-all cursor-pointer ${
                isDark
                  ? 'bg-slate-800 border-slate-700 text-amber-400 hover:bg-slate-700'
                  : 'bg-slate-100 border-slate-200 text-indigo-700 hover:bg-slate-200'
              }`}
            >
              {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
              <span>{isDark ? (isRtl ? 'الوضع النهاري' : 'Light Mode') : (isRtl ? 'الوضع الليلي' : 'Dark Mode')}</span>
            </button>

            {/* Language Toggle Button */}
            <button
              onClick={() => setLang(lang === 'en' ? 'ar' : 'en')}
              className={`px-3 py-1.5 rounded-xl border text-xs font-bold flex items-center gap-2 transition-all cursor-pointer ${
                isDark
                  ? 'bg-indigo-950/80 border-indigo-700 text-indigo-300 hover:bg-indigo-900'
                  : 'bg-indigo-50 border-indigo-200 text-indigo-700 hover:bg-indigo-100'
              }`}
            >
              <Globe className="w-4 h-4 text-indigo-500" />
              <span className="font-mono">{lang === 'en' ? 'العربية (AR)' : 'English (EN)'}</span>
            </button>
          </div>
        </div>

        {/* ==================================================================== */}
        {/* OPTION A: Header Twin Pill Toggles */}
        {/* ==================================================================== */}
        {activeOption === 'A' && (
          <div className="space-y-6">
            <div className="space-y-1">
              <span className="text-xs font-mono font-bold text-indigo-400 uppercase tracking-wider">
                Option A · Header Twin Pill Toggles (Recommended)
              </span>
              <h2 className="text-xl font-black">
                {isRtl ? 'أزرار مدمجة بالهيدر' : 'Direct Nav Bar Controls'}
              </h2>
              <p className={`text-xs ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                {isRtl
                  ? 'أيقونة التبديل الليلي واللغة بجوار بعضهما في الشريط العلوي بنقرة واحدة سريعة.'
                  : 'One-click twin toggles right in the main header bar for instantaneous language and theme changes.'}
              </p>
            </div>

            {/* Mock Header Preview */}
            <div
              className={`rounded-2xl border p-3.5 shadow-md flex items-center justify-between ${
                isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'
              }`}
            >
              {/* Left Brand */}
              <div className="flex items-center gap-4">
                <span className="text-xl font-black font-mono tracking-tight">
                  Spotted<span className="text-indigo-500">.</span>
                </span>

                <div
                  className={`hidden sm:inline-flex items-center gap-1.5 text-[11px] font-mono px-2.5 py-1 rounded-md border ${
                    isDark ? 'bg-slate-800 border-slate-700 text-slate-300' : 'bg-slate-100 border-slate-200 text-slate-700'
                  }`}
                >
                  <MapPin className="w-3 h-3 text-indigo-500" />
                  <span>{isRtl ? 'الإسكندرية، كفر عبده' : 'Alexandria, Kafr Abdo'}</span>
                </div>
              </div>

              {/* Center Nav Links */}
              <div className="flex items-center gap-1">
                {[
                  { label: isRtl ? 'استكشف' : 'Explore', icon: Compass, active: true },
                  { label: isRtl ? 'مقارنة' : 'Compare', icon: Scale, active: false },
                  { label: isRtl ? 'المحفوظات' : 'Saved', icon: Bookmark, active: false },
                ].map((item) => (
                  <button
                    key={item.label}
                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold ${
                      item.active
                        ? isDark
                          ? 'bg-indigo-950/80 text-indigo-300 border border-indigo-700/50'
                          : 'bg-indigo-50 text-indigo-700'
                        : isDark
                        ? 'text-slate-400 hover:text-slate-200'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    <item.icon className="w-3.5 h-3.5" />
                    <span>{item.label}</span>
                  </button>
                ))}
              </div>

              {/* Right: Twin Pills (Language EN/AR + Dark Mode Toggle) */}
              <div className="flex items-center gap-2">
                {/* Language Pill */}
                <button
                  type="button"
                  onClick={() => setLang(lang === 'en' ? 'ar' : 'en')}
                  className={`px-2.5 py-1 rounded-lg text-xs font-bold font-mono border transition-all ${
                    isDark
                      ? 'bg-slate-800 border-slate-700 text-slate-300 hover:border-indigo-500'
                      : 'bg-slate-100 border-slate-200 text-slate-700 hover:border-indigo-400'
                  }`}
                >
                  {lang === 'en' ? 'EN' : 'عربي'}
                </button>

                {/* Dark Mode Icon Button */}
                <button
                  type="button"
                  onClick={() => setTheme(isDark ? 'light' : 'dark')}
                  className={`p-1.5 rounded-lg border transition-all ${
                    isDark
                      ? 'bg-slate-800 border-slate-700 text-amber-400 hover:bg-slate-700'
                      : 'bg-slate-100 border-slate-200 text-slate-700 hover:bg-slate-200'
                  }`}
                >
                  {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* ==================================================================== */}
        {/* OPTION B: Unified Settings Popover */}
        {/* ==================================================================== */}
        {activeOption === 'B' && (
          <div className="space-y-6">
            <div className="space-y-1">
              <span className="text-xs font-mono font-bold text-indigo-400 uppercase tracking-wider">
                Option B · Unified Settings Popover
              </span>
              <h2 className="text-xl font-black">
                {isRtl ? 'قائمة تفضيلات مدمجة' : 'All-in-One Preferences Menu'}
              </h2>
              <p className={`text-xs ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                {isRtl
                  ? 'زر واحد في الهيدر يفتح قائمة مرتبة لاختيار السمة واللغة بالتفصيل.'
                  : 'A single dropdown menu in the header that organizes theme and language neatly without cluttering navigation.'}
              </p>
            </div>

            {/* Popover Mockup */}
            <div className="relative inline-block">
              <button
                type="button"
                onClick={() => setDropdownOpen(!dropdownOpen)}
                className={`px-3 py-1.5 rounded-xl border text-xs font-bold flex items-center gap-2 ${
                  isDark
                    ? 'bg-slate-900 border-slate-800 text-slate-300'
                    : 'bg-white border-slate-200 text-slate-700'
                }`}
              >
                <Globe className="w-3.5 h-3.5 text-indigo-500" />
                <span>{lang === 'en' ? 'English' : 'العربية'}</span>
                <span>·</span>
                {isDark ? <Moon className="w-3.5 h-3.5 text-amber-400" /> : <Sun className="w-3.5 h-3.5 text-amber-500" />}
              </button>

              {dropdownOpen && (
                <div
                  className={`mt-2 w-64 rounded-2xl border p-3 shadow-xl space-y-3 ${
                    isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'
                  }`}
                >
                  <div>
                    <label className="text-[10px] font-mono uppercase font-bold text-slate-400 block mb-1.5">
                      {isRtl ? 'اللغة' : 'Language'}
                    </label>
                    <div className="grid grid-cols-2 gap-1.5">
                      <button
                        onClick={() => {
                          setLang('en')
                          setDropdownOpen(false)
                        }}
                        className={`p-2 rounded-lg border text-xs font-bold flex items-center justify-between ${
                          lang === 'en'
                            ? 'bg-indigo-600 text-white border-indigo-600'
                            : isDark
                            ? 'border-slate-800 hover:bg-slate-800'
                            : 'border-slate-200 hover:bg-slate-50'
                        }`}
                      >
                        <span>English</span>
                        {lang === 'en' && <Check className="w-3.5 h-3.5" />}
                      </button>

                      <button
                        onClick={() => {
                          setLang('ar')
                          setDropdownOpen(false)
                        }}
                        className={`p-2 rounded-lg border text-xs font-bold flex items-center justify-between ${
                          lang === 'ar'
                            ? 'bg-indigo-600 text-white border-indigo-600'
                            : isDark
                            ? 'border-slate-800 hover:bg-slate-800'
                            : 'border-slate-200 hover:bg-slate-50'
                        }`}
                      >
                        <span>العربية</span>
                        {lang === 'ar' && <Check className="w-3.5 h-3.5" />}
                      </button>
                    </div>
                  </div>

                  <div className="pt-2 border-t border-slate-800">
                    <label className="text-[10px] font-mono uppercase font-bold text-slate-400 block mb-1.5">
                      {isRtl ? 'السمة' : 'Theme'}
                    </label>
                    <div className="grid grid-cols-2 gap-1.5">
                      <button
                        onClick={() => {
                          setTheme('light')
                          setDropdownOpen(false)
                        }}
                        className={`p-2 rounded-lg border text-xs font-bold flex items-center justify-between ${
                          !isDark
                            ? 'bg-indigo-600 text-white border-indigo-600'
                            : 'border-slate-800 hover:bg-slate-800'
                        }`}
                      >
                        <span className="flex items-center gap-1.5">
                          <Sun className="w-3.5 h-3.5" /> Light
                        </span>
                        {!isDark && <Check className="w-3.5 h-3.5" />}
                      </button>

                      <button
                        onClick={() => {
                          setTheme('dark')
                          setDropdownOpen(false)
                        }}
                        className={`p-2 rounded-lg border text-xs font-bold flex items-center justify-between ${
                          isDark
                            ? 'bg-indigo-600 text-white border-indigo-600'
                            : 'border-slate-200 hover:bg-slate-50'
                        }`}
                      >
                        <span className="flex items-center gap-1.5">
                          <Moon className="w-3.5 h-3.5" /> Dark
                        </span>
                        {isDark && <Check className="w-3.5 h-3.5" />}
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* ==================================================================== */}
        {/* OPTION C: Floating Coastal Orb */}
        {/* ==================================================================== */}
        {activeOption === 'C' && (
          <div className="space-y-6">
            <div className="space-y-1">
              <span className="text-xs font-mono font-bold text-indigo-400 uppercase tracking-wider">
                Option C · Floating Coastal Orb
              </span>
              <h2 className="text-xl font-black">
                {isRtl ? 'زر عائم في زاوية الشاشة' : 'Ambient Floating Dock'}
              </h2>
              <p className={`text-xs ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                {isRtl
                  ? 'شريط عائم أسفل الشاشة يتيح التبديل الفوري دون شغل مساحة في الشريط العلوي.'
                  : 'Floating pill docked at the bottom corner for quick access while browsing places or maps.'}
              </p>
            </div>

            <div className="flex items-center gap-2 p-1.5 rounded-full border shadow-lg bg-indigo-900/90 border-indigo-700/60 text-white backdrop-blur-md w-fit">
              <button
                onClick={() => setLang(lang === 'en' ? 'ar' : 'en')}
                className="px-3 py-1 rounded-full text-xs font-bold hover:bg-white/20 transition-colors font-mono"
              >
                {lang === 'en' ? 'EN' : 'عربي'}
              </button>
              <div className="w-px h-4 bg-indigo-700" />
              <button
                onClick={() => setTheme(isDark ? 'light' : 'dark')}
                className="p-1.5 rounded-full hover:bg-white/20 transition-colors"
              >
                {isDark ? <Sun className="w-3.5 h-3.5 text-amber-300" /> : <Moon className="w-3.5 h-3.5 text-indigo-200" />}
              </button>
            </div>
          </div>
        )}

        {/* ==================================================================== */}
        {/* LIVE VENUE CARD PREVIEW (SHOWING DARK MODE & RTL ARABIC) */}
        {/* ==================================================================== */}
        <div className="pt-6 border-t border-slate-800">
          <div className="mb-4">
            <h3 className="font-bold text-base">
              {isRtl ? 'معاينة بطاقة المكان بالوضع المختار' : 'Live Component Preview Under Current Theme & Language'}
            </h3>
            <p className={`text-xs ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
              {isRtl
                ? 'لاحظ اتجاه النصوص العربي (RTL)، تناسق ألوان البحر الأبيض، وتحديث بطاقات البيانات'
                : 'Notice Arabic RTL layout direction, Mediterranean indigo dark palette, and contrast'}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {/* Sample Card 1 */}
            <div
              className={`rounded-2xl border overflow-hidden shadow-sm transition-all ${
                isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'
              }`}
            >
              <div className="relative h-44 w-full bg-slate-900 overflow-hidden">
                <img
                  src="https://images.unsplash.com/photo-1554118811-1e0d58224f24?auto=format&fit=crop&w=600&q=80"
                  alt="Trianon"
                  className="w-full h-full object-cover"
                />
                <div className="absolute top-3 left-3">
                  <span
                    className={`font-mono text-[10px] font-bold px-2 py-0.5 rounded-md backdrop-blur-md ${
                      isDark ? 'bg-slate-900/90 text-indigo-300 border border-slate-700' : 'bg-white/95 text-slate-900'
                    }`}
                  >
                    {isRtl ? 'مقهى' : 'Cafe'}
                  </span>
                </div>
              </div>

              <div className="p-4 space-y-3">
                <div>
                  <h4 className="font-bold text-base leading-tight">
                    {isRtl ? 'تريانون كافيه وباتيسيري' : 'Trianon Cafe & Patisserie'}
                  </h4>
                  <p className={`text-xs mt-0.5 flex items-center gap-1 ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                    <MapPin className="w-3 h-3 text-indigo-500" />
                    <span>{isRtl ? 'المنشية، ميدان سعد زغلول' : 'Mansheya, Saad Zaghloul Sq'}</span>
                  </p>
                </div>

                <div className="flex items-center justify-between text-xs pt-1 border-t border-slate-800/40">
                  <span className="text-emerald-500 font-bold flex items-center gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                    {isRtl ? 'مفتوح الآن' : 'Open now'}
                  </span>
                  <span className={`text-[11px] font-mono px-2 py-0.5 rounded ${isDark ? 'bg-slate-800 text-slate-300' : 'bg-slate-100 text-slate-600'}`}>
                    {isRtl ? 'الازدحام: معتدل' : 'Crowd: Moderate'}
                  </span>
                </div>

                <div className="pt-2 flex items-center justify-between gap-2">
                  <button
                    className={`flex-1 py-1.5 rounded-lg text-xs font-bold flex items-center justify-center gap-1 border ${
                      isDark
                        ? 'bg-slate-800 hover:bg-slate-700 text-slate-200 border-slate-700'
                        : 'bg-slate-50 hover:bg-slate-100 text-slate-700 border-slate-200'
                    }`}
                  >
                    <Navigation className="w-3 h-3 text-indigo-500" />
                    <span>{isRtl ? 'الاتجاهات' : 'Directions'}</span>
                  </button>

                  <button
                    className={`flex-1 py-1.5 rounded-lg text-xs font-bold flex items-center justify-center gap-1 border ${
                      isDark
                        ? 'bg-indigo-950/80 hover:bg-indigo-900 text-indigo-300 border-indigo-700/60'
                        : 'bg-indigo-50 hover:bg-indigo-100 text-indigo-700 border-indigo-200'
                    }`}
                  >
                    <Bookmark className="w-3 h-3" />
                    <span>{isRtl ? 'حفظ المكان' : 'Save'}</span>
                  </button>
                </div>
              </div>
            </div>

            {/* Sample Card 2 */}
            <div
              className={`rounded-2xl border overflow-hidden shadow-sm transition-all ${
                isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'
              }`}
            >
              <div className="relative h-44 w-full bg-slate-900 overflow-hidden">
                <img
                  src="https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=600&q=80"
                  alt="Wave Space"
                  className="w-full h-full object-cover"
                />
                <div className="absolute top-3 left-3">
                  <span
                    className={`font-mono text-[10px] font-bold px-2 py-0.5 rounded-md backdrop-blur-md ${
                      isDark ? 'bg-slate-900/90 text-indigo-300 border border-slate-700' : 'bg-white/95 text-slate-900'
                    }`}
                  >
                    {isRtl ? 'مساحة عمل' : 'Study space'}
                  </span>
                </div>
              </div>

              <div className="p-4 space-y-3">
                <div>
                  <h4 className="font-bold text-base leading-tight">
                    {isRtl ? 'مساحة عمل ويف' : 'Wave Coworking Space'}
                  </h4>
                  <p className={`text-xs mt-0.5 flex items-center gap-1 ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                    <MapPin className="w-3 h-3 text-indigo-500" />
                    <span>{isRtl ? 'سيدي جابر، شارع ألبرت الأول' : 'Sidi Gaber, Albert Al Awal'}</span>
                  </p>
                </div>

                <div className="flex items-center justify-between text-xs pt-1 border-t border-slate-800/40">
                  <span className="text-emerald-500 font-bold flex items-center gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                    {isRtl ? 'مفتوح الآن' : 'Open now'}
                  </span>
                  <span className={`text-[11px] font-mono px-2 py-0.5 rounded ${isDark ? 'bg-slate-800 text-slate-300' : 'bg-slate-100 text-slate-600'}`}>
                    {isRtl ? 'الازدحام: هادئ' : 'Crowd: Quiet'}
                  </span>
                </div>

                <div className="pt-2 flex items-center justify-between gap-2">
                  <button
                    className={`flex-1 py-1.5 rounded-lg text-xs font-bold flex items-center justify-center gap-1 border ${
                      isDark
                        ? 'bg-slate-800 hover:bg-slate-700 text-slate-200 border-slate-700'
                        : 'bg-slate-50 hover:bg-slate-100 text-slate-700 border-slate-200'
                    }`}
                  >
                    <Navigation className="w-3 h-3 text-indigo-500" />
                    <span>{isRtl ? 'الاتجاهات' : 'Directions'}</span>
                  </button>

                  <button
                    className={`flex-1 py-1.5 rounded-lg text-xs font-bold flex items-center justify-center gap-1 border ${
                      isDark
                        ? 'bg-indigo-950/80 hover:bg-indigo-900 text-indigo-300 border-indigo-700/60'
                        : 'bg-indigo-50 hover:bg-indigo-100 text-indigo-700 border-indigo-200'
                    }`}
                  >
                    <Bookmark className="w-3 h-3" />
                    <span>{isRtl ? 'حفظ المكان' : 'Save'}</span>
                  </button>
                </div>
              </div>
            </div>

            {/* Sample Card 3 */}
            <div
              className={`rounded-2xl border overflow-hidden shadow-sm transition-all ${
                isDark ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'
              }`}
            >
              <div className="relative h-44 w-full bg-slate-900 overflow-hidden">
                <img
                  src="https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=600&q=80"
                  alt="Greek Club"
                  className="w-full h-full object-cover"
                />
                <div className="absolute top-3 left-3">
                  <span
                    className={`font-mono text-[10px] font-bold px-2 py-0.5 rounded-md backdrop-blur-md ${
                      isDark ? 'bg-slate-900/90 text-indigo-300 border border-slate-700' : 'bg-white/95 text-slate-900'
                    }`}
                  >
                    {isRtl ? 'مطعم' : 'Restaurant'}
                  </span>
                </div>
              </div>

              <div className="p-4 space-y-3">
                <div>
                  <h4 className="font-bold text-base leading-tight">
                    {isRtl ? 'النادي اليوناني (وايت آند بلو)' : 'White and Blue Greek Club'}
                  </h4>
                  <p className={`text-xs mt-0.5 flex items-center gap-1 ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                    <MapPin className="w-3 h-3 text-indigo-500" />
                    <span>{isRtl ? 'بحري، قلعة قايتباي' : 'Bahary, Qaitbay Citadel'}</span>
                  </p>
                </div>

                <div className="flex items-center justify-between text-xs pt-1 border-t border-slate-800/40">
                  <span className="text-slate-400 font-medium flex items-center gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-slate-400" />
                    {isRtl ? 'مغلق' : 'Closed'}
                  </span>
                  <span className={`text-[11px] font-mono px-2 py-0.5 rounded ${isDark ? 'bg-slate-800 text-slate-300' : 'bg-slate-100 text-slate-600'}`}>
                    {isRtl ? 'الازدحام: مزدحم' : 'Crowd: Busy'}
                  </span>
                </div>

                <div className="pt-2 flex items-center justify-between gap-2">
                  <button
                    className={`flex-1 py-1.5 rounded-lg text-xs font-bold flex items-center justify-center gap-1 border ${
                      isDark
                        ? 'bg-slate-800 hover:bg-slate-700 text-slate-200 border-slate-700'
                        : 'bg-slate-50 hover:bg-slate-100 text-slate-700 border-slate-200'
                    }`}
                  >
                    <Navigation className="w-3 h-3 text-indigo-500" />
                    <span>{isRtl ? 'الاتجاهات' : 'Directions'}</span>
                  </button>

                  <button
                    className={`flex-1 py-1.5 rounded-lg text-xs font-bold flex items-center justify-center gap-1 border ${
                      isDark
                        ? 'bg-indigo-950/80 hover:bg-indigo-900 text-indigo-300 border-indigo-700/60'
                        : 'bg-indigo-50 hover:bg-indigo-100 text-indigo-700 border-indigo-200'
                    }`}
                  >
                    <Bookmark className="w-3 h-3" />
                    <span>{isRtl ? 'حفظ المكان' : 'Save'}</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>

      </div>
    </div>
  )
}
