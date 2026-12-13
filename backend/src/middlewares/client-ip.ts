import type { RequestHandler } from 'express';

export const CLIENT_IP_HEADER = 'x-client-ip';

/**
 * Escribe la IP del cliente (req.ip) en una cabecera propia para que Better Auth la use
 * en el límite de peticiones y en las sesiones. Siempre reemplaza lo que haya enviado el
 * cliente, así que no se puede falsificar. req.ip respeta la opción `trust proxy`.
 */
export const clientIp: RequestHandler = (req, _res, next) => {
  req.headers[CLIENT_IP_HEADER] = req.ip ?? req.socket.remoteAddress ?? '';
  next();
};
