import path from 'node:path';
import express, { Router } from 'express';
import { notFound } from './errors.js';

/**
 * Sirve el frontend compilado (frontend/dist) como SPA:
 * 1. /assets/*: JS y CSS con hash en el nombre, caché de un año.
 * 2. Otros archivos de dist (favicon, imágenes de public/).
 * 3. Cualquier otra ruta GET (/login, /dashboard...): index.html, y React Router decide qué mostrar.
 */
export const spa = (distPath: string): Router => {
  const router = Router();

  router.use('/assets', express.static(path.join(distPath, 'assets'), { immutable: true, maxAge: '1y' }));
  // Un asset que no existe responde 404, no index.html
  router.use('/assets', notFound);

  router.use(express.static(distPath, { index: false }));

  router.get('/{*ruta}', (_req, res) => {
    res.setHeader('Cache-Control', 'no-cache');
    res.sendFile(path.join(distPath, 'index.html'));
  });

  return router;
};
