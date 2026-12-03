import { CanActivateFn } from '@angular/router';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from '../services/auth.service';
export const adminGuard: CanActivateFn = (_, state) => { const auth = inject(AuthService); if (auth.estaAutenticado()) return true; return inject(Router).createUrlTree(['/login'], { queryParams: { desde: state.url } }); };
