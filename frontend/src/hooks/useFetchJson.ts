import { useEffect, useState } from 'react';
import { obtenerJson } from '../lib/api';

type Resultado<T> = { url: string; datos?: T; error?: string };

/**
 * Obtiene JSON desde la API y vuelve a pedirlo cada vez que cambia la URL.
 * Mientras carga la URL nueva, `datos` conserva la respuesta anterior (la lista no parpadea).
 */
export const useFetchJson = <T>(url: string) => {
  const [resultado, setResultado] = useState<Resultado<T> | null>(null);

  useEffect(() => {
    const controller = new AbortController();

    obtenerJson<T>(url, controller.signal)
      .then((datos) => setResultado({ url, datos }))
      .catch((err: unknown) => {
        if (controller.signal.aborted) return;
        setResultado({ url, error: err instanceof Error ? err.message : 'Error inesperado' });
      });

    return () => controller.abort();
  }, [url]);

  const vigente = resultado?.url === url;
  return {
    datos: resultado?.datos,
    cargando: !vigente,
    error: vigente ? resultado.error : undefined,
  };
};
