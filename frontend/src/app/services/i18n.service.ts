import { Injectable } from '@angular/core';

export type Language = 'en' | 'ru' | 'kz';
export type Theme = 'light' | 'dark' | 'ocean' | 'forest' | 'sunset';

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
      navWorkspace: 'Creative Workspace',
      navPlot: 'Plot Generator',
      navCharacters: 'Character Creator',
      navKnowledge: 'Knowledge Base',
      login: 'Login',
      register: 'Register',
      logout: 'Logout',
      username: 'Username',
      email: 'Email',
      password: 'Password',
      confirmPassword: 'Confirm Password',
      authTitle: 'Sign in to FormatLab',
      authSubtitle: 'Login or register to open your writer workspace',
      adLabel: 'Sponsored',
      heroPlaceholder:
        'Lorem ipsum dolor sit amet, consectetur adipiscing elit. Your next chapter begins here — structure the chaos before you write.',
      storyStarter: 'Story Starter',
      currentPrompt: 'Current Prompt:',
      randomSeed: 'Random Seed',
      carbon: 'Carbon',
      characterLab: 'Character Lab',
      charName: 'Name',
      charAge: 'Age',
      charArchetype: 'Archetype / AM',
      charMotivation: 'Motivation',
      charSecret: 'Secret',
      charFlaw: 'Defining Flaw',
      worldBuilder: 'World Builder',
      worldLocation: 'Location Details',
      worldFlora: 'Flora / Fauna',
      worldMagic: 'Magic System Notes',
      templatesGallery: 'Templates Gallery',
      templateScene: 'Scene Structure',
      templateDialogue: 'Dialogue Flow',
      templateChapter: 'Chapter Arc',
      download: 'Download',
      regenerate: 'Regenerate',
      loadingWorkspace: 'Loading your workspace…',
      footerAbout: 'About',
      footerBlog: 'Blog',
      footerJobs: 'Jobs',
      footerHelp: 'Help',
      footerApi: 'API',
      footerPrivacy: 'Privacy',
      footerTerms: 'Terms',
      footerLocations: 'Locations',
      footerPopular: 'Popular',
      footerLite: 'FormatLab Lite',
      footerAi: 'FormatLab AI',
      footerThreads: 'Threads',
      footerContact: 'Contact uploading and non-users',
      footerVerified: 'FormatLab Verified',
      copyright: '© 2026 FormatLab',
    },
    ru: {
      appName: 'FormatLab',
      navWorkspace: 'Творческое пространство',
      navPlot: 'Генератор сюжета',
      navCharacters: 'Создание персонажей',
      navKnowledge: 'База знаний',
      login: 'Войти',
      register: 'Регистрация',
      logout: 'Выйти',
      username: 'Имя пользователя',
      email: 'Эл. почта',
      password: 'Пароль',
      confirmPassword: 'Подтвердите пароль',
      authTitle: 'Войдите в FormatLab',
      authSubtitle: 'Войдите или зарегистрируйтесь, чтобы открыть рабочее пространство',
      adLabel: 'Реклама',
      heroPlaceholder:
        'Ваш следующий роман начинается здесь — структурируйте хаос, прежде чем писать.',
      storyStarter: 'Сюжетные завязки',
      currentPrompt: 'Текущий промпт:',
      randomSeed: 'Случайное зерно',
      carbon: 'Объём',
      characterLab: 'Лаборатория персонажей',
      charName: 'Имя',
      charAge: 'Возраст',
      charArchetype: 'Архетип / AM',
      charMotivation: 'Мотивация',
      charSecret: 'Тайна',
      charFlaw: 'Главный недостаток',
      worldBuilder: 'Конструктор мира',
      worldLocation: 'Локация',
      worldFlora: 'Флора / фауна',
      worldMagic: 'Магическая система',
      templatesGallery: 'Галерея шаблонов',
      templateScene: 'Структура сцены',
      templateDialogue: 'План диалога',
      templateChapter: 'Арка главы',
      download: 'Скачать',
      regenerate: 'Обновить',
      loadingWorkspace: 'Загрузка рабочего пространства…',
      footerAbout: 'О нас',
      footerBlog: 'Блог',
      footerJobs: 'Вакансии',
      footerHelp: 'Справка',
      footerApi: 'API',
      footerPrivacy: 'Конфиденциальность',
      footerTerms: 'Условия',
      footerLocations: 'Локации',
      footerPopular: 'Популярное',
      footerLite: 'FormatLab Lite',
      footerAi: 'FormatLab AI',
      footerThreads: 'Threads',
      footerContact: 'Контакты',
      footerVerified: 'FormatLab Verified',
      copyright: '© 2026 FormatLab',
    },
    kz: {
      appName: 'FormatLab',
      navWorkspace: 'Шығармашылық кеңістік',
      navPlot: 'Сюжет генераторы',
      navCharacters: 'Кейіпкер жасау',
      navKnowledge: 'Білім базасы',
      login: 'Кіру',
      register: 'Тіркелу',
      logout: 'Шығу',
      username: 'Пайдаланушы аты',
      email: 'Эл. пошта',
      password: 'Құпия сөз',
      confirmPassword: 'Құпия сөзді растау',
      authTitle: 'FormatLab-қа кіріңіз',
      authSubtitle: 'Жазушы кеңістігін ашу үшін тіркеліңіз немесе кіріңіз',
      adLabel: 'Жарнама',
      heroPlaceholder: 'Келесі тарауыңыз осында басталады — хаосты құрылымдаңыз.',
      storyStarter: 'Сюжет бастамалары',
      currentPrompt: 'Ағымдағы промпт:',
      randomSeed: 'Кездейсоқ тұқым',
      carbon: 'Көлем',
      characterLab: 'Кейіпкер зертханасы',
      charName: 'Аты',
      charAge: 'Жасы',
      charArchetype: 'Архетип / AM',
      charMotivation: 'Мотивация',
      charSecret: 'Құпия',
      charFlaw: 'Негізгі кемшілік',
      worldBuilder: 'Әлем конструкторы',
      worldLocation: 'Орын',
      worldFlora: 'Флора / фауна',
      worldMagic: 'Сиқыр жүйесі',
      templatesGallery: 'Үлгілер галереясы',
      templateScene: 'Сцена құрылымы',
      templateDialogue: 'Диалог жоспары',
      templateChapter: 'Тарау аркасы',
      download: 'Жүктеу',
      regenerate: 'Жаңарту',
      loadingWorkspace: 'Жұмыс кеңістігі жүктелуде…',
      footerAbout: 'Біз туралы',
      footerBlog: 'Блог',
      footerJobs: 'Жұмыс',
      footerHelp: 'Көмек',
      footerApi: 'API',
      footerPrivacy: 'Құпиялылық',
      footerTerms: 'Шарттар',
      footerLocations: 'Орындар',
      footerPopular: 'Танымал',
      footerLite: 'FormatLab Lite',
      footerAi: 'FormatLab AI',
      footerThreads: 'Threads',
      footerContact: 'Байланыс',
      footerVerified: 'FormatLab Verified',
      copyright: '© 2026 FormatLab',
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
