import { create } from 'zustand';

export type UILanguage = 'en' | 'zh' | 'ru' | 'tk' | 'ar';

export interface UILanguageOption {
  code: UILanguage;
  name: string;
  nativeName: string;
  flag: string;
  dir: 'ltr' | 'rtl';
}

export const UI_LANGUAGES: UILanguageOption[] = [
  { code: 'en', name: 'English', nativeName: 'English', flag: '🇬🇧', dir: 'ltr' },
  { code: 'zh', name: 'Chinese', nativeName: '中文', flag: '🇨🇳', dir: 'ltr' },
  { code: 'ru', name: 'Russian', nativeName: 'Русский', flag: '🇷🇺', dir: 'ltr' },
  { code: 'tk', name: 'Turkmen', nativeName: 'Türkmençe', flag: '🇹🇲', dir: 'ltr' },
  { code: 'ar', name: 'Arabic', nativeName: 'العربية', flag: '🇸🇦', dir: 'rtl' },
];

type TranslationKeys = {
  home: string;
  dictionary: string;
  ai_assistant: string;
  settings: string;
  translate: string;
  search: string;
  profile: string;
  login: string;
  register: string;
  sign_in: string;
  sign_out: string;
  logout: string;
  get_started: string;
  continue_as_guest: string;
  upgrade: string;
  favorites: string;
  history: string;
  quiz: string;
  flashcards: string;
  vocabulary: string;
  telegram: string;
  support: string;
  dark_mode: string;
  light_mode: string;
  dashboard: string;
  achievements: string;
  leaderboard: string;
  word_generator: string;
  writing_tools: string;
  language_tools: string;
  install: string;
  send: string;
  cancel: string;
  save: string;
  delete: string;
  edit: string;
  close: string;
  loading: string;
  error: string;
  success: string;
  welcome_back: string;
  create_account: string;
  auto_detect: string;
  response_language: string;
  target_language: string;
};

const translations: Record<UILanguage, TranslationKeys> = {
  en: {
    home: 'Home',
    dictionary: 'Dictionary',
    ai_assistant: 'AI Assistant',
    settings: 'Settings',
    translate: 'Translate',
    search: 'Search',
    profile: 'Profile',
    login: 'Login',
    register: 'Register',
    sign_in: 'Sign In',
    sign_out: 'Sign Out',
    logout: 'Logout',
    get_started: 'Get Started',
    continue_as_guest: 'Continue as Guest',
    upgrade: 'Upgrade',
    favorites: 'Favorites',
    history: 'History',
    quiz: 'Quiz Center',
    flashcards: 'Flashcards',
    vocabulary: 'Vocabulary Library',
    telegram: 'Telegram',
    support: 'Support',
    dark_mode: 'Dark Mode',
    light_mode: 'Light Mode',
    dashboard: 'Dashboard',
    achievements: 'Achievements',
    leaderboard: 'Leaderboard',
    word_generator: 'Word Generator',
    writing_tools: 'Writing Tools',
    language_tools: 'Language Tools',
    install: 'Install',
    send: 'Send',
    cancel: 'Cancel',
    save: 'Save',
    delete: 'Delete',
    edit: 'Edit',
    close: 'Close',
    loading: 'Loading...',
    error: 'Error',
    success: 'Success',
    welcome_back: 'Welcome Back',
    create_account: 'Create Account',
    auto_detect: 'Auto Detect',
    response_language: 'Response Language',
    target_language: 'Target Language',
  },
  zh: {
    home: '首页',
    dictionary: '词典',
    ai_assistant: 'AI 助手',
    settings: '设置',
    translate: '翻译',
    search: '搜索',
    profile: '个人资料',
    login: '登录',
    register: '注册',
    sign_in: '登录',
    sign_out: '退出',
    logout: '退出登录',
    get_started: '开始使用',
    continue_as_guest: '游客模式继续',
    upgrade: '升级',
    favorites: '收藏',
    history: '历史记录',
    quiz: '测验中心',
    flashcards: '闪卡',
    vocabulary: '词汇库',
    telegram: 'Telegram',
    support: '支持',
    dark_mode: '深色模式',
    light_mode: '浅色模式',
    dashboard: '仪表盘',
    achievements: '成就',
    leaderboard: '排行榜',
    word_generator: '词汇生成器',
    writing_tools: '写作工具',
    language_tools: '语言工具',
    install: '安装',
    send: '发送',
    cancel: '取消',
    save: '保存',
    delete: '删除',
    edit: '编辑',
    close: '关闭',
    loading: '加载中...',
    error: '错误',
    success: '成功',
    welcome_back: '欢迎回来',
    create_account: '创建账户',
    auto_detect: '自动检测',
    response_language: '回复语言',
    target_language: '目标语言',
  },
  ru: {
    home: 'Главная',
    dictionary: 'Словарь',
    ai_assistant: 'ИИ Помощник',
    settings: 'Настройки',
    translate: 'Перевод',
    search: 'Поиск',
    profile: 'Профиль',
    login: 'Войти',
    register: 'Регистрация',
    sign_in: 'Войти',
    sign_out: 'Выйти',
    logout: 'Выход',
    get_started: 'Начать',
    continue_as_guest: 'Продолжить как гость',
    upgrade: 'Улучшить',
    favorites: 'Избранное',
    history: 'История',
    quiz: 'Тесты',
    flashcards: 'Карточки',
    vocabulary: 'Словарный запас',
    telegram: 'Telegram',
    support: 'Поддержка',
    dark_mode: 'Тёмная тема',
    light_mode: 'Светлая тема',
    dashboard: 'Панель',
    achievements: 'Достижения',
    leaderboard: 'Рейтинг',
    word_generator: 'Генератор слов',
    writing_tools: 'Письмо',
    language_tools: 'Языковые инструменты',
    install: 'Установить',
    send: 'Отправить',
    cancel: 'Отмена',
    save: 'Сохранить',
    delete: 'Удалить',
    edit: 'Редактировать',
    close: 'Закрыть',
    loading: 'Загрузка...',
    error: 'Ошибка',
    success: 'Успешно',
    welcome_back: 'С возвращением',
    create_account: 'Создать аккаунт',
    auto_detect: 'Автоопределение',
    response_language: 'Язык ответа',
    target_language: 'Целевой язык',
  },
  tk: {
    home: 'Baş sahypa',
    dictionary: 'Sözlük',
    ai_assistant: 'AI kömekçi',
    settings: 'Sazlamalar',
    translate: 'Terjime',
    search: 'Gözle',
    profile: 'Profil',
    login: 'Giriş',
    register: 'Hasap aç',
    sign_in: 'Giriş',
    sign_out: 'Çykyş',
    logout: 'Çykyş',
    get_started: 'Başla',
    continue_as_guest: 'Myhman hökmünde dowam et',
    upgrade: 'Ýokarlandyr',
    favorites: 'Halanlarym',
    history: 'Taryh',
    quiz: 'Synag',
    flashcards: 'Kart öwrenmek',
    vocabulary: 'Söz baýlygy',
    telegram: 'Telegram bot',
    support: 'Goldaw',
    dark_mode: 'Garaňky režim',
    light_mode: 'Ýagty režim',
    dashboard: 'Dolandyryş paneli',
    achievements: 'Üstünlikler',
    leaderboard: 'Reýting',
    word_generator: 'Söz dörediji',
    writing_tools: 'Ýazuw gurallary',
    language_tools: 'Dil gurallary',
    install: 'Gur',
    send: 'Iber',
    cancel: 'Ýatyr',
    save: 'Ýatda sakla',
    delete: 'Poz',
    edit: 'Üýtget',
    close: 'Ýap',
    loading: 'Ýüklenýär...',
    error: 'Ýalňyşlyk',
    success: 'Üstünlik',
    welcome_back: 'Hoş geldiňiz',
    create_account: 'Hasap döret',
    auto_detect: 'Awtomatik kesgitle',
    response_language: 'Jogap dili',
    target_language: 'Maksat dili',
  },
  ar: {
    home: 'الرئيسية',
    dictionary: 'القاموس',
    ai_assistant: 'مساعد الذكاء',
    settings: 'الإعدادات',
    translate: 'ترجمة',
    search: 'بحث',
    profile: 'الملف الشخصي',
    login: 'تسجيل الدخول',
    register: 'تسجيل',
    sign_in: 'تسجيل الدخول',
    sign_out: 'تسجيل الخروج',
    logout: 'خروج',
    get_started: 'ابدأ الآن',
    continue_as_guest: 'المتابعة كضيف',
    upgrade: 'ترقية',
    favorites: 'المفضلة',
    history: 'السجل',
    quiz: 'اختبارات',
    flashcards: 'بطاقات',
    vocabulary: 'المفردات',
    telegram: 'تيليجرام',
    support: 'الدعم',
    dark_mode: 'الوضع الداكن',
    light_mode: 'الوضع الفاتح',
    dashboard: 'لوحة التحكم',
    achievements: 'الإنجازات',
    leaderboard: 'المتصدرين',
    word_generator: 'مولد الكلمات',
    writing_tools: 'أدوات الكتابة',
    language_tools: 'أدوات اللغة',
    install: 'تثبيت',
    send: 'إرسال',
    cancel: 'إلغاء',
    save: 'حفظ',
    delete: 'حذف',
    edit: 'تعديل',
    close: 'إغلاق',
    loading: 'جاري التحميل...',
    error: 'خطأ',
    success: 'نجاح',
    welcome_back: 'مرحباً بعودتك',
    create_account: 'إنشاء حساب',
    auto_detect: 'كشف تلقائي',
    response_language: 'لغة الرد',
    target_language: 'اللغة المستهدفة',
  },
};

function getInitialLang(): UILanguage {
  try {
    const stored = localStorage.getItem('lingua_ui_lang');
    if (stored && translations[stored as UILanguage]) return stored as UILanguage;
  } catch {}
  const browserLang = navigator.language?.split('-')[0] || '';
  if (translations[browserLang as UILanguage]) return browserLang as UILanguage;
  return 'en';
}

interface LanguageState {
  uiLang: UILanguage;
  setUILang: (lang: UILanguage) => void;
  t: (key: keyof TranslationKeys) => string;
}

export const useLanguageStore = create<LanguageState>((set, get) => ({
  uiLang: getInitialLang(),

  setUILang: (lang) => {
    localStorage.setItem('lingua_ui_lang', lang);
    const dir = UI_LANGUAGES.find(l => l.code === lang)?.dir || 'ltr';
    document.documentElement.dir = dir;
    document.documentElement.lang = lang;
    set({ uiLang: lang });
  },

  t: (key) => {
    const { uiLang } = get();
    return translations[uiLang]?.[key] || translations.en[key] || key;
  },
}));
