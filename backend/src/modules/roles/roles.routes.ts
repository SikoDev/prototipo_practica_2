import { Router } from 'express';
import { prisma } from '../../config/prisma.js';

export const rolesRouter = Router();

// GET /api/roles: lista pública de roles, la usa el formulario de registro
rolesRouter.get('/', async (_req, res) => {
  const roles = await prisma.rol.findMany({
    select: { id_rol: true, nombre: true, descripcion: true },
    orderBy: { id_rol: 'asc' },
  });
  res.json(roles);
});
