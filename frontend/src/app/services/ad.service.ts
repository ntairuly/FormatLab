import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class AdService {
  private readonly countSubject = new BehaviorSubject(6);
  readonly visibleCount$ = this.countSubject.asObservable();

  get visibleCount(): number {
    return this.countSubject.value;
  }

  loadMore(count = 3): void {
    this.countSubject.next(this.countSubject.value + count);
  }
}
