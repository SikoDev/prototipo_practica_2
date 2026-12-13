import type { RequestHandler } from 'express';
import { fromNodeHeaders } from 'better-auth/node';
import { auth } from '../config/auth.js';
import { prisma } from '../config/prisma.js';
import type { NombreRol } from '../config/roles.js';
import { HttpError } from './errors.js';

export type UsuarioSesion = {
  id: number;
  rol: NombreRol;
};

// res.locals.usuario queda tipado en todas las rutas que usan requireAuth
declare global {
  namespace Express {
    interface Locals {
      usuario: UsuarioSesion;
    }
  }
}

/**
 * Exige una sesión válida de Better Auth (cookie) y deja el usuario y su rol en res.locals.usuario.
 * El rol se lee de la base de datos en cada petición, así un cambio de rol o una cuenta
 * desactivada se aplican de inmediato.
 */
export const requireAuth: RequestHandler = async (req, res, next) => {
  const session = await auth.api.getSession({ headers: fromNodeHeaders(req.headers) });
  if (!session) throw new HttpError(401, 'Debes iniciar sesión');

  const usuario = await prisma.usuario.findUnique({
    where: { id: Number(session.user.id) },
    select: { id: true, activo: true, rol: { select: { nombre: true } } },
  });
  if (!usuario?.activo) throw new HttpError(403, 'Tu cuenta está desactivada');

  res.locals.usuario = { id: usuario.id, rol: usuario.rol.nombre as NombreRol };
  next();
};
