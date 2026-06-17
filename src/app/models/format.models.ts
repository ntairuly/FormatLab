export type Mode = 'creative' | 'dev' | 'academic';

export type FontStyle = 'plain' | 'serif' | 'sans' | 'monospace';

export interface ProcessingOptions {
  mode: Mode;
  action: string;
  fontStyle: FontStyle;
  prefix: string;
  suffix: string;
  maxWords: number;
  escapeTarget: 'html' | 'json';
  alphabeticalOrder: 'asc' | 'desc';
  lineLengthSort: 'chars' | 'words';
  numberedList: boolean;
}

export interface TextMetrics {
  charactersWithSpaces: number;
  charactersWithoutSpaces: number;
  words: number;
  paragraphs: number;
  estimatedReadMinutes: number;
  exceedsWordLimit: boolean;
}

export interface Preset {
  id: string;
  name: string;
  options: ProcessingOptions;
  isCustom: boolean;
}

export interface SessionHistoryItem {
  id: string;
  timestamp: string;
  mode: Mode;
  action: string;
  input: string;
  output: string;
}

export const MODE_ACTIONS: Record<Mode, string[]> = {
  creative: ['smart-punctuation', 'whitespace-cleaner', 'title-case', 'sentence-case', 'alternating-case'],
  dev: [
    'camel-case',
    'snake-case',
    'pascal-case',
    'screaming-snake-case',
    'kebab-case',
    'straight-quotes',
    'escape-characters',
    'minify',
    'prettify',
  ],
  academic: [
    'merge-broken-rows',
    'deduplicate-lines',
    'sort-alphabetical',
    'sort-by-length',
    'inject-prefix-suffix',
  ],
};

export const DEFAULT_OPTIONS: ProcessingOptions = {
  mode: 'creative',
  action: 'smart-punctuation',
  fontStyle: 'plain',
  prefix: '- ',
  suffix: '',
  maxWords: 300,
  escapeTarget: 'json',
  alphabeticalOrder: 'asc',
  lineLengthSort: 'chars',
  numberedList: false,
};
