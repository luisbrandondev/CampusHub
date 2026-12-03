import assert from 'node:assert/strict'; import { test } from 'node:test'; import { puedeCancelar, sinReserva } from './reservas.js'; import type { Reserva } from '../types/modelos.js';
const base: Reserva = { id: 21, codigo: 'RES-0021', laboratorioId: 1, usuarioId: 3, fecha: '2099-12-15', horaInicio: '08:00', horaFin: '09:00', motivo: 'Prueba', estado: 'aprobada', creadoEn: '' };
test('permite cancelar una reserva propia aprobada futura', () => assert.equal(puedeCancelar(base, 3, Date.parse('2099-12-01T00:00:00-05:00')), true));
test('permite cancelar una reserva propia pendiente futura', () => assert.equal(puedeCancelar({ ...base, estado: 'pendiente' }, 3, Date.parse('2099-12-01T00:00:00-05:00')), true));
test('rechaza cancelar una reserva ajena o pasada', () => { assert.equal(puedeCancelar(base, 4), false); assert.equal(puedeCancelar(base, 3, Date.parse('2100-01-01T00:00:00-05:00')), false); });
test('libera el horario al retirar la reserva', () => assert.equal(sinReserva([base], base.id).length, 0));
