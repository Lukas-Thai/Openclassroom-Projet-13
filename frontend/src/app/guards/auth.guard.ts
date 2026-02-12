import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { SessionService } from '../services/session.service';

export const authGuard: CanActivateFn = () => {
  const session = inject(SessionService);
  const router = inject(Router);

  if (!session.isLogged) {
    router.navigate(['/login']);
    return false;
  }
  return true;
};

export const unauthGuard: CanActivateFn = () => {
  const session = inject(SessionService);
  const router = inject(Router);

  if (session.isLogged) {
    if (session.user?.role === 'SUPPORT') {
      router.navigate(['/support']);
    } else {
      router.navigate(['/chat']);
    }
    return false;
  }
  return true;
};

export const customerGuard: CanActivateFn = () => {
  const session = inject(SessionService);
  const router = inject(Router);

  if (session.user?.role !== 'CUSTOMER') {
    router.navigate(['/support']);
    return false;
  }
  return true;
};

export const supportGuard: CanActivateFn = () => {
  const session = inject(SessionService);
  const router = inject(Router);

  if (session.user?.role !== 'SUPPORT') {
    router.navigate(['/chat']);
    return false;
  }
  return true;
};
