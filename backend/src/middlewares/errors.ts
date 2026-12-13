import type { ErrorRequestHandler, RequestHandler } from 'express';

// Error con código HTTP: errorHandler responde con ese código y el mensaje (ej. 400, 401, 403)
export class HttpError extends Error {
  readonly status: number;

  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

// Ruta inexistente: responde JSON (en /api nunca debe llegar index.html)
export const notFound: RequestHandler = (req, res) => {
  res.status(404).json({ message: `No existe la ruta ${req.method} ${req.originalUrl}` });
};

// Errores no controlados (Express 5 también captura los de funciones async)
export const errorHandler: ErrorRequestHandler = (err, _req, res, _next) => {
  const status = typeof err?.status === 'number' ? err.status : 500;
  if (status >= 500) console.error(err);
  res.status(status).json({ message: status >= 500 ? 'Error interno del servidor' : err.message });
};
