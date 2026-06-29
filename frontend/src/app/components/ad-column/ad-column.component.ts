import { CommonModule } from '@angular/common';
import { AfterViewInit, Component, ElementRef, OnDestroy, ViewChild } from '@angular/core';
import { I18nService } from '../../services/i18n.service';

interface AdItem {
  id: number;
  imageUrl: string;
  title: string;
  subtitle: string;
}

const AD_TITLES = [
  'CloudSync Pro',
  'DevTools Plus',
  'WriteBetter AI',
  'StudyMaster',
  'CodeFlow IDE',
  'PaperPal',
  'TextCraft',
  'DataLens',
];

@Component({
  selector: 'app-ad-column',
  standalone: true,
  imports: [CommonModule],
  template: `
    <aside class="ad-column" #scrollContainer (scroll)="onScroll()">
      <div class="ad-header">{{ i18n.t('adLabel') }}</div>
      <div class="ad-list">
        <article *ngFor="let ad of ads" class="ad-card">
          <img [src]="ad.imageUrl" [alt]="ad.title" loading="lazy" />
          <div class="ad-copy">
            <strong>{{ ad.title }}</strong>
            <span>{{ ad.subtitle }}</span>
          </div>
        </article>
        <div #sentinel class="ad-sentinel"></div>
      </div>
    </aside>
  `,
  styles: [
    `
      .ad-column {
        width: 160px;
        min-width: 160px;
        max-height: calc(100vh - 64px);
        overflow-y: auto;
        position: sticky;
        top: 64px;
        padding: 0.5rem;
        scrollbar-width: thin;
      }
      .ad-header {
        font-size: 0.7rem;
        text-transform: uppercase;
        letter-spacing: 0.05em;
        color: var(--muted);
        margin-bottom: 0.5rem;
        text-align: center;
      }
      .ad-list {
        display: flex;
        flex-direction: column;
        gap: 0.75rem;
      }
      .ad-card {
        border: 1px solid var(--border);
        border-radius: 10px;
        overflow: hidden;
        background: var(--panel);
      }
      .ad-card img {
        width: 100%;
        height: 100px;
        object-fit: cover;
        display: block;
      }
      .ad-copy {
        padding: 0.5rem;
        display: flex;
        flex-direction: column;
        gap: 0.2rem;
        font-size: 0.75rem;
      }
      .ad-copy strong {
        color: var(--text);
      }
      .ad-copy span {
        color: var(--muted);
        font-size: 0.65rem;
      }
      .ad-sentinel {
        height: 1px;
      }
      @media (max-width: 1100px) {
        .ad-column {
          display: none;
        }
      }
    `,
  ],
})
export class AdColumnComponent implements AfterViewInit, OnDestroy {
  @ViewChild('scrollContainer') scrollContainer?: ElementRef<HTMLElement>;
  @ViewChild('sentinel') sentinel?: ElementRef<HTMLElement>;

  ads: AdItem[] = [];
  private nextId = 0;
  private observer?: IntersectionObserver;
  private loading = false;

  constructor(readonly i18n: I18nService) {}

  ngAfterViewInit(): void {
    this.loadMoreAds(4);
    if (this.sentinel?.nativeElement) {
      this.observer = new IntersectionObserver(
        (entries) => {
          if (entries.some((e) => e.isIntersecting)) {
            this.loadMoreAds(2);
          }
        },
        { root: this.scrollContainer?.nativeElement, threshold: 0.1 }
      );
      this.observer.observe(this.sentinel.nativeElement);
    }
  }

  ngOnDestroy(): void {
    this.observer?.disconnect();
  }

  onScroll(): void {
    const el = this.scrollContainer?.nativeElement;
    if (!el || this.loading) {
      return;
    }
    if (el.scrollTop + el.clientHeight >= el.scrollHeight - 80) {
      this.loadMoreAds(2);
    }
  }

  private loadMoreAds(count: number): void {
    if (this.loading) {
      return;
    }
    this.loading = true;
    for (let i = 0; i < count; i++) {
      const id = this.nextId++;
      const title = AD_TITLES[id % AD_TITLES.length];
      this.ads.push({
        id,
        imageUrl: `https://picsum.photos/seed/formatlab-ad-${id}/160/100`,
        title,
        subtitle: 'Try free today',
      });
    }
    this.loading = false;
  }
}
