import type { JwtPayload } from './modelos.js';
declare global { namespace Express { interface Request { usuario?: JwtPayload; } } }
export {};
