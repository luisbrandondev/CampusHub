import assert from 'node:assert/strict';
import { access, cp, mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawn } from 'node:child_process';
import { test } from 'node:test';

const port = 45678;
const base = `http://127.0.0.1:${port}`;

async function request(path: string, options: RequestInit = {}) {
  const response = await fetch(`${base}${path}`, options);
  assert.match(
    response.headers.get('content-type') ?? '',
    /^application\/json(?:;|$)/i,
    `${options.method ?? 'GET'} ${path} (${response.status}) debe devolver JSON`,
  );
  return { response, data: await response.json() };
}

async function login(correo: string, password: string) {
  const result = await request('/auth/login', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ correo, password }) });
  assert.equal(result.response.status, 200);
  return result.data.token as string;
}

test('integra perfiles, permisos, aprobación, cancelación y liberación', async () => {
  const temporal = await mkdtemp(join(tmpdir(), 'campushub-api-'));
  const dbOriginal = resolve(process.cwd(), 'api-express/src/data/db.json');
  const dbSource = await access(dbOriginal).then(() => dbOriginal).catch(() => resolve(process.cwd(), 'src/data/db.json'));
  const dbTemporal = join(temporal, 'db.json');
  await cp(dbSource, dbTemporal);
  const entry = resolve(dirname(fileURLToPath(import.meta.url)), 'index.js');
  const proceso = spawn(process.execPath, [entry], {
    cwd: process.cwd(),
    env: { ...process.env, PORT: String(port), HOST: '0.0.0.0', NO_PROXY: '127.0.0.1,localhost', DB_PATH: dbTemporal, NODE_ENV: 'test', ALLOW_DEMO_CREDENTIALS: 'true' },
    stdio: ['ignore', 'pipe', 'pipe']
  });
  try {
    await new Promise((resolveReady) => setTimeout(resolveReady, 500));
    const salud = await fetch(`${base}/health`);
    assert.equal(salud.ok, true);
    const admin = await login('admin1@utp.edu.pe', 'admin123');
    const estudiante = await login('u20260001@utp.edu.pe', 'est123');
    const otroEstudiante = await login('u20260002@utp.edu.pe', 'est123');
    const auth = (token: string) => ({ Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' });

    const propio = await request('/usuarios/3', { headers: auth(estudiante) });
    assert.equal(propio.response.status, 200);
    assert.equal(Object.hasOwn(propio.data, 'password'), false);
    const ajeno = await request('/usuarios/4', { headers: auth(estudiante) });
    assert.equal(ajeno.response.status, 403);
    const perfilAdmin = await request('/usuarios/4', { headers: auth(admin) });
    assert.equal(perfilAdmin.response.status, 200);
    assert.equal(Object.hasOwn(perfilAdmin.data, 'password'), false);

    const datos = { laboratorioId: 1, fecha: '2099-12-20', horaInicio: '08:00', horaFin: '09:00', motivo: 'Prueba de integración' };
    const invalida = await request('/reservas', {
      method: 'POST', headers: auth(estudiante), body: JSON.stringify({ ...datos, horaFin: '07:30' }),
    });
    assert.equal(invalida.response.status, 400);
    assert.deepEqual(invalida.data, {
      error: 'Datos de reserva inválidos',
      errores: ['La hora final 07:30 debe ser mayor que 08:00.'],
    });

    const pendiente = await request('/reservas', { method: 'POST', headers: auth(estudiante), body: JSON.stringify(datos) });
    assert.equal(pendiente.response.status, 201);
    const cruzada = await request('/reservas', {
      method: 'POST', headers: auth(otroEstudiante),
      body: JSON.stringify({ ...datos, horaInicio: '08:30', horaFin: '09:30' }),
    });
    assert.equal(cruzada.response.status, 409);
    assert.deepEqual(cruzada.data, { error: 'La reserva se cruza con otra reserva activa' });

    const detalle = await request(`/reservas/${pendiente.data.id}`, { headers: auth(estudiante) });
    assert.equal(detalle.response.status, 200);
    const bloqueado = await request(`/reservas/${pendiente.data.id}`, { method: 'DELETE', headers: auth(otroEstudiante) });
    assert.equal(bloqueado.response.status, 403);
    const canceladaPendiente = await request(`/reservas/${pendiente.data.id}`, { method: 'DELETE', headers: auth(estudiante) });
    assert.equal(canceladaPendiente.response.status, 200);

    const aprobable = await request('/reservas', { method: 'POST', headers: auth(estudiante), body: JSON.stringify({ ...datos, horaInicio: '10:00', horaFin: '11:00' }) });
    assert.equal(aprobable.response.status, 201);
    const aprobada = await request(`/reservas/${aprobable.data.id}`, { method: 'PATCH', headers: auth(admin), body: JSON.stringify({ estado: 'aprobada' }) });
    assert.equal(aprobada.response.status, 200);
    const canceladaAprobada = await request(`/reservas/${aprobable.data.id}`, { method: 'DELETE', headers: auth(estudiante) });
    assert.equal(canceladaAprobada.response.status, 200);
    const disponibilidad = await request('/reservas?fecha=2099-12-20');
    assert.equal(disponibilidad.data.some((item: { id: number }) => item.id === aprobable.data.id), false);

    const pasada = await request('/reservas/1', { headers: auth(estudiante) });
    assert.equal(pasada.response.status, 200);
    const cancelarPasada = await request('/reservas/1', { method: 'DELETE', headers: auth(estudiante) });
    assert.equal(cancelarPasada.response.status, 409);
    const sinToken = await request('/reservas/1');
    assert.equal(sinToken.response.status, 401);
  } finally {
    proceso.kill();
    await rm(temporal, { recursive: true, force: true });
  }
});
