import { existsSync } from 'node:fs';
import path from 'node:path';
import express from 'express';
import { toNodeHandler } from 'better-auth/node';
import { auth } from './config/auth.js';
import { env } from './config/env.js';
import { clientIp } from './middlewares/client-ip.js';
import { errorHandler, notFound } from './middlewares/errors.js';
import { spa } from './middlewares/spa.js';
import { estudiantesRouter } from './modules/estudiantes/estudiantes.routes.js';
import { historialRouter } from './modules/historial/historial.routes.js';
import { rolesRouter } from './modules/roles/roles.routes.js';

export const app = express();

// Solo si hay un proxy delante (hosting, balanceador) se confía en sus cabeceras X-Forwarded-*
// para conocer la IP real del cliente. Sin proxy, confiar en ellas permitiría falsificar la IP.
app.set('trust proxy', env.TRUST_PROXY);
app.use(clientIp);

// 1. Better Auth va antes de express.json(): lee el cuerpo de la petición por su cuenta.
//    Maneja /api/auth/sign-up/email, /api/auth/sign-in/email, /api/auth/get-session, etc.
app.all('/api/auth/{*splat}', toNodeHandler(auth));

app.use(express.json());

// 2. API
app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok' });
});
app.use('/api/roles', rolesRouter);
app.use('/api/historial', historialRouter);
app.use('/api/estudiantes', estudiantesRouter);

// 3. Ruta /api inexistente: 404 en JSON, nunca el index.html del frontend
app.use('/api', notFound);

// 4. Frontend compilado (solo si existe frontend/dist; en desarrollo lo sirve Vite)
export const sirveFrontend = existsSync(path.join(env.FRONTEND_DIST, 'index.html'));
if (sirveFrontend) {
  app.use(spa(env.FRONTEND_DIST));
}

app.use(notFound);
app.use(errorHandler);
