// Utilidades del RUT chileno. En la base de datos se guarda con puntos y guion: "20.123.456-7"

// Dígito verificador del cuerpo del RUT (módulo 11)
export const digitoVerificador = (cuerpo: number | string): string => {
  let suma = 0;
  let multiplicador = 2;
  for (const digito of String(cuerpo).split('').reverse()) {
    suma += Number(digito) * multiplicador;
    multiplicador = multiplicador === 7 ? 2 : multiplicador + 1;
  }
  const resto = 11 - (suma % 11);
  return resto === 11 ? '0' : resto === 10 ? 'K' : String(resto);
};

// 20123456 -> "20.123.456-7"
export const formatearRut = (cuerpo: number | string): string =>
  `${String(cuerpo).replace(/\B(?=(\d{3})+(?!\d))/g, '.')}-${digitoVerificador(cuerpo)}`;

/**
 * Acepta el RUT con o sin puntos y guion ("20.123.456-7", "20123456-7", "201234567", "k" o "K")
 * y lo devuelve como se guarda en la base de datos. Devuelve null si el dígito verificador no calza.
 */
export const normalizarRut = (valor: string): string | null => {
  const limpio = valor.replace(/[.\s-]/g, '').toUpperCase();
  if (!/^\d{7,8}[\dK]$/.test(limpio)) return null;

  const cuerpo = limpio.slice(0, -1);
  if (digitoVerificador(cuerpo) !== limpio.slice(-1)) return null;
  return formatearRut(cuerpo);
};
