import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Router } from '@angular/router';
import { Observable, tap } from 'rxjs';

interface LoginResponse {
  access: string;
  refresh: string;
}

@Injectable({ providedIn: 'root' })
export class AuthService {
  readonly apiBase = 'http://localhost:8000/api';

  constructor(
    private readonly http: HttpClient,
    private readonly router: Router
  ) {}

  isLoggedIn(): boolean {
    return Boolean(localStorage.getItem('accessToken'));
  }

  getAccessToken(): string {
    return localStorage.getItem('accessToken') ?? '';
  }

  authHeaders(): HttpHeaders {
    return new HttpHeaders({ Authorization: `Bearer ${this.getAccessToken()}` });
  }

  login(username: string, password: string): Observable<LoginResponse> {
    return this.http
      .post<LoginResponse>(`${this.apiBase}/auth/login/`, { username, password })
      .pipe(tap((tokens) => this.storeTokens(tokens)));
  }

  register(username: string, email: string, password: string, confirmPassword: string): Observable<LoginResponse> {
    return this.http
      .post<LoginResponse>(`${this.apiBase}/auth/register/`, {
        username,
        email,
        password,
        confirm_password: confirmPassword,
      })
      .pipe(tap((tokens) => this.storeTokens(tokens)));
  }

  logout(): void {
    const refresh = localStorage.getItem('refreshToken') ?? '';
    this.http
      .post(`${this.apiBase}/auth/logout/`, { refresh }, { headers: this.authHeaders() })
      .subscribe({ next: () => this.clearSession(), error: () => this.clearSession() });
  }

  private storeTokens(tokens: LoginResponse): void {
    localStorage.setItem('accessToken', tokens.access);
    localStorage.setItem('refreshToken', tokens.refresh);
  }

  clearSession(): void {
    localStorage.removeItem('accessToken');
    localStorage.removeItem('refreshToken');
    this.router.navigate(['/auth']);
  }
}
