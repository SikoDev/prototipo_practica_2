// Traduce los códigos de error de Better Auth a mensajes en español
const MENSAJES: Record<string, string> = {
  INVALID_EMAIL_OR_PASSWORD: 'Correo o contraseña incorrectos',
  USER_ALREADY_EXISTS: 'Ya existe una cuenta con ese correo',
  USER_ALREADY_EXISTS_USE_ANOTHER_EMAIL: 'Ya existe una cuenta con ese correo',
  INVALID_EMAIL: 'El correo no es válido',
  PASSWORD_TOO_SHORT: 'La contraseña debe tener al menos 8 caracteres',
  PASSWORD_TOO_LONG: 'La contraseña es demasiado larga',
  FAILED_TO_CREATE_USER: 'No se pudo crear la cuenta. Intenta nuevamente',
};

export const traducirErrorAuth = (error: { code?: string; message?: string }): string =>
  (error.code ? MENSAJES[error.code] : undefined) ??
  error.message ??
  'Ocurrió un error inesperado. Intenta nuevamente';
