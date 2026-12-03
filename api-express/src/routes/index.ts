// @ts-nocheck
import { Router } from 'express';
import { login } from '../controllers/auth.controller.js';
import * as labs from '../controllers/laboratorios.controller.js';
import * as reservas from '../controllers/reservas.controller.js';
import { listar as listarUsuarios, obtener as usuario } from '../controllers/usuarios.controller.js';
import { obtener as estadisticas } from '../controllers/estadisticas.controller.js';
import { verificarToken, verificarTokenOpcional, soloAdmin } from '../middlewares/auth.js';

export const router = Router();
router.post('/auth/login', login);
router.get('/laboratorios', labs.listar);
router.get('/laboratorios/:id', labs.obtener);
router.post('/laboratorios', verificarToken, soloAdmin, labs.crear);
router.put('/laboratorios/:id', verificarToken, soloAdmin, labs.actualizar);
router.delete('/laboratorios/:id', verificarToken, soloAdmin, labs.eliminar);
router.get('/reservas', verificarTokenOpcional, reservas.listarPublico);
router.get('/reservas/:id', verificarToken, reservas.obtener);
router.post('/reservas', verificarToken, reservas.crear);
router.patch('/reservas/:id', verificarToken, soloAdmin, reservas.cambiarEstado);
router.delete('/reservas/:id', verificarToken, reservas.cancelar);
router.get('/usuarios', verificarToken, soloAdmin, listarUsuarios);
router.get('/usuarios/:id', verificarToken, usuario);
router.get('/estadisticas', verificarToken, soloAdmin, estadisticas);
