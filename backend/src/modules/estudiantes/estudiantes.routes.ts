import { Router } from 'express';
import { requireAuth } from '../../middlewares/auth.js';
import { perfilEstudiante } from './estudiantes.service.js';

export const estudiantesRouter = Router();

// Requieren sesión: el rol define qué estudiantes se pueden ver
estudiantesRouter.use(requireAuth);

// GET /api/estudiantes/:rut (con o sin puntos y guion): perfil, inscripciones e historial
estudiantesRouter.get('/:rut', async (req, res) => {
  res.json(await perfilEstudiante(req.params.rut, res.locals.usuario));
});
