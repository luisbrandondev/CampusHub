// @ts-nocheck
import { Reserva } from '../../../core-js/modelos.js';
import { validarReserva } from '../../../core-js/validadores.js';
import { leerDb, guardarDb, siguienteId } from '../data/repository.js';
import { error } from '../middlewares/errores.js';
import { puedeCancelar, sinReserva } from '../lib/reservas.js';

function visible(reserva, usuario) {
  return usuario?.rol === 'admin' || reserva.usuarioId === usuario?.id
    ? reserva
    : { ...reserva, usuarioId: undefined };
}

function filtrar(datos, query) {
  for (const campo of ['laboratorioId', 'fecha', 'estado', 'codigo']) {
    if (query[campo] !== undefined) {
      datos = datos.filter((item) => String(item[campo]) === String(query[campo]));
    }
  }
  if (query.fecha_gte !== undefined) datos = datos.filter((item) => item.fecha >= query.fecha_gte);
  if (query.fecha_lte !== undefined) datos = datos.filter((item) => item.fecha <= query.fecha_lte);
  return datos;
}

export async function listar(req, res, next) {
  try {
    const db = await leerDb();
    let datos = db.reservas;
    if (req.query.usuarioId) {
      const id = Number(req.query.usuarioId);
      if (req.usuario.rol !== 'admin' && req.usuario.id !== id) {
        throw error(403, 'No puede consultar reservas de otro usuario');
      }
      datos = datos.filter((item) => item.usuarioId === id);
    }
    res.json(filtrar(datos, req.query).map((item) => visible(item, req.usuario)));
  } catch (e) { next(e); }
}

export async function listarPublico(req, res, next) {
  try {
    if (req.usuario) return await listar(req, res, next);
    if (req.query.usuarioId) throw error(401, 'Token requerido');
    if (!req.query.fecha && !req.query.codigo && !req.query.fecha_gte && !req.query.fecha_lte) {
      throw error(401, 'La consulta pública requiere fecha o código');
    }
    const datos = filtrar((await leerDb()).reservas, req.query);
    res.json(datos.map(({ id, codigo, laboratorioId, fecha, horaInicio, horaFin, estado, creadoEn }) => ({ id, codigo, laboratorioId, fecha, horaInicio, horaFin, estado, creadoEn })));
  } catch (e) { next(e); }
}

export async function obtener(req, res, next) {
  try {
    const reserva = (await leerDb()).reservas.find((item) => item.id === Number(req.params.id));
    if (!reserva) throw error(404, 'Reserva no encontrada');
    if (req.usuario.rol !== 'admin' && reserva.usuarioId !== req.usuario.id) {
      throw error(403, 'Solo puede consultar sus propias reservas');
    }
    res.json(reserva);
  } catch (e) { next(e); }
}

export async function crear(req, res, next) {
  try {
    const db = await leerDb();
    const datos = {
      ...req.body,
      id: siguienteId(db.reservas),
      usuarioId: req.usuario.rol === 'admin' && req.body.usuarioId ? Number(req.body.usuarioId) : req.usuario.id,
      estado: 'pendiente',
      creadoEn: new Date().toISOString(),
      codigo: `RES-${String(siguienteId(db.reservas)).padStart(4, '0')}`,
    };
    const errores = validarReserva(datos);
    if (errores.length) throw error(400, 'Datos de reserva inválidos', errores);
    new Reserva(datos);
    const lab = db.laboratorios.find((item) => item.id === Number(datos.laboratorioId));
    if (!lab) throw error(404, 'Laboratorio no encontrado');
    if (lab.estado === 'mantenimiento') throw error(409, 'El laboratorio está en mantenimiento');
    if (db.reservas.some((item) => new Reserva(item).seCruzaCon(new Reserva(datos)))) {
      throw error(409, 'La reserva se cruza con otra reserva activa');
    }
    db.reservas.push(datos);
    await guardarDb(db);
    res.status(201).json(datos);
  } catch (e) { next(e); }
}

export async function cambiarEstado(req, res, next) {
  try {
    const db = await leerDb();
    const reserva = db.reservas.find((item) => item.id === Number(req.params.id));
    if (!reserva) throw error(404, 'Reserva no encontrada');
    if (!['aprobada', 'rechazada'].includes(req.body?.estado)) {
      throw error(400, 'El estado debe ser aprobada o rechazada');
    }
    const hayCruce = db.reservas.some((item) => item.id !== reserva.id
      && item.estado === 'aprobada'
      && new Reserva(item).seCruzaCon(new Reserva({ ...reserva, estado: 'aprobada' })));
    if (req.body.estado === 'aprobada' && hayCruce) {
      throw error(409, 'No se puede aprobar: existe un cruce de horarios');
    }
    reserva.estado = req.body.estado;
    await guardarDb(db);
    res.json(reserva);
  } catch (e) { next(e); }
}

export async function cancelar(req, res, next) {
  try {
    const db = await leerDb();
    const reserva = db.reservas.find((item) => item.id === Number(req.params.id));
    if (!reserva) throw error(404, 'Reserva no encontrada');
    if (req.usuario.rol !== 'admin' && reserva.usuarioId !== req.usuario.id) {
      throw error(403, 'Solo puede cancelar sus propias reservas');
    }
    if (!puedeCancelar(reserva, reserva.usuarioId, Date.now())) {
      throw error(409, 'Solo puede cancelar reservas pendientes o aprobadas que aún no hayan comenzado');
    }
    db.reservas = sinReserva(db.reservas, reserva.id);
    await guardarDb(db);
    res.json(reserva);
  } catch (e) { next(e); }
}
