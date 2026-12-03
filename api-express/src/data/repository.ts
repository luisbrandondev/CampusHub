import { readFile, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import bcrypt from 'bcryptjs';
import type { BaseDatos } from '../types/modelos.js';

const rutaDb = resolve(process.env.DB_PATH ?? fileURLToPath(new URL('../../../api-express/src/data/db.json', import.meta.url)));
const rutaSemilla = resolve(fileURLToPath(new URL('../../../api-mock/db.json', import.meta.url)));

export async function leerDb(): Promise<BaseDatos> {
  return JSON.parse(await readFile(rutaDb, 'utf8')) as BaseDatos;
}

export async function guardarDb(db: BaseDatos): Promise<BaseDatos> {
  await writeFile(rutaDb, `${JSON.stringify(db, null, 2)}\n`);
  return db;
}

export function siguienteId(lista: Array<{ id: number }>): number {
  return lista.reduce((max, item) => Math.max(max, Number(item.id) || 0), 0) + 1;
}

export async function inicializarDb(): Promise<BaseDatos> {
  const db = await leerDb();
  if (db.usuarios.length) return db;
  const semilla = JSON.parse(await readFile(rutaSemilla, 'utf8')) as BaseDatos;
  for (const usuario of semilla.usuarios) usuario.password = await bcrypt.hash(usuario.password, 10);
  await guardarDb(semilla);
  return semilla;
}
