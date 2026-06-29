import { Injectable } from '@angular/core';

export type Language = 'en' | 'ru' | 'kz';
export type Theme = 'light' | 'dark' | 'ocean' | 'forest' | 'sunset';
export type AppMode = 'creative' | 'dev' | 'academic';

@Injectable({ providedIn: 'root' })
export class I18nService {
  readonly languages: { code: Language; label: string }[] = [
    { code: 'en', label: 'English' },
    { code: 'ru', label: 'Русский' },
    { code: 'kz', label: 'Қазақша' },
  ];
  readonly themes: { value: Theme; label: string }[] = [
    { value: 'light', label: 'Light' },
    { value: 'dark', label: 'Dark' },
    { value: 'ocean', label: 'Ocean' },
    { value: 'forest', label: 'Forest' },
    { value: 'sunset', label: 'Sunset' },
  ];

  private readonly translations: Record<Language, Record<string, string>> = {
    en: {
      appName: 'FormatLab',
      input: 'Input',
      output: 'Formatted output',
      placeholder: 'Paste your text here',
      format: 'Format text',
      formatHint: 'Output appears only after you press Format',
      loading: 'Formatting...',
      login: 'Login',
      register: 'Register',
      logout: 'Logout',
      username: 'Username',
      email: 'Email',
      password: 'Password',
      confirmPassword: 'Confirm Password',
      savePreset: 'Save preset',
      presets: 'Saved presets',
      history: 'History',
      download: 'Download',
      authTitle: 'Sign in to FormatLab',
      authSubtitle: 'Login or register to access all formatting modes',
      presetName: 'Preset name',
      noData: 'No data yet',
      outputHint: 'Download options appear below output',
      creative: 'Creative',
      dev: 'Dev',
      academic: 'Academic',
      creativeDesc: 'Smart quotes, dashes, case transforms for writers',
      devDesc: 'Case converters, escaping, minify/prettify for code',
      academicDesc: 'PDF repair, dedup, sorting, bullets for research',
      adLabel: 'Sponsored',
      wordCount: 'Words',
      charCount: 'Characters',
      readTime: 'Read time',
      min: 'min',
    },
    ru: {
      appName: 'FormatLab',
      input: 'Ввод',
      output: 'Форматированный результат',
      placeholder: 'Вставьте текст',
      format: 'Форматировать',
      formatHint: 'Результат появится только после нажатия кнопки',
      loading: 'Форматирование...',
      login: 'Войти',
      register: 'Регистрация',
      logout: 'Выйти',
      username: 'Имя пользователя',
      email: 'Эл. почта',
      password: 'Пароль',
      confirmPassword: 'Подтвердите пароль',
      savePreset: 'Сохранить пресет',
      presets: 'Сохраненные пресеты',
      history: 'История',
      download: 'Скачать',
      authTitle: 'Войдите в FormatLab',
      authSubtitle: 'Войдите или зарегистрируйтесь для доступа ко всем режимам',
      presetName: 'Название пресета',
      noData: 'Пока нет данных',
      outputHint: 'Опции скачивания ниже результата',
      creative: 'Творческий',
      dev: 'Разработка',
      academic: 'Академический',
      creativeDesc: 'Умные кавычки, тире, регистр для писателей',
      devDesc: 'Регистры, экранирование, минификация для кода',
      academicDesc: 'Восстановление PDF, дедуп, сортировка, списки',
      adLabel: 'Реклама',
      wordCount: 'Слова',
      charCount: 'Символы',
      readTime: 'Время чтения',
      min: 'мин',
    },
    kz: {
      appName: 'FormatLab',
      input: 'Кіріс',
      output: 'Пішімделген нәтиже',
      placeholder: 'Мәтінді осында қойыңыз',
      format: 'Пішімдеу',
      formatHint: 'Нәтиже тек батырманы басқаннан кейін пайда болады',
      loading: 'Пішімделуде...',
      login: 'Кіру',
      register: 'Тіркелу',
      logout: 'Шығу',
      username: 'Пайдаланушы аты',
      email: 'Эл. пошта',
      password: 'Құпия сөз',
      confirmPassword: 'Құпия сөзді растау',
      savePreset: 'Пресетті сақтау',
      presets: 'Сақталған пресеттер',
      history: 'Тарих',
      download: 'Жүктеу',
      authTitle: 'FormatLab-қа кіріңіз',
      authSubtitle: 'Барлық режимдерге кіру үшін тіркеліңіз немесе кіріңіз',
      presetName: 'Пресет атауы',
      noData: 'Дерек жоқ',
      outputHint: 'Жүктеу опциялары нәтиженің астында',
      creative: 'Шығармашылық',
      dev: 'Әзірлеу',
      academic: 'Академиялық',
      creativeDesc: 'Ақылды тырнақшалар, сызықшалар, регистр',
      devDesc: 'Регистр, экрандау, минификация',
      academicDesc: 'PDF қалпына келтіру, дедуп, сұрыптау',
      adLabel: 'Жарнама',
      wordCount: 'Сөздер',
      charCount: 'Таңбалар',
      readTime: 'Оқу уақыты',
      min: 'мин',
    },
  };

  language: Language = (localStorage.getItem('language') as Language) || 'en';
  theme: Theme = (localStorage.getItem('theme') as Theme) || 'light';

  t(key: string): string {
    return this.translations[this.language][key] ?? key;
  }

  setLanguage(language: Language): void {
    this.language = language;
    localStorage.setItem('language', language);
  }

  setTheme(theme: Theme): void {
    this.theme = theme;
    localStorage.setItem('theme', theme);
    document.documentElement.setAttribute('data-theme', theme);
  }

  applyTheme(): void {
    document.documentElement.setAttribute('data-theme', this.theme);
  }
}
