import jwt from 'jsonwebtoken';
import type { NextFunction, Request, Response } from 'express';
import type { JwtPayload, Usuario } from '../types/modelos.js';

const secreto = () => process.env.JWT_SECRETO ?? 'campushub-secreto-local';

export const firmarToken = (usuario: Usuario): string => jwt.sign(
  { id: usuario.id, rol: usuario.rol }, secreto(), { expiresIn: '2h' },
);

function leerToken(req: Request): JwtPayload | null {
  const [tipo, token] = (req.headers.authorization ?? '').split(' ');
  if (tipo !== 'Bearer' || !token) return null;
  return jwt.verify(token, secreto()) as JwtPayload;
}

export function verificarToken(req: Request, res: Response, next: NextFunction): void {
  try {
    const payload = leerToken(req);
    if (!payload) { res.status(401).json({ error: 'Token requerido' }); return; }
    req.usuario = payload;
    next();
  } catch { res.status(401).json({ error: 'Token inválido o vencido' }); }
}

export function verificarTokenOpcional(req: Request, res: Response, next: NextFunction): void {
  const [tipo, token] = (req.headers.authorization ?? '').split(' ');
  if (tipo !== 'Bearer' || !token) { next(); return; }
  try { req.usuario = jwt.verify(token, secreto()) as JwtPayload; next(); }
  catch { res.status(401).json({ error: 'Token inválido o vencido' }); }
}

export function soloAdmin(req: Request, res: Response, next: NextFunction): void {
  if (req.usuario?.rol === 'admin') next();
  else res.status(403).json({ error: 'Solo administradores' });
}
