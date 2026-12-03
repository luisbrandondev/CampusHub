import type { Reserva } from '../types/modelos.js';

export function inicioReserva(reserva: Pick<Reserva, 'fecha' | 'horaInicio'>): number { return new Date(`${reserva.fecha}T${reserva.horaInicio}:00-05:00`).getTime(); }
export function puedeCancelar(reserva: Reserva, usuarioId: number, ahora = Date.now()): boolean { return reserva.usuarioId === usuarioId && ['pendiente', 'aprobada'].includes(reserva.estado) && inicioReserva(reserva) > ahora; }
export function sinReserva(reservas: Reserva[], id: number): Reserva[] { return reservas.filter((reserva) => reserva.id !== id); }
