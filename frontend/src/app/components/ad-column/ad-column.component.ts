import { CommonModule } from '@angular/common';
import { Component, OnDestroy, OnInit } from '@angular/core';
import { Subscription } from 'rxjs';
import { I18nService } from '../../services/i18n.service';
import { AdService } from '../../services/ad.service';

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
  'GrammarGo',
  'CiteRight',
  'ScriptPad',
  'LexiFlow',
];

@Component({
  selector: 'app-ad-column',
  standalone: true,
  imports: [CommonModule],
  template: `
    <aside class="ad-column">
      <div class="ad-header">{{ i18n.t('adLabel') }}</div>
      <div class="ad-list">
        <article *ngFor="let ad of visibleAds" class="ad-card">
          <img [src]="ad.imageUrl" [alt]="ad.title" loading="lazy" />
          <div class="ad-copy">
            <strong>{{ ad.title }}</strong>
            <span>{{ ad.subtitle }}</span>
          </div>
        </article>
      </div>
    </aside>
  `,
  styles: [
    `
      .ad-column {
        width: 110px;
        min-width: 110px;
        padding: 0.35rem 0.2rem 2rem;
        align-self: stretch;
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
        height: 70px;
        object-fit: cover;
        display: block;
      }
      .ad-copy {
        padding: 0.35rem;
        display: flex;
        flex-direction: column;
        gap: 0.15rem;
        font-size: 0.65rem;
      }
      .ad-copy strong {
        color: var(--text);
      }
      .ad-copy span {
        color: var(--muted);
        font-size: 0.65rem;
      }
      @media (max-width: 1100px) {
        .ad-column {
          display: none;
        }
      }
    `,
  ],
})
export class AdColumnComponent implements OnInit, OnDestroy {
  private readonly pool: AdItem[] = [];
  visibleAds: AdItem[] = [];
  private sub?: Subscription;

  constructor(
    readonly i18n: I18nService,
    private readonly adService: AdService
  ) {
    for (let i = 0; i < 40; i++) {
      this.pool.push({
        id: i,
        imageUrl: `https://picsum.photos/seed/formatlab-ad-${i}/110/70`,
        title: AD_TITLES[i % AD_TITLES.length],
        subtitle: 'Try free today',
      });
    }
  }

  ngOnInit(): void {
    this.syncAds(this.adService.visibleCount);
    this.sub = this.adService.visibleCount$.subscribe((count) => this.syncAds(count));
  }

  ngOnDestroy(): void {
    this.sub?.unsubscribe();
  }

  private syncAds(count: number): void {
    this.visibleAds = this.pool.slice(0, Math.min(count, this.pool.length));
  }
}
