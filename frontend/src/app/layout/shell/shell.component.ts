import { CommonModule } from '@angular/common';
import { AfterViewInit, Component, ElementRef, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { HttpClient } from '@angular/common/http';
import { AdColumnComponent } from '../../components/ad-column/ad-column.component';
import { SiteFooterComponent } from '../../components/site-footer/site-footer.component';
import { AuthService } from '../../services/auth.service';
import { AdService } from '../../services/ad.service';
import { I18nService, Language, Theme } from '../../services/i18n.service';

@Component({
  selector: 'app-shell',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    RouterOutlet,
    RouterLink,
    RouterLinkActive,
    AdColumnComponent,
    SiteFooterComponent,
  ],
  templateUrl: './shell.component.html',
  styleUrl: './shell.component.scss',
})
export class ShellComponent implements OnInit, AfterViewInit, OnDestroy {
  @ViewChild('scrollSentinel') scrollSentinel?: ElementRef<HTMLElement>;

  readonly navItems = [
    { path: '/workspace', key: 'navWorkspace' },
    { path: '/workspace/plot', key: 'navPlot' },
    { path: '/workspace/characters', key: 'navCharacters' },
    { path: '/workspace/knowledge', key: 'navKnowledge' },
  ];

  private scrollObserver?: IntersectionObserver;

  constructor(
    readonly i18n: I18nService,
    private readonly auth: AuthService,
    private readonly adService: AdService,
    private readonly http: HttpClient,
    private readonly router: Router
  ) {}

  ngOnInit(): void {
    this.i18n.applyTheme();
    if (!this.auth.isLoggedIn() && !this.router.url.startsWith('/auth')) {
      this.router.navigate(['/auth']);
    }
  }

  ngAfterViewInit(): void {
    if (this.scrollSentinel?.nativeElement) {
      this.scrollObserver = new IntersectionObserver(
        (entries) => {
          if (entries.some((e) => e.isIntersecting)) {
            this.adService.loadMore(3);
          }
        },
        { root: null, rootMargin: '200px', threshold: 0 }
      );
      this.scrollObserver.observe(this.scrollSentinel.nativeElement);
    }
  }

  ngOnDestroy(): void {
    this.scrollObserver?.disconnect();
  }

  isAuthPage(): boolean {
    return this.router.url.startsWith('/auth');
  }

  isLoggedIn(): boolean {
    return this.auth.isLoggedIn();
  }

  showAds(): boolean {
    return this.isLoggedIn() && !this.isAuthPage();
  }

  setLanguage(language: Language): void {
    this.i18n.setLanguage(language);
    if (this.auth.isLoggedIn()) {
      this.updateProfile();
    }
  }

  setTheme(theme: Theme): void {
    this.i18n.setTheme(theme);
    if (this.auth.isLoggedIn()) {
      this.updateProfile();
    }
  }

  logout(): void {
    this.auth.logout();
  }

  private updateProfile(): void {
    this.http
      .put(
        'http://localhost:8000/api/profile/',
        { preferred_language: this.i18n.language, preferred_theme: this.i18n.theme },
        { headers: this.auth.authHeaders() }
      )
      .subscribe();
  }
}
