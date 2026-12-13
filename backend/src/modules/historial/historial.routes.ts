import { Router } from 'express';
import { requireAuth } from '../../middlewares/auth.js';
import { buscarHistorial, leerFiltros, opcionesFiltros } from './historial.service.js';

export const historialRouter = Router();

// Todas las rutas del historial requieren sesión: el rol define qué registros se ven
historialRouter.use(requireAuth);

// GET /api/historial?tipo=&estudiante=&id_periodo_academico=&id_asignatura_practica=
//                    &id_carrera=&id_usuario=&desde=&hasta=&q=
// Consultas y reuniones (con sus acuerdos) en orden cronológico, filtradas (RF-11, RF-12)
historialRouter.get('/', async (req, res) => {
  const filtros = leerFiltros(req.query);
  res.json(await buscarHistorial(filtros, res.locals.usuario));
});

// GET /api/historial/filtros: opciones de los selectores y alcance del usuario
historialRouter.get('/filtros', async (_req, res) => {
  res.json(await opcionesFiltros(res.locals.usuario));
});
