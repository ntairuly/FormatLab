import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { I18nService } from '../../services/i18n.service';

@Component({
  selector: 'app-site-footer',
  standalone: true,
  imports: [CommonModule],
  template: `
    <footer class="site-footer">
      <nav class="footer-links" aria-label="Footer navigation">
        <a *ngFor="let link of links" href="#" (click)="$event.preventDefault()">{{ i18n.t(link) }}</a>
      </nav>
      <div class="footer-bottom">
        <select [value]="i18n.language" (change)="onLanguageChange($event)" aria-label="Footer language">
          <option *ngFor="let lang of i18n.languages" [value]="lang.code">{{ lang.label }}</option>
        </select>
        <span class="copyright">{{ i18n.t('copyright') }}</span>
      </div>
    </footer>
  `,
  styles: [
    `
      .site-footer {
        border-top: 1px solid var(--border);
        padding: 2rem 1.5rem 1.5rem;
        margin-top: 2rem;
        background: var(--bg);
      }
      .footer-links {
        display: flex;
        flex-wrap: wrap;
        justify-content: center;
        gap: 0.75rem 1.25rem;
        max-width: 720px;
        margin: 0 auto 1.25rem;
      }
      .footer-links a {
        color: var(--muted);
        text-decoration: none;
        font-size: 0.75rem;
      }
      .footer-links a:hover {
        text-decoration: underline;
        color: var(--text);
      }
      .footer-bottom {
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 0.75rem;
      }
      .footer-bottom select {
        border: none;
        background: transparent;
        color: var(--muted);
        font-size: 0.75rem;
        cursor: pointer;
      }
      .copyright {
        color: var(--muted);
        font-size: 0.7rem;
      }
    `,
  ],
})
export class SiteFooterComponent {
  readonly links = [
    'footerAbout',
    'footerBlog',
    'footerJobs',
    'footerHelp',
    'footerApi',
    'footerPrivacy',
    'footerTerms',
    'footerLocations',
    'footerPopular',
    'footerLite',
    'footerAi',
    'footerThreads',
    'footerContact',
    'footerVerified',
  ];

  constructor(readonly i18n: I18nService) {}

  onLanguageChange(event: Event): void {
    const value = (event.target as HTMLSelectElement).value;
    this.i18n.setLanguage(value as never);
  }
}
