import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { HistoryPanelComponent } from './components/history-panel/history-panel';
import { ModePanelComponent } from './components/mode-panel/mode-panel';
import {
  DEFAULT_OPTIONS,
  MODE_ACTIONS,
  Mode,
  Preset,
  ProcessingOptions,
  SessionHistoryItem,
  TextMetrics,
} from './models/format.models';
import { ReadTimePipe } from './pipes/read-time-pipe';
import { FormatProcessorService } from './services/format-processor';
import { LocalStorageService } from './services/local-storage';

const PRESETS_KEY = 'formatlab.presets';
const HISTORY_KEY = 'formatlab.history';
const DRAFT_KEY = 'formatlab.draft';
const HISTORY_LIMIT = 20;

@Component({
  selector: 'app-root',
  imports: [CommonModule, FormsModule, ModePanelComponent, HistoryPanelComponent, ReadTimePipe],
  templateUrl: './app.html',
  styleUrl: './app.css',
})
export class App implements OnInit {
  readonly themes = [
    { id: 'github-light', label: 'GitHub Light' },
    { id: 'github-dark', label: 'GitHub Dark' },
    { id: 'old-book', label: 'Old Book' },
    { id: 'scientific', label: 'Scientific Document' },
    { id: 'aurora', label: 'Aurora' },
    { id: 'sunset', label: 'Sunset' },
  ] as const;

  readonly defaultPresets: Preset[] = [
    {
      id: 'clean-copy',
      name: 'Clean Copy',
      isCustom: false,
      options: { ...DEFAULT_OPTIONS, mode: 'creative', action: 'whitespace-cleaner' },
    },
    {
      id: 'database-ready',
      name: 'Database Ready',
      isCustom: false,
      options: { ...DEFAULT_OPTIONS, mode: 'dev', action: 'snake-case' },
    },
    {
      id: 'essay-polisher',
      name: 'Essay Polisher',
      isCustom: false,
      options: { ...DEFAULT_OPTIONS, mode: 'academic', action: 'merge-broken-rows', maxWords: 1200, fontStyle: 'serif' },
    },
  ];

  customPresets: Preset[] = [];
  history: SessionHistoryItem[] = [];

  inputText = '';
  outputText = '';
  selectedPresetId = '';
  selectedTheme = 'github-light';
  newPresetName = '';
  clipboardStatus = '';

  options: ProcessingOptions = { ...DEFAULT_OPTIONS };
  metrics: TextMetrics = {
    charactersWithSpaces: 0,
    charactersWithoutSpaces: 0,
    words: 0,
    paragraphs: 0,
    estimatedReadMinutes: 0,
    exceedsWordLimit: false,
  };

  constructor(
    private readonly formatProcessor: FormatProcessorService,
    private readonly localStorage: LocalStorageService,
  ) {}

  ngOnInit(): void {
    this.customPresets = this.localStorage.getItem<Preset[]>(PRESETS_KEY, []);
    this.history = this.localStorage.getItem<SessionHistoryItem[]>(HISTORY_KEY, []);

    const draft = this.localStorage.getItem<{ input: string; options: ProcessingOptions; theme: string }>(DRAFT_KEY, {
      input: '',
      options: { ...DEFAULT_OPTIONS },
      theme: 'github-light',
    });

    this.inputText = draft.input;
    this.options = { ...draft.options };
    this.selectedTheme = this.themes.some((theme) => theme.id === draft.theme) ? draft.theme : 'github-light';
    this.ensureActionForMode();
    this.processRealtime();
  }

  get availableActions(): string[] {
    return MODE_ACTIONS[this.options.mode];
  }

  get allPresets(): Preset[] {
    return [...this.defaultPresets, ...this.customPresets];
  }

  get outputClass(): string {
    return `font-${this.options.fontStyle}${this.options.mode === 'dev' ? ' dev-monospace' : ''}`;
  }

  get themeClass(): string {
    return `theme-${this.selectedTheme}`;
  }

  onModeChange(mode: Mode): void {
    this.options = { ...this.options, mode };
    this.ensureActionForMode();
    this.processRealtime();
  }

  onActionChange(action: string): void {
    this.options = { ...this.options, action };
    this.processRealtime();
  }

  onOptionsChange(options: ProcessingOptions): void {
    this.options = { ...options };
    this.processRealtime();
  }

  processRealtime(): void {
    this.outputText = this.formatProcessor.process(this.inputText, this.options);
    this.metrics = this.formatProcessor.getMetrics(this.outputText, this.options.maxWords);
    this.localStorage.setItem(DRAFT_KEY, { input: this.inputText, options: this.options, theme: this.selectedTheme });
  }

  onThemeChange(theme: string): void {
    this.selectedTheme = theme;
    this.processRealtime();
  }

  saveSnapshot(): void {
    if (!this.inputText.trim() && !this.outputText.trim()) {
      return;
    }

    const entry: SessionHistoryItem = {
      id: `${Date.now()}`,
      timestamp: new Date().toISOString(),
      mode: this.options.mode,
      action: this.options.action,
      input: this.inputText,
      output: this.outputText,
    };

    this.history = [entry, ...this.history].slice(0, HISTORY_LIMIT);
    this.localStorage.setItem(HISTORY_KEY, this.history);
  }

  restoreHistory(item: SessionHistoryItem): void {
    this.inputText = item.input;
    this.options = { ...this.options, mode: item.mode, action: item.action };
    this.ensureActionForMode();
    this.processRealtime();
  }

  saveCustomPreset(): void {
    const name = this.newPresetName.trim();

    if (!name) {
      return;
    }

    const preset: Preset = {
      id: `custom-${Date.now()}`,
      name,
      isCustom: true,
      options: { ...this.options },
    };

    this.customPresets = [preset, ...this.customPresets];
    this.localStorage.setItem(PRESETS_KEY, this.customPresets);
    this.newPresetName = '';
  }

  applyPreset(): void {
    const preset = this.allPresets.find((item) => item.id === this.selectedPresetId);

    if (!preset) {
      return;
    }

    this.options = { ...preset.options };
    this.ensureActionForMode();
    this.processRealtime();
  }

  async runClipboardStream(): Promise<void> {
    try {
      const clipboardInput = await navigator.clipboard.readText();
      this.inputText = clipboardInput;
      this.processRealtime();
      await navigator.clipboard.writeText(this.outputText);
      this.clipboardStatus = 'Processed clipboard and copied output.';
      this.saveSnapshot();
    } catch {
      this.clipboardStatus = 'Clipboard stream unavailable in this browser/session.';
    }
  }

  private ensureActionForMode(): void {
    if (!this.availableActions.includes(this.options.action)) {
      this.options = { ...this.options, action: this.availableActions[0] };
    }
  }
}
