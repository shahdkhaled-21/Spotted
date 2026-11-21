import { createContext, useContext, useState, useEffect, type ReactNode } from 'react'

export type Theme = 'light' | 'dark'
export type Language = 'en' | 'ar'

export const TRANSLATIONS = {
  en: {
    explore: 'Explore',
    compare: 'Compare',
    saved: 'Saved',
    signIn: 'Sign in',
    createAccount: 'Create account',
    signOut: 'Sign out',
    setYourLocation: 'Set Your Location',
    detectMyLocation: 'Detect my location',
    useGpsPrompt: 'Use GPS / browser location',
    alexandriaEgypt: 'Alexandria, Egypt',
    exploreAlexandria: 'Explore Alexandria',
    exploreSubtitle: 'Verified local venues, live community crowd signals, and transparent pricing.',
    collapseMap: 'Collapse Map',
    showMap: 'Show Map Banner',
    coastalPins: 'Alexandria Coastal Pins',
    mapFooterTip: '📍 Click a pin to focus card below · Click a card to focus pin on map',
    searchPlaceholder: 'Search places by name, district, or vibe...',
    clear: 'Clear',
    openNow: 'Open Now',
    anyPrice: 'Any Price',
    price: 'Price',
    allPlaces: 'All Places',
    places: 'places',
    of: 'of',
    verifiedDirectory: 'Verified Places Directory',
    showing: 'Showing',
    result: 'result',
    results: 'results',
    loadingPlaces: 'Loading places across Alexandria...',
    noVenuesMatch: 'No venues match your current filters.',
    tryClearing: 'Try clearing the search query or resetting category selection.',
    resetAllFilters: 'Reset All Filters',
    directions: 'Directions',
    route: 'Route',
    viewPlace: 'View Place',
    highlightedOnMap: 'Highlighted on Map',
    savePlace: 'Save Place',
    savedInList: 'Saved in List',
    inCompare: '✓ In Compare (Remove)',
    addToCompare: '+ Add to Compare',
    goToCompare: 'Go to Compare →',
    hoursUnavailable: 'Hours unavailable',
    closed: 'Closed',
    crowdQuiet: 'Quiet',
    crowdModerate: 'Moderate',
    crowdBusy: 'Packed',
    crowdLabel: 'Crowd',
    featuresAndAmenities: 'Features & Amenities',
    backToDirectory: 'Back to Alexandria Directory',
    liveCrowdLevel: 'Live Crowd Level',
    weeklySchedule: 'Weekly Schedule',
    priceGuide: 'Price Guide',
    submitLiveCrowdReport: 'Submit Live Crowd Report',
    outOfDate: 'Out of date',
    reported: 'Reported',
    operatingScheduleNotListed: 'Operating schedule not listed.',
    noRecentReport: 'No recent crowd report',
    savedPlacesPocketBinder: 'Saved Places Pocket Binder',
    savedPlacesSubtitle: 'Personal Mediterranean guide · Live coast pins · Custom notes · One-click directions',
    shareCollection: 'Share Collection',
    clearAll: 'Clear All',
    searchSavedPlaceholder: 'Search saved places by name, district, or personal note...',
    list: 'List',
    map: 'Map',
    savedCoastlinePins: 'Saved Coastline Pins',
    personalNote: 'Personal Note',
    edit: 'Edit',
    save: 'Save',
    addNote: '+ Add Note',
    noNoteYet: 'No personal note added yet. Click to add.',
    writePrivateNote: 'Write a private note (e.g. favorite corner, best drink, quiet hours)...',
    emptyBinderTitle: 'Your Alexandria Binder is Empty',
    emptyBinderDesc: 'Save cafes, quiet study spaces, and seaside dining while exploring Alexandria to build your personal pocket guide with private notes and live map tracking.',
    exploreAlexPlaces: 'Explore Alexandria Places',
    compareTitle: 'Compare Places Across Alexandria',
    compareSubtitle: 'Side-by-side venue dossier, live crowd comparison, and amenities matrix.',
    winner: 'Top Pick',
    distanceFromYou: 'Distance from you',
    amenitiesMatrix: 'Amenities & Environment Check',
    differencesOnly: 'Differences Only',
    clearComparison: 'Clear Comparison',

    // Detailed Compare Keys
    selectedMax: 'selected (max 3)',
    noPlacesInCompare: 'No places in comparison yet',
    noPlacesInCompareDesc: 'Add places directly from the Explore directory using the + Add to Compare button on each card, or pick from the list below.',
    addPlace: 'Add place',
    browseDirectory: 'Browse directory',
    findBestFor: 'Find best for:',
    allGoals: 'All Goals',
    goalStudy: '🎯 Quiet Study & Focus',
    goalCoffee: '☕ Quick Coffee & Chat',
    goalLate: '🌙 Late Night Out',
    bestPrice: 'Best Price',
    quietestCrowd: 'Quietest Crowd',
    nearestToYou: 'Nearest to You',
    closest: 'Closest',
    cheapest: 'Cheapest',
    quietest: 'Quietest',
    away: 'away',
    minWalk: 'min walk',
    venueScorecard: 'Venue Scorecard',
    scoreValue: 'Value',
    scoreWork: 'Work/Study',
    scoreVibe: 'Atmosphere',
    hoursUnknown: 'Hours Unknown',
    liveCrowd: 'Live Crowd',
    lowest: 'Lowest',
    noData: 'No data',
    best: 'Best',
    notSpecified: 'Not specified',
    todaysHours: "Today's Hours",
    latest: 'Latest',
    cairoTime: 'Cairo Time',
    amenitiesCount: 'Amenities',
    yes: 'Yes',
    no: 'No',
    openInGoogleMaps: 'Open in Google Maps',
    viewFullDossier: 'View Full Place Dossier',
    addPlaceModalTitle: 'Add place to comparison',
    allPlacesAdded: 'All available places are already added.',
    closedToday: 'Closed today',

    // Best For Verdicts
    bestForQuietBudget: 'Best for quiet, budget focus sessions',
    bestForLateNight: 'Best for late-night work & dining',
    bestForHighProductivity: 'Best for high-productivity amenities',
    bestForBudget: 'Best for budget-friendly visits',
    bestForLowCrowds: 'Best for low crowds right now',
    bestForRelaxedVibe: 'Best for a relaxed vibe',

    // Shared venue & card keys
    verified: 'Verified',
    navigateInGoogleMaps: 'Navigate in Google Maps',
    noPhotoYet: 'No photo yet',
    unreported: 'Unreported',

    // Saved page extras
    noSavedMatches: 'No places match your search.',
    resetFilters: 'Reset filters',
    linkCopied: 'Link Copied!',
    placeSingular: 'place',
    placePlural: 'places',

    // Place profile extras
    aboutThisVenue: 'About this venue',
    noVerifiedPhotos: 'No verified photos submitted yet',
    noAmenitiesDocumented: 'No amenities documented yet.',
    directContact: 'Direct Contact',
    noPhoneListed: 'No phone listed',
    officialWebsite: 'Official Website',
    priceNotAvailable: 'Price not available',
    photoSingular: 'photo',
    photoPlural: 'photos',

    // Crowd Report Modal
    reportCrowdTitle: 'Submit Live Crowd Report',
    step1Heading: 'How busy is it right now?',
    step2Heading: 'Workspace & Environment',
    step3Heading: 'Add a quick tip (optional)',
    quiet: 'Quiet',
    moderate: 'Moderate',
    busy: 'Packed',
    noiseWhisper: 'Quiet / Whisper',
    noiseNormal: 'Normal Conversation',
    noiseLoud: 'Loud / Energetic',
    powerOutletsAvailable: 'Power outlets available?',
    wifiWorking: 'Fast Wi-Fi working?',
    nextStep: 'Next',
    backStep: 'Back',
    submitReport: 'Submit Report',
    reportSuccessTitle: 'Thank you for your report!',
    reportSuccessDesc: 'Your live signal helps the Alexandria community find the right spot.',

    // Login & Register
    welcomeBack: 'Welcome back',
    loginSubtitle: 'Sign in to access your saved places and submit community reports.',
    emailAddress: 'Email address',
    password: 'Password',
    name: 'Full Name',
    dontHaveAccount: "Don't have an account?",
    alreadyHaveAccount: 'Already have an account?',
    signUpPrompt: 'Create one now',
    signInPrompt: 'Sign in instead',
  },
  ar: {
    explore: 'استكشف',
    compare: 'مقارنة',
    saved: 'المحفوظات',
    signIn: 'تسجيل الدخول',
    createAccount: 'إنشاء حساب',
    signOut: 'تسجيل الخروج',
    setYourLocation: 'حدد موقعك',
    detectMyLocation: 'تحديد موقعي الحالي',
    useGpsPrompt: 'استخدام الـ GPS / موقع المتصفح',
    alexandriaEgypt: 'الإسكندرية، مصر',
    exploreAlexandria: 'استكشف الإسكندرية',
    exploreSubtitle: 'أماكن موثقة، إشارات حية للازدحام من المجتمع المحلي، وأسعار شفافة.',
    collapseMap: 'إخفاء الخريطة',
    showMap: 'إظهار الخريطة',
    coastalPins: 'أماكن ساحل الإسكندرية',
    mapFooterTip: '📍 اضغط على الدبوس للتركيز على البطاقة · اضغط على البطاقة للتركيز على الخريطة',
    searchPlaceholder: 'ابحث بالاسم، الحي، أو الأجواء...',
    clear: 'مسح',
    openNow: 'مفتوح الآن',
    anyPrice: 'أي سعر',
    price: 'السعر',
    allPlaces: 'كل الأماكن',
    places: 'أماكن',
    of: 'من',
    verifiedDirectory: 'دليل الأماكن الموثقة',
    showing: 'عرض',
    result: 'مكان',
    results: 'أماكن',
    loadingPlaces: 'جاري تحميل الأماكن في الإسكندرية...',
    noVenuesMatch: 'لا توجد أماكن تطابق الفلاتر الحالية.',
    tryClearing: 'جرب مسح البحث أو إعادة تعيين الفلاتر.',
    resetAllFilters: 'إعادة تعيين الفلاتر',
    directions: 'الاتجاهات',
    route: 'المسار',
    viewPlace: 'عرض التفاصيل',
    highlightedOnMap: 'محدد على الخريطة',
    savePlace: 'حفظ المكان',
    savedInList: 'تم الحفظ',
    inCompare: '✓ في المقارنة (إزالة)',
    addToCompare: '+ إضافة للمقارنة',
    goToCompare: 'الانتقال للمقارنة ←',
    hoursUnavailable: 'المواعيد غير متوفرة',
    closed: 'مغلق',
    crowdQuiet: 'هادئ',
    crowdModerate: 'معتدل',
    crowdBusy: 'مزدحم',
    crowdLabel: 'الازدحام',
    featuresAndAmenities: 'المميزات والخدمات',
    backToDirectory: 'العودة لدليل الإسكندرية',
    liveCrowdLevel: 'مستوى الازدحام الحالي',
    weeklySchedule: 'جدول المواعيد الأسبوعي',
    priceGuide: 'دليل الأسعار',
    submitLiveCrowdReport: 'إرسال تقرير ازدحام مباشر',
    outOfDate: 'قديم',
    reported: 'تم الإبلاغ',
    operatingScheduleNotListed: 'جدول المواعيد غير مدرج.',
    noRecentReport: 'لا توجد تقارير ازدحام حديثة',
    savedPlacesPocketBinder: 'دليل الأماكن المحفوظة',
    savedPlacesSubtitle: 'دليلك السكندري المفضل · دبابيس حية على الكورنيش · ملاحظات خاصة · اتجاهات بنقرة واحدة',
    shareCollection: 'مشاركة المجموعة',
    clearAll: 'مسح الكل',
    searchSavedPlaceholder: 'ابحث في المحفوظات بالاسم، الحي، أو ملاحظاتك...',
    list: 'القائمة',
    map: 'الخريطة',
    savedCoastlinePins: 'أماكنك المحفوظة على الخريطة',
    personalNote: 'ملاحظة خاصة',
    edit: 'تعديل',
    save: 'حفظ',
    addNote: '+ إضافة ملاحظة',
    noNoteYet: 'لم تضف ملاحظة خاصة بعد. انقر للإضافة.',
    writePrivateNote: 'اكتب ملاحظة خاصة (مثلاً: ركن هادئ، مشروب مميز، مواعيد الهدوء)...',
    emptyBinderTitle: 'قائمة محفوظاتك فارغة',
    emptyBinderDesc: 'احفظ المقاهي، مساحات الدراسة الهادئة، ومطاعم البحر أثناء استكشافك للإسكندرية لبناء دليلك الشخصي مع تتبع الخريطة والملاحظات الخاصة.',
    exploreAlexPlaces: 'استكشف أماكن الإسكندرية',
    compareTitle: 'قارن الأماكن في الإسكندرية',
    compareSubtitle: 'مقارنة شاملة جنباً إلى جنب، مستويات الازدحام الحية، وجدول الخدمات.',
    winner: 'الأفضل',
    distanceFromYou: 'المسافة منك',
    amenitiesMatrix: 'فحص الخدمات والأجواء',
    differencesOnly: 'الفروقات فقط',
    clearComparison: 'مسح المقارنة',

    // Detailed Compare Keys
    selectedMax: 'محدد (بحد أقصى 3)',
    noPlacesInCompare: 'لا توجد أماكن في المقارنة حتى الآن',
    noPlacesInCompareDesc: 'أضف أماكن مباشرة من دليل استكشف باستخدام زر + إضافة للمقارنة على كل بطاقة، أو اختر من القائمة أدناه.',
    addPlace: 'إضافة مكان',
    browseDirectory: 'تصفح الدليل',
    findBestFor: 'ابحث عن الأنسب لـ:',
    allGoals: 'كل الأهداف',
    goalStudy: '🎯 دراسة وتركيز هادئ',
    goalCoffee: '☕ قهوة سريعة ودردشة',
    goalLate: '🌙 سهرة متأخرة',
    bestPrice: 'أفضل سعر',
    quietestCrowd: 'الأقل ازدحاماً',
    nearestToYou: 'الأقرب إليك',
    closest: 'الأقرب',
    cheapest: 'الأرخص',
    quietest: 'الأهدأ',
    away: 'يبعد',
    minWalk: 'دقيقة مشياً',
    venueScorecard: 'تقييم المكان',
    scoreValue: 'القيمة',
    scoreWork: 'العمل/الدراسة',
    scoreVibe: 'الأجواء',
    hoursUnknown: 'المواعيد غير معروفة',
    liveCrowd: 'الازدحام المباشر',
    lowest: 'الأقل',
    noData: 'لا توجد بيانات',
    best: 'الأفضل',
    notSpecified: 'غير محدد',
    todaysHours: 'مواعيد اليوم',
    latest: 'الأحدث',
    cairoTime: 'توقيت القاهرة',
    amenitiesCount: 'الخدمات',
    yes: 'نعم',
    no: 'لا',
    openInGoogleMaps: 'فتح في خرائط Google',
    viewFullDossier: 'عرض الملف الكامل للمكان',
    addPlaceModalTitle: 'إضافة مكان للمقارنة',
    allPlacesAdded: 'تمت إضافة جميع الأماكن المتاحة بالفعل.',
    closedToday: 'مغلق اليوم',

    // Best For Verdicts
    bestForQuietBudget: 'الأفضل لجلسات تركيز هادئة وموفرة',
    bestForLateNight: 'الأفضل للعمل والوجبات في وقت متأخر',
    bestForHighProductivity: 'الأفضل للإنتاجية والخدمات المتكاملة',
    bestForBudget: 'الأفضل للزيارات الاقتصادية',
    bestForLowCrowds: 'الأفضل لتجنب الازدحام حالياً',
    bestForRelaxedVibe: 'الأفضل لأجواء هادئة ومميزة',

    // Shared venue & card keys
    verified: 'موثّق',
    navigateInGoogleMaps: 'الاتجاهات في خرائط Google',
    noPhotoYet: 'لا توجد صورة بعد',
    unreported: 'غير مبلّغ',

    // Saved page extras
    noSavedMatches: 'لا توجد أماكن تطابق بحثك.',
    resetFilters: 'إعادة تعيين الفلاتر',
    linkCopied: 'تم نسخ الرابط!',
    placeSingular: 'مكان',
    placePlural: 'أماكن',

    // Place profile extras
    aboutThisVenue: 'عن هذا المكان',
    noVerifiedPhotos: 'لم يتم تقديم صور موثقة بعد',
    noAmenitiesDocumented: 'لم يتم توثيق مميزات بعد.',
    directContact: 'التواصل المباشر',
    noPhoneListed: 'لا يوجد هاتف مسجل',
    officialWebsite: 'الموقع الرسمي',
    priceNotAvailable: 'السعر غير متوفر',
    photoSingular: 'صورة',
    photoPlural: 'صور',

    // Crowd Report Modal
    reportCrowdTitle: 'إرسال تقرير ازدحام مباشر',
    step1Heading: 'ما هو مستوى الازدحام الآن؟',
    step2Heading: 'بيئة المكان والعمل',
    step3Heading: 'أضف نصيحة سريعة (اختياري)',
    quiet: 'هادئ',
    moderate: 'معتدل',
    busy: 'مزدحم',
    noiseWhisper: 'هادئ / همس',
    noiseNormal: 'محادثات عادية',
    noiseLoud: 'صاخب / حيوي',
    powerOutletsAvailable: 'هل تتوفر مقابس كهرباء؟',
    wifiWorking: 'هل الواي فاي سريع ويعمل؟',
    nextStep: 'التالي',
    backStep: 'السابق',
    submitReport: 'إرسال التقرير',
    reportSuccessTitle: 'شكراً لمشاركتك التقرير!',
    reportSuccessDesc: 'مشاركتك تساعد مجتمع الإسكندرية في العثور على المكان المناسب.',

    // Login & Register
    welcomeBack: 'مرحباً بك مجدداً',
    loginSubtitle: 'سجل الدخول للوصول إلى أماكنك المحفوظة وإرسال تقارير المجتمع.',
    emailAddress: 'البريد الإلكتروني',
    password: 'كلمة المرور',
    name: 'الاسم بالكامل',
    dontHaveAccount: 'ليس لديك حساب؟',
    alreadyHaveAccount: 'لديك حساب بالفعل؟',
    signUpPrompt: 'أنشئ حساباً الآن',
    signInPrompt: 'سجل الدخول بدلاً من ذلك',
  },
} as const

export const AMENITY_TRANSLATIONS: Record<string, string> = {
  'Wi-Fi': 'واي فاي',
  'Fast Wi-Fi': 'واي فاي سريع',
  'High-Speed Net': 'إنترنت فائق السرعة',
  'Power outlets': 'مقابس كهرباء',
  'Power Outlets': 'مقابس كهرباء',
  'Outdoor seating': 'جلسات خارجية',
  'Outdoor': 'جلسات خارجية',
  'Air conditioning': 'تكييف',
  'Air Conditioned': 'مكيف',
  'AC': 'تكييف',
  'Quiet Room': 'غرفة هادئة',
  'Study Desks': 'مكاتب دراسة',
  'Silent Zone': 'منطقة صامتة',
  'Sea View': 'إطلالة على البحر',
  'Pet Friendly': 'صديق للحيوانات',
  'Meeting Rooms': 'غرف اجتماعات',
  'Coffee': 'قهوة مختصة',
  'Espresso Bar': 'ركن إسبريسو',
  'Family Seating': 'جلسات عائلية',
  'Terrace': 'تراس',
  'Harbor View': 'إطلالة على الميناء',
  'Late Kitchen': 'مطبخ مفتوح متأخراً',
  'Late Hours': 'ساعات متأخرة',
  'Cards': 'دفع بالبطاقة',
  'Card Payment': 'دفع إلكتروني',
}

export function translateAmenity(amenity: string, lang: Language): string {
  if (lang === 'ar') {
    return AMENITY_TRANSLATIONS[amenity] || amenity
  }
  return amenity
}

export const CATEGORY_TRANSLATIONS: Record<string, string> = {
  'Cafe': 'مقهى',
  'Study space': 'مساحة عمل',
  'Restaurant': 'مطعم',
  'Dessert': 'حلويات',
  'Bar': 'بار',
  'Co-working': 'مساحة عمل مشتركة',
  'Library': 'مكتبة',
  'Bakery': 'مخبز',
  'Juice bar': 'عصير بار',
  'Rooftop': 'سطح',
}

export function translateCategory(category: string, lang: Language): string {
  if (lang === 'ar') {
    return CATEGORY_TRANSLATIONS[category] || category
  }
  return category
}

export const DISTRICT_TRANSLATIONS: Record<string, string> = {
  'Sidi Gaber': 'سيدي جابر',
  'Stanley Bay': 'خليج ستانلي',
  'Montaza Corniche': 'كورنيش المنتزه',
  'Montaza': 'المنتزه',
  'Smouha': 'سموحة',
  'Mansheya': 'المنشية',
  'Roushdy': 'رشدي',
  'Bahary (Citadel)': 'بحري (القلعة)',
  'Bahary': 'بحري',
  'Downtown Fouad': 'وسط البلد (فؤاد)',
  'Downtown': 'وسط البلد',
  'Glim': 'جليم',
  'Loran': 'لوران',
  'Miami': 'ميامي',
  'Ibrahimia': 'إبراهيمية',
  'Cleopatra': 'كليوباترا',
}

export function translateDistrict(district: string, lang: Language): string {
  if (lang === 'ar') {
    return DISTRICT_TRANSLATIONS[district] || district
  }
  return district
}

export type TranslationKey = keyof typeof TRANSLATIONS['en']

interface ThemeLanguageContextType {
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

const ThemeLanguageContext = createContext<ThemeLanguageContextType | null>(null)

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

  const setTheme = (t: Theme) => setThemeState(t)
  const toggleTheme = () => setThemeState((prev) => (prev === 'light' ? 'dark' : 'light'))

  const setLanguage = (l: Language) => setLanguageState(l)
  const toggleLanguage = () => setLanguageState((prev) => (prev === 'en' ? 'ar' : 'en'))

  const t = (key: TranslationKey): string => {
    const dict = TRANSLATIONS[language] || TRANSLATIONS['en']
    return dict[key] || TRANSLATIONS['en'][key] || key
  }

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

export function useThemeLanguage() {
  const ctx = useContext(ThemeLanguageContext)
  if (!ctx) {
    throw new Error('useThemeLanguage must be used within a ThemeLanguageProvider')
  }
  return ctx
}
