// @ts-nocheck
import { leerDb } from '../data/repository.js'; const sinPassword = ({ password, ...perfil }) => perfil;
export async function listar(req, res, next) { try { res.json((await leerDb()).usuarios.map(sinPassword)); } catch (e) { next(e); } }
export async function obtener(req, res, next) { try { const usuario = (await leerDb()).usuarios.find((x) => x.id === Number(req.params.id)); if (!usuario) return res.status(404).json({ error: 'Usuario no encontrado' }); res.json(sinPassword(usuario)); } catch (e) { next(e); } }
