import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink, RouterOutlet } from '@angular/router';
import { HttpClient } from '@angular/common/http';
import { SiteFooterComponent } from '../../components/site-footer/site-footer.component';
import { AuthService } from '../../services/auth.service';
import { I18nService, Language, Theme } from '../../services/i18n.service';

@Component({
  selector: 'app-shell',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterOutlet, RouterLink, SiteFooterComponent],
  templateUrl: './shell.component.html',
  styleUrl: './shell.component.scss',
})
export class ShellComponent implements OnInit {
  constructor(
    readonly i18n: I18nService,
    private readonly auth: AuthService,
    private readonly http: HttpClient,
    private readonly router: Router
  ) {}

  ngOnInit(): void {
    this.i18n.applyTheme();
    if (!this.auth.isLoggedIn() && !this.router.url.startsWith('/auth')) {
      this.router.navigate(['/auth']);
    }
  }

  isAuthPage(): boolean {
    return this.router.url.startsWith('/auth');
  }

  isLoggedIn(): boolean {
    return this.auth.isLoggedIn();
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
