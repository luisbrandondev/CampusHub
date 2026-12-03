import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { tap } from 'rxjs';
import { API_URL } from '../config/api.config';
import { Usuario } from '../modelos';
export const TOKEN_KEY = 'campushub-admin-token';
const USER_KEY = 'campushub-admin-user';
@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly http = inject(HttpClient); private readonly router = inject(Router);
  usuario(): Usuario | null { try { return JSON.parse(localStorage.getItem(USER_KEY) ?? 'null'); } catch { return null; } }
  token() { return localStorage.getItem(TOKEN_KEY); }
  estaAutenticado() { return Boolean(this.token() && this.usuario()?.rol === 'admin'); }
  iniciarSesion(correo: string, password: string) { return this.http.post<{ token: string; usuario: Usuario }>(`${API_URL}/auth/login`, { correo, password }).pipe(tap(({ token, usuario }) => { if (usuario.rol !== 'admin') throw new Error('Esta cuenta no tiene permisos de administración.'); localStorage.setItem(TOKEN_KEY, token); localStorage.setItem(USER_KEY, JSON.stringify(usuario)); })); }
  cerrarSesion() { localStorage.removeItem(TOKEN_KEY); localStorage.removeItem(USER_KEY); this.router.navigate(['/login']); }
}
