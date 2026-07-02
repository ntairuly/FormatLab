import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { catchError, switchMap, throwError } from 'rxjs';
import { AuthService } from '../services/auth.service';

const AUTH_SKIP_PATHS = ['/auth/login/', '/auth/register/', '/auth/token/refresh/'];

function shouldAttachAuth(url: string): boolean {
  return url.includes('/api/') && !AUTH_SKIP_PATHS.some((path) => url.includes(path));
}

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const auth = inject(AuthService);
  let request = req;

  if (shouldAttachAuth(req.url)) {
    const token = auth.getAccessToken();
    if (token) {
      request = req.clone({ setHeaders: { Authorization: `Bearer ${token}` } });
    }
  }

  return next(request).pipe(
    catchError((error: HttpErrorResponse) => {
      if (error.status !== 401 || !shouldAttachAuth(req.url)) {
        return throwError(() => error);
      }

      return auth.refreshAccessToken().pipe(
        switchMap(() => {
          const retry = req.clone({
            setHeaders: { Authorization: `Bearer ${auth.getAccessToken()}` },
          });
          return next(retry);
        }),
        catchError((refreshError) => {
          auth.clearSession();
          return throwError(() => refreshError);
        })
      );
    })
  );
};
