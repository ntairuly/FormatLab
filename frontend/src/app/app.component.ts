import { CommonModule } from '@angular/common';
import { HttpClient, HttpErrorResponse, HttpHeaders } from '@angular/common/http';
import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';

interface LoginResponse {
  access: string;
  refresh: string;
}

interface Preset {
  id: number;
  name: string;
  input_text: string;
  output_text: string;
  created_at: string;
}

interface HistoryItem {
  id: number;
  input_text: string;
  output_text: string;
  created_at: string;
}

type Language = 'en' | 'ru' | 'kz';
type Theme = 'light' | 'dark' | 'ocean' | 'forest' | 'sunset';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './app.component.html',
  styleUrl: './app.component.scss',
})
export class AppComponent implements OnInit {
  readonly apiBase = 'http://localhost:8000/api';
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
  readonly exports = ['txt', 'pdf', 'docx'];

  readonly translations: Record<Language, Record<string, string>> = {
    en: {
      appName: 'FormatLab',
      input: 'Input',
      output: 'Output',
      placeholder: 'Paste your text here',
      format: 'Format',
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
      authTitle: 'Account',
      presetName: 'Preset name',
      noData: 'No data yet',
      outputHint: 'Download options appear below output',
    },
    ru: {
      appName: 'FormatLab',
      input: 'Ввод',
      output: 'Результат',
      placeholder: 'Вставьте текст',
      format: 'Форматировать',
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
      authTitle: 'Аккаунт',
      presetName: 'Название пресета',
      noData: 'Пока нет данных',
      outputHint: 'Опции скачивания ниже результата',
    },
    kz: {
      appName: 'FormatLab',
      input: 'Кіріс',
      output: 'Нәтиже',
      placeholder: 'Мәтінді осында қойыңыз',
      format: 'Пішімдеу',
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
      authTitle: 'Аккаунт',
      presetName: 'Пресет атауы',
      noData: 'Дерек жоқ',
      outputHint: 'Жүктеу опциялары нәтиженің астында',
    },
  };

  language: Language = 'en';
  theme: Theme = 'light';
  inputText = '';
  outputText = '';
  isFormatting = false;
  authMode: 'login' | 'register' = 'login';
  username = '';
  email = '';
  password = '';
  confirmPassword = '';
  presetName = '';
  message = '';
  accessToken = localStorage.getItem('accessToken') ?? '';
  refreshToken = localStorage.getItem('refreshToken') ?? '';
  presets: Preset[] = [];
  history: HistoryItem[] = [];

  constructor(private readonly http: HttpClient) {}

  ngOnInit(): void {
    const savedLanguage = localStorage.getItem('language') as Language | null;
    const savedTheme = localStorage.getItem('theme') as Theme | null;
    if (savedLanguage && this.languages.some((lang) => lang.code === savedLanguage)) {
      this.language = savedLanguage;
    }
    if (savedTheme && this.themes.some((theme) => theme.value === savedTheme)) {
      this.theme = savedTheme;
    }
    this.applyTheme();
    if (this.isLoggedIn()) {
      this.loadDashboard();
      this.loadProfile();
    }
  }

  t(key: string): string {
    return this.translations[this.language][key] ?? key;
  }

  isLoggedIn(): boolean {
    return Boolean(this.accessToken);
  }

  setLanguage(language: Language): void {
    this.language = language;
    localStorage.setItem('language', language);
    if (this.isLoggedIn()) {
      this.updateProfilePreferences();
    }
  }

  setTheme(theme: Theme): void {
    this.theme = theme;
    localStorage.setItem('theme', theme);
    this.applyTheme();
    if (this.isLoggedIn()) {
      this.updateProfilePreferences();
    }
  }

  applyTheme(): void {
    document.documentElement.setAttribute('data-theme', this.theme);
  }

  formatText(): void {
    if (!this.inputText.trim()) {
      this.message = `${this.t('input')} is required.`;
      return;
    }

    this.isFormatting = true;
    this.outputText = '';
    this.message = '';

    this.http.post<{ output: string }>(`${this.apiBase}/format/`, { text: this.inputText }).subscribe({
      next: (response) => {
        this.outputText = response.output;
        this.isFormatting = false;
        if (this.isLoggedIn()) {
          this.saveHistory();
        }
      },
      error: () => {
        this.outputText = this.inputText.trim().replace(/\s+/g, ' ');
        this.isFormatting = false;
        this.message = 'Backend unavailable: using local formatter.';
      },
    });
  }

  authenticate(): void {
    if (!this.username.trim() || !this.password.trim()) {
      this.message = `${this.t('username')} / ${this.t('password')} required.`;
      return;
    }
    if (this.authMode === 'register') {
      if (!this.confirmPassword.trim() || this.password !== this.confirmPassword) {
        this.message = this.t('confirmPassword');
        return;
      }
      this.http
        .post<LoginResponse>(`${this.apiBase}/auth/register/`, {
          username: this.username.trim(),
          email: this.email.trim(),
          password: this.password,
          confirm_password: this.confirmPassword,
        })
        .subscribe({
          next: (tokens) => this.handleAuth(tokens),
          error: (error: HttpErrorResponse) => (this.message = this.getErrorMessage(error)),
        });
      return;
    }

    this.http
      .post<LoginResponse>(`${this.apiBase}/auth/login/`, {
        username: this.username.trim(),
        password: this.password,
      })
      .subscribe({
        next: (tokens) => this.handleAuth(tokens),
        error: (error: HttpErrorResponse) => (this.message = this.getErrorMessage(error)),
      });
  }

  private handleAuth(tokens: LoginResponse): void {
    this.accessToken = tokens.access;
    this.refreshToken = tokens.refresh;
    localStorage.setItem('accessToken', this.accessToken);
    localStorage.setItem('refreshToken', this.refreshToken);
    this.message = '';
    this.password = '';
    this.confirmPassword = '';
    this.loadDashboard();
    this.updateProfilePreferences();
  }

  logout(): void {
    const refresh = this.refreshToken;
    this.http.post(`${this.apiBase}/auth/logout/`, { refresh }, { headers: this.authHeaders() }).subscribe({
      next: () => this.clearSession(),
      error: () => this.clearSession(),
    });
  }

  private clearSession(): void {
    this.accessToken = '';
    this.refreshToken = '';
    this.presets = [];
    this.history = [];
    localStorage.removeItem('accessToken');
    localStorage.removeItem('refreshToken');
  }

  savePreset(): void {
    if (!this.isLoggedIn() || !this.presetName.trim()) {
      this.message = this.t('presetName');
      return;
    }
    this.http
      .post(
        `${this.apiBase}/presets/`,
        {
          name: this.presetName.trim(),
          input_text: this.inputText,
          output_text: this.outputText,
        },
        { headers: this.authHeaders() }
      )
      .subscribe({
        next: () => {
          this.presetName = '';
          this.loadPresets();
        },
        error: (error: HttpErrorResponse) => (this.message = this.getErrorMessage(error)),
      });
  }

  applyPreset(preset: Preset): void {
    this.inputText = preset.input_text;
    this.outputText = preset.output_text;
  }

  removePreset(id: number): void {
    this.http.delete(`${this.apiBase}/presets/${id}/`, { headers: this.authHeaders() }).subscribe(() => this.loadPresets());
  }

  download(type: string): void {
    if (!this.outputText.trim()) {
      return;
    }
    this.http
      .post(`${this.apiBase}/export/`, { text: this.outputText, type }, { responseType: 'blob' })
      .subscribe((blob) => {
        const url = window.URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `formatlab-output.${type}`;
        link.click();
        window.URL.revokeObjectURL(url);
      });
  }

  private saveHistory(): void {
    this.http
      .post(
        `${this.apiBase}/history/`,
        {
          input_text: this.inputText,
          output_text: this.outputText,
        },
        { headers: this.authHeaders() }
      )
      .subscribe({ next: () => this.loadHistory() });
  }

  private loadDashboard(): void {
    this.loadPresets();
    this.loadHistory();
  }

  private loadPresets(): void {
    this.http.get<Preset[]>(`${this.apiBase}/presets/`, { headers: this.authHeaders() }).subscribe({
      next: (items) => (this.presets = items),
      error: () => (this.presets = []),
    });
  }

  private loadHistory(): void {
    this.http.get<HistoryItem[]>(`${this.apiBase}/history/`, { headers: this.authHeaders() }).subscribe({
      next: (items) => (this.history = items),
      error: () => (this.history = []),
    });
  }

  private loadProfile(): void {
    this.http.get<{ preferred_language?: Language; preferred_theme?: Theme }>(`${this.apiBase}/profile/`, { headers: this.authHeaders() }).subscribe({
      next: (profile) => {
        if (profile.preferred_language) {
          this.language = profile.preferred_language;
          localStorage.setItem('language', this.language);
        }
        if (profile.preferred_theme) {
          this.theme = profile.preferred_theme;
          localStorage.setItem('theme', this.theme);
          this.applyTheme();
        }
      },
    });
  }

  private updateProfilePreferences(): void {
    this.http
      .put(
        `${this.apiBase}/profile/`,
        {
          preferred_language: this.language,
          preferred_theme: this.theme,
        },
        { headers: this.authHeaders() }
      )
      .subscribe({ next: () => undefined, error: () => undefined });
  }

  private authHeaders(): HttpHeaders {
    return new HttpHeaders({ Authorization: `Bearer ${this.accessToken}` });
  }

  private getErrorMessage(error: HttpErrorResponse): string {
    if (error.error && typeof error.error === 'object') {
      const first = Object.values(error.error)[0];
      if (Array.isArray(first)) {
        return String(first[0]);
      }
      return String(first);
    }
    return 'Request failed.';
  }
}
