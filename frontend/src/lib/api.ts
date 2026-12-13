// GET a la API (mismo origen: envía la cookie de sesión). Si falla, lanza un Error con el
// mensaje que devuelve el backend ({ message }) o con el código HTTP.
export const obtenerJson = async <T>(url: string, signal?: AbortSignal): Promise<T> => {
  const res = await fetch(url, { signal });
  const cuerpo: unknown = await res.json().catch(() => null);

  if (!res.ok) {
    const mensaje = (cuerpo as { message?: string } | null)?.message;
    throw new Error(mensaje ?? `Error ${res.status} al consultar el servidor`);
  }
  return cuerpo as T;
};
