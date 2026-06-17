import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root',
})
export class LocalStorageService {
  setItem<T>(key: string, value: T): void {
    if (!this.isAvailable()) {
      return;
    }

    window.localStorage.setItem(key, JSON.stringify(value));
  }

  getItem<T>(key: string, fallback: T): T {
    if (!this.isAvailable()) {
      return fallback;
    }

    const raw = window.localStorage.getItem(key);

    if (!raw) {
      return fallback;
    }

    try {
      return JSON.parse(raw) as T;
    } catch {
      return fallback;
    }
  }

  private isAvailable(): boolean {
    return typeof window !== 'undefined' && !!window.localStorage;
  }
}
