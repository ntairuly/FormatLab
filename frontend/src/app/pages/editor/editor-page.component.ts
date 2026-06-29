import { CommonModule } from '@angular/common';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { AppMode, I18nService } from '../../services/i18n.service';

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

interface SessionEntry {
  mode: AppMode;
  input: string;
  output: string;
  at: string;
}

@Component({
  selector: 'app-editor-page',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './editor-page.component.html',
  styleUrl: './editor-page.component.scss',
})
export class EditorPageComponent implements OnInit {
  readonly apiBase = 'http://localhost:8000/api';
  readonly exports = ['txt', 'pdf', 'docx'];

  mode: AppMode = 'creative';
  inputText = '';
  outputText = '';
  hasFormatted = false;
  isFormatting = false;
  message = '';
  presetName = '';
  presets: Preset[] = [];
  history: HistoryItem[] = [];

  constructor(
    readonly i18n: I18nService,
    private readonly auth: AuthService,
    private readonly http: HttpClient,
    private readonly route: ActivatedRoute
  ) {}

  ngOnInit(): void {
    this.route.data.subscribe((data) => {
      this.mode = (data['mode'] as AppMode) ?? 'creative';
      this.outputText = '';
      this.hasFormatted = false;
      this.restoreSession();
    });
    this.loadDashboard();
    this.syncProfile();
  }

  t(key: string): string {
    return this.i18n.t(key);
  }

  modeDescription(): string {
    return this.t(`${this.mode}Desc`);
  }

  wordCount(): number {
    const text = this.hasFormatted ? this.outputText : this.inputText;
    return text.trim() ? text.trim().split(/\s+/).length : 0;
  }

  charCount(): number {
    const text = this.hasFormatted ? this.outputText : this.inputText;
    return text.length;
  }

  readTimeMinutes(): number {
    return Math.max(1, Math.ceil(this.wordCount() / 200));
  }

  formatText(): void {
    if (!this.inputText.trim()) {
      this.message = `${this.t('input')} is required.`;
      return;
    }

    this.isFormatting = true;
    this.outputText = '';
    this.hasFormatted = false;
    this.message = '';

    this.http
      .post<{ output: string }>(
        `${this.apiBase}/format/`,
        { text: this.inputText, mode: this.mode },
        { headers: this.auth.authHeaders() }
      )
      .subscribe({
        next: (response) => {
          this.outputText = response.output;
          this.hasFormatted = true;
          this.isFormatting = false;
          this.saveHistory();
          this.saveSession();
        },
        error: (error: HttpErrorResponse) => {
          this.isFormatting = false;
          if (error.status === 401) {
            this.auth.clearSession();
            return;
          }
          this.message = 'Formatting failed. Please try again.';
        },
      });
  }

  download(type: string): void {
    if (!this.hasFormatted || !this.outputText.trim()) {
      return;
    }
    this.http
      .post(
        `${this.apiBase}/export/`,
        { text: this.outputText, type },
        { headers: this.auth.authHeaders(), responseType: 'blob' }
      )
      .subscribe((blob) => {
        const url = window.URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `formatlab-${this.mode}.${type}`;
        link.click();
        window.URL.revokeObjectURL(url);
      });
  }

  savePreset(): void {
    if (!this.presetName.trim()) {
      this.message = this.t('presetName');
      return;
    }
    this.http
      .post(
        `${this.apiBase}/presets/`,
        { name: this.presetName.trim(), input_text: this.inputText, output_text: this.outputText },
        { headers: this.auth.authHeaders() }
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
    this.hasFormatted = Boolean(preset.output_text);
  }

  removePreset(id: number): void {
    this.http.delete(`${this.apiBase}/presets/${id}/`, { headers: this.auth.authHeaders() }).subscribe(() => this.loadPresets());
  }

  private saveHistory(): void {
    this.http
      .post(
        `${this.apiBase}/history/`,
        { input_text: this.inputText, output_text: this.outputText },
        { headers: this.auth.authHeaders() }
      )
      .subscribe({ next: () => this.loadHistory() });
  }

  private loadDashboard(): void {
    this.loadPresets();
    this.loadHistory();
  }

  private loadPresets(): void {
    this.http.get<Preset[]>(`${this.apiBase}/presets/`, { headers: this.auth.authHeaders() }).subscribe({
      next: (items) => (this.presets = items),
      error: () => (this.presets = []),
    });
  }

  private loadHistory(): void {
    this.http.get<HistoryItem[]>(`${this.apiBase}/history/`, { headers: this.auth.authHeaders() }).subscribe({
      next: (items) => (this.history = items),
      error: () => (this.history = []),
    });
  }

  private syncProfile(): void {
    this.http
      .get<{ preferred_language?: string; preferred_theme?: string }>(`${this.apiBase}/profile/`, {
        headers: this.auth.authHeaders(),
      })
      .subscribe({
        next: (profile) => {
          if (profile.preferred_language) {
            this.i18n.setLanguage(profile.preferred_language as never);
          }
          if (profile.preferred_theme) {
            this.i18n.setTheme(profile.preferred_theme as never);
          }
        },
      });
  }

  private saveSession(): void {
    const key = 'formatlab_session_history';
    const existing: SessionEntry[] = JSON.parse(localStorage.getItem(key) ?? '[]');
    existing.unshift({
      mode: this.mode,
      input: this.inputText.slice(0, 500),
      output: this.outputText.slice(0, 500),
      at: new Date().toISOString(),
    });
    localStorage.setItem(key, JSON.stringify(existing.slice(0, 20)));
  }

  private restoreSession(): void {
    const key = 'formatlab_session_history';
    const existing: SessionEntry[] = JSON.parse(localStorage.getItem(key) ?? '[]');
    const last = existing.find((e) => e.mode === this.mode);
    if (last) {
      this.inputText = last.input;
      this.outputText = last.output;
      this.hasFormatted = Boolean(last.output);
    }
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
