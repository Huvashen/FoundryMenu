import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, throwError } from 'rxjs';
import { AdminAuthService } from '../services/admin-auth.service';

export const adminAuthInterceptor: HttpInterceptorFn = (req, next) => {
  const adminAuth = inject(AdminAuthService);
  const router = inject(Router);
  const token = typeof window !== 'undefined' ? window.localStorage.getItem('foundry-menu-admin-token') : null;

  if (!token || !req.url.startsWith('/api')) {
    return next(req);
  }

  return next(
    req.clone({
      setHeaders: {
        Authorization: `Bearer ${token}`
      }
    })
  ).pipe(
    catchError((error: unknown) => {
      if (
        error instanceof HttpErrorResponse &&
        (error.status === 401 || error.status === 403) &&
        typeof window !== 'undefined' &&
        window.location.pathname.startsWith('/admin')
      ) {
        adminAuth.logout();
        void router.navigate(['/admin/login'], {
          queryParams: { expired: '1' }
        });
      }

      return throwError(() => error);
    })
  );
};
