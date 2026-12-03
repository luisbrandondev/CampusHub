// @ts-nocheck
import { leerDb } from '../data/repository.js'; import { reservasPorEstado, ocupacionPorLaboratorio, rankingLaboratorios } from '../../../core-js/estadisticas.js';
export async function obtener(req, res, next) { try { const { laboratorios, reservas } = await leerDb(); res.json({ porEstado: reservasPorEstado(reservas), ocupacionPorLaboratorio: Object.fromEntries(ocupacionPorLaboratorio(reservas)), rankingLaboratorios: rankingLaboratorios(laboratorios, reservas) }); } catch (e) { next(e); } }
