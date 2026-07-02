import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { HttpErrorResponse } from '@angular/common/http';
import { AuthService } from '../../services/auth.service';
import { I18nService } from '../../services/i18n.service';

@Component({
  selector: 'app-auth-page',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './auth-page.component.html',
  styleUrl: './auth-page.component.scss',
})
export class AuthPageComponent implements OnInit {
  authMode: 'login' | 'register' = 'login';
  username = '';
  email = '';
  password = '';
  confirmPassword = '';
  message = '';

  constructor(
    readonly i18n: I18nService,
    private readonly auth: AuthService,
    private readonly router: Router
  ) {}

  ngOnInit(): void {
    this.i18n.applyTheme();
  }

  authenticate(): void {
    if (!this.username.trim() || !this.password.trim()) {
      this.message = `${this.i18n.t('username')} / ${this.i18n.t('password')} required.`;
      return;
    }
    if (this.authMode === 'register') {
      if (!this.confirmPassword.trim() || this.password !== this.confirmPassword) {
        this.message = this.i18n.t('confirmPassword');
        return;
      }
      this.auth.register(this.username.trim(), this.email.trim(), this.password, this.confirmPassword).subscribe({
        next: () => this.router.navigate(['/dashboard']),
        error: (error: HttpErrorResponse) => (this.message = this.getErrorMessage(error)),
      });
      return;
    }
    this.auth.login(this.username.trim(), this.password).subscribe({
      next: () => this.router.navigate(['/dashboard']),
      error: (error: HttpErrorResponse) => (this.message = this.getErrorMessage(error)),
    });
  }

  private getErrorMessage(error: HttpErrorResponse): string {
    if (error.error && typeof error.error === 'object') {
      const first = Object.values(error.error)[0];
      if (Array.isArray(first)) {
        return String(first[0]);
      }
      return String(first);
    }
    return 'Request failed.';
  }
}
