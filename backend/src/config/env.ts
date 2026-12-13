import 'dotenv/config';
import path from 'node:path';

const isProduction = process.env['NODE_ENV'] === 'production';

// En producción estas variables son obligatorias: sin ellas el login falla sin dar pistas
const requerida = (nombre: string): string | undefined => {
  const valor = process.env[nombre];
  if (isProduction && !valor) {
    throw new Error(`Falta la variable de entorno ${nombre} (obligatoria en producción)`);
  }
  return valor;
};

const BETTER_AUTH_URL = requerida('BETTER_AUTH_URL') || `http://localhost:${process.env['PORT'] || 3000}`;

// TRUST_PROXY: vacío = sin proxy delante; "1" = un proxy (hosting, balanceador); "true" = todos
const parseTrustProxy = (valor: string | undefined): boolean | number | string => {
  if (!valor || valor === 'false') return false;
  if (valor === 'true') return true;
  return /^\d+$/.test(valor) ? Number(valor) : valor;
};

export const env = {
  isProduction,
  TRUST_PROXY: parseTrustProxy(process.env['TRUST_PROXY']),
  PORT: Number(process.env['PORT'] || 3000),
  BETTER_AUTH_URL,
  BETTER_AUTH_SECRET: requerida('BETTER_AUTH_SECRET'),
  // Origen desde el que se abre el frontend. En producción Express sirve el frontend,
  // así que por defecto es la misma URL del backend.
  FRONTEND_URL: process.env['FRONTEND_URL'] || (isProduction ? BETTER_AUTH_URL : 'http://localhost:5173'),
  // Build del frontend. import.meta.dirname es src/config (tsx) o dist/config (node):
  // en ambos casos, subir tres niveles lleva a la raíz del proyecto.
  FRONTEND_DIST: path.resolve(
    process.env['FRONTEND_DIST'] || path.join(import.meta.dirname, '../../../frontend/dist'),
  ),
};
