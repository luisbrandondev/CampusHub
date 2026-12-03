import type { ErrorRequestHandler, NextFunction, Request, Response } from 'express';

export function registrarPeticion(req: Request, res: Response, next: NextFunction): void {
  const inicio = Date.now();
  res.on('finish', () => console.log(`${req.method} ${req.originalUrl} ${res.statusCode} ${Date.now() - inicio}ms`));
  next();
}

export const manejarErrores: ErrorRequestHandler = (err: Error & { status?: number; errores?: string[] }, req, res, _next) => {
  console.error(err);
  res.status(err.status ?? 500).json({ error: err.message ?? 'Error interno del servidor', ...(err.errores ? { errores: err.errores } : {}) });
};

export function error(status: number, message: string, errores?: string[]): Error & { status: number; errores?: string[] } {
  return Object.assign(new Error(message), { status, errores });
}
