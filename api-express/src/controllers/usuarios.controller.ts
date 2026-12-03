// @ts-nocheck
import { leerDb } from '../data/repository.js';

function sinPassword({ password, ...perfil }) { return perfil; }

export async function listar(req, res, next) {
  try { const db = await leerDb(); res.json(db.usuarios.map(sinPassword)); } catch (e) { next(e); }
}

export async function obtener(req, res, next) {
  try {
    const db = await leerDb();
    const usuario = db.usuarios.find((item) => item.id === Number(req.params.id));
    if (!usuario) return res.status(404).json({ error: 'Usuario no encontrado' });
    if (req.usuario.rol !== 'admin' && req.usuario.id !== usuario.id) return res.status(403).json({ error: 'Solo puede consultar su propio perfil' });
    res.json(sinPassword(usuario));
  } catch (e) { next(e); }
}
