export type Rol = 'estudiante' | 'admin';
export type EstadoReserva = 'pendiente' | 'aprobada' | 'rechazada';
export type EstadoLaboratorio = 'disponible' | 'mantenimiento';
export interface Usuario { id: number; nombre: string; correo: string; codigo: string; rol: Rol; password: string; }
export interface Laboratorio { id: number; nombre: string; sede: string; capacidad: number; equipos: string[]; estado: EstadoLaboratorio; }
export interface Reserva { id: number; codigo: string; laboratorioId: number; usuarioId: number; fecha: string; horaInicio: string; horaFin: string; motivo: string; estado: EstadoReserva; creadoEn: string; }
export interface BaseDatos { usuarios: Usuario[]; laboratorios: Laboratorio[]; reservas: Reserva[]; }
export interface JwtPayload { id: number; rol: Rol; iat?: number; exp?: number; }
