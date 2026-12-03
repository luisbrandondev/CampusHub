// @ts-nocheck
import express from 'express';
import cors from 'cors';
import { router } from './routes/index.js';
import { registrarPeticion, manejarErrores } from './middlewares/errores.js';
import { inicializarDb } from './data/repository.js';

const app = express();
app.use(cors());
app.use(express.json());
app.use(registrarPeticion);
app.get('/health', (req, res) => res.json({ ok: true, servicio: 'campushub-api' }));
app.use(router);
app.use((req, res) => res.status(404).json({ error: 'Ruta no encontrada' }));
app.use(manejarErrores);

const puerto = Number(process.env.PORT ?? 3000);
const host = process.env.HOST ?? '0.0.0.0';
inicializarDb()
  .then(() => app.listen(puerto, host, () => console.log(`API Express en http://${host}:${puerto}`)))
  .catch((err) => { console.error('No se pudo inicializar db.json', err); process.exitCode = 1; });
