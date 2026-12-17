// Utilidades del RUT chileno para validar la búsqueda antes de consultar la API

// Dígito verificador del cuerpo del RUT (módulo 11)
const digitoVerificador = (cuerpo: string): string => {
  let suma = 0;
  let multiplicador = 2;
  for (const digito of cuerpo.split('').reverse()) {
    suma += Number(digito) * multiplicador;
    multiplicador = multiplicador === 7 ? 2 : multiplicador + 1;
  }
  const resto = 11 - (suma % 11);
  return resto === 11 ? '0' : resto === 10 ? 'K' : String(resto);
};

/**
 * Acepta el RUT con o sin puntos y guion ("20.123.456-7", "201234567", con "k" o "K")
 * y lo devuelve sin puntos y con guion ("20123456-7"), como va en la URL.
 * Devuelve null si el formato o el dígito verificador no son válidos.
 */
export const rutParaUrl = (valor: string): string | null => {
  const limpio = valor.replace(/[.\s-]/g, '').toUpperCase();
  if (!/^\d{7,8}[\dK]$/.test(limpio)) return null;

  const cuerpo = limpio.slice(0, -1);
  const dv = limpio.slice(-1);
  return digitoVerificador(cuerpo) === dv ? `${cuerpo}-${dv}` : null;
};
