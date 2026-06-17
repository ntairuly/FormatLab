import { Injectable } from '@angular/core';
import { ProcessingOptions, TextMetrics } from '../models/format.models';

@Injectable({
  providedIn: 'root',
})
export class FormatProcessorService {
  process(text: string, options: ProcessingOptions): string {
    const value = text ?? '';

    if (!value) {
      return '';
    }

    if (options.mode === 'creative') {
      return this.processCreative(value, options);
    }

    if (options.mode === 'dev') {
      return this.processDev(value, options);
    }

    return this.processAcademic(value, options);
  }

  getMetrics(text: string, maxWords: number): TextMetrics {
    const normalized = text.trim();
    const words = normalized ? normalized.split(/\s+/).length : 0;
    const paragraphs = normalized ? normalized.split(/\n\s*\n/).filter(Boolean).length : 0;

    return {
      charactersWithSpaces: text.length,
      charactersWithoutSpaces: text.replace(/\s/g, '').length,
      words,
      paragraphs,
      estimatedReadMinutes: Number((words / 200).toFixed(2)),
      exceedsWordLimit: words > maxWords,
    };
  }

  private processCreative(text: string, options: ProcessingOptions): string {
    switch (options.action) {
      case 'smart-punctuation':
        return this.smartPunctuation(text);
      case 'whitespace-cleaner':
        return this.cleanWhitespace(text);
      case 'title-case':
        return this.toTitleCase(text);
      case 'sentence-case':
        return this.toSentenceCase(text);
      case 'alternating-case':
        return this.toAlternatingCase(text);
      default:
        return text;
    }
  }

  private processDev(text: string, options: ProcessingOptions): string {
    switch (options.action) {
      case 'camel-case':
        return this.toCamelCase(text);
      case 'snake-case':
        return this.wordsToCase(text, '_', false, false);
      case 'pascal-case':
        return this.toPascalCase(text);
      case 'screaming-snake-case':
        return this.wordsToCase(text, '_', true, false);
      case 'kebab-case':
        return this.wordsToCase(text, '-', false, false);
      case 'straight-quotes':
        return text.replace(/[“”]/g, '"').replace(/[‘’]/g, "'");
      case 'escape-characters':
        return this.escapeCharacters(text, options.escapeTarget);
      case 'minify':
        return this.minify(text);
      case 'prettify':
        return this.prettify(text);
      default:
        return text;
    }
  }

  private processAcademic(text: string, options: ProcessingOptions): string {
    switch (options.action) {
      case 'merge-broken-rows':
        return text.replace(/-\n/g, '').replace(/([^\n])\n([^\n])/g, '$1 $2');
      case 'deduplicate-lines':
        return [...new Set(this.lines(text))].join('\n');
      case 'sort-alphabetical':
        return this.lines(text)
          .sort((first, second) =>
            options.alphabeticalOrder === 'asc' ? first.localeCompare(second) : second.localeCompare(first),
          )
          .join('\n');
      case 'sort-by-length':
        return this.lines(text)
          .sort((first, second) => this.measureLine(first, options.lineLengthSort) - this.measureLine(second, options.lineLengthSort))
          .join('\n');
      case 'inject-prefix-suffix':
        return this.lines(text)
          .map((line, index) => {
            const prefix = options.numberedList ? `${index + 1}. ` : options.prefix;
            return `${prefix}${line}${options.suffix}`;
          })
          .join('\n');
      default:
        return text;
    }
  }

  private smartPunctuation(text: string): string {
    return text
      .replace(/--/g, '—')
      .replace(/"([^\"]*)"/g, '“$1”')
      .replace(/'([^']*)'/g, '‘$1’');
  }

  private cleanWhitespace(text: string): string {
    return text
      .split('\n')
      .map((line) => line.trimEnd().replace(/\s{2,}/g, ' '))
      .join('\n')
      .replace(/\n{3,}/g, '\n\n')
      .trim();
  }

  private toTitleCase(text: string): string {
    return text.toLowerCase().replace(/\b\w/g, (char) => char.toUpperCase());
  }

  private toSentenceCase(text: string): string {
    return text
      .toLowerCase()
      .replace(/(^\s*[a-z]|[.!?]\s+[a-z])/g, (segment) => segment.toUpperCase());
  }

  private toAlternatingCase(text: string): string {
    return [...text]
      .map((char, index) => (index % 2 === 0 ? char.toLowerCase() : char.toUpperCase()))
      .join('');
  }

  private wordsToCase(text: string, delimiter: string, uppercaseAll: boolean, capitalizeWords: boolean): string {
    const words = text
      .trim()
      .split(/[^A-Za-z0-9]+/)
      .filter(Boolean);

    if (!words.length) {
      return '';
    }

    return words
      .map((word) => {
        if (uppercaseAll) {
          return word.toUpperCase();
        }

        if (capitalizeWords) {
          return word.charAt(0).toUpperCase() + word.slice(1).toLowerCase();
        }

        return word.toLowerCase();
      })
      .join(delimiter);
  }

  private toCamelCase(text: string): string {
    const pascal = this.wordsToCase(text, '', false, true);
    return pascal ? pascal.charAt(0).toLowerCase() + pascal.slice(1) : '';
  }

  private toPascalCase(text: string): string {
    return this.wordsToCase(text, '', false, true);
  }

  private escapeCharacters(text: string, target: 'html' | 'json'): string {
    if (target === 'html') {
      return text
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
    }

    return text
      .replace(/\\/g, '\\\\')
      .replace(/"/g, '\\"')
      .replace(/\n/g, '\\n')
      .replace(/\t/g, '\\t');
  }

  private minify(text: string): string {
    try {
      return JSON.stringify(JSON.parse(text));
    } catch {
      return text.replace(/\s+/g, ' ').trim();
    }
  }

  private prettify(text: string): string {
    try {
      return JSON.stringify(JSON.parse(text), null, 2);
    } catch {
      return text
        .split(';')
        .map((line) => line.trim())
        .filter(Boolean)
        .join(';\n');
    }
  }

  private lines(text: string): string[] {
    return text
      .split('\n')
      .map((line) => line.trim())
      .filter(Boolean);
  }

  private measureLine(line: string, mode: 'chars' | 'words'): number {
    return mode === 'words' ? line.split(/\s+/).filter(Boolean).length : line.length;
  }
}
