import { betterAuth } from 'better-auth';
import { prismaAdapter } from 'better-auth/adapters/prisma';
import { APIError } from 'better-auth/api';
import { CLIENT_IP_HEADER } from '../middlewares/client-ip.js';
import { env } from './env.js';
import { prisma } from './prisma.js';

/**
 * Configuración de Better Auth.
 * Usa las tablas del MR (usuario) y las de autenticación (sesion, cuenta, verificacion).
 * En `fields` se asocia cada campo que espera Better Auth con el campo de Prisma.
 */
export const auth = betterAuth({
  baseURL: env.BETTER_AUTH_URL,
  secret: env.BETTER_AUTH_SECRET,
  // En desarrollo se acepta cualquier puerto de localhost (Vite cambia de puerto si 5173 está ocupado)
  trustedOrigins: env.isProduction ? [env.FRONTEND_URL] : [env.FRONTEND_URL, 'http://localhost:*'],

  database: prismaAdapter(prisma, { provider: 'postgresql' }),

  advanced: {
    // Los ids son autoincrementales (serial), igual que en el resto del MR
    database: { generateId: 'serial' },
    // IP del cliente para el límite de peticiones y las sesiones (la escribe middlewares/client-ip.ts)
    ipAddress: { ipAddressHeaders: [CLIENT_IP_HEADER] },
  },

  // Registro simple: sin confirmación de correo y con inicio de sesión automático
  emailAndPassword: {
    enabled: true,
    autoSignIn: true,
    requireEmailVerification: false,
  },

  user: {
    modelName: 'usuario',
    fields: {
      name: 'nombres',
      email: 'correo_institucional',
      emailVerified: 'email_verificado',
      image: 'imagen',
      createdAt: 'fecha_creacion',
      updatedAt: 'fecha_actualizacion',
    },
    additionalFields: {
      rut: { type: 'string', required: true },
      apellido_paterno: { type: 'string', required: true },
      apellido_materno: { type: 'string', required: false },
      // Prototipo: el usuario elige su rol al registrarse
      id_rol: { type: 'number', required: true },
      activo: { type: 'boolean', required: false, defaultValue: true, input: false },
    },
  },

  session: {
    modelName: 'sesion',
    fields: {
      expiresAt: 'fecha_expiracion',
      ipAddress: 'direccion_ip',
      userAgent: 'agente_usuario',
      userId: 'id_usuario',
      createdAt: 'fecha_creacion',
      updatedAt: 'fecha_actualizacion',
    },
  },

  account: {
    modelName: 'cuenta',
    fields: {
      accountId: 'id_cuenta_proveedor',
      providerId: 'id_proveedor',
      userId: 'id_usuario',
      accessToken: 'access_token',
      refreshToken: 'refresh_token',
      idToken: 'id_token',
      accessTokenExpiresAt: 'fecha_expiracion_access_token',
      refreshTokenExpiresAt: 'fecha_expiracion_refresh_token',
      password: 'password_hash',
      createdAt: 'fecha_creacion',
      updatedAt: 'fecha_actualizacion',
    },
  },

  verification: {
    modelName: 'verificacion',
    fields: {
      identifier: 'identificador',
      value: 'valor',
      expiresAt: 'fecha_expiracion',
      createdAt: 'fecha_creacion',
      updatedAt: 'fecha_actualizacion',
    },
  },

  databaseHooks: {
    user: {
      create: {
        // Valida el RUT y el rol antes de crear el usuario, para responder con un error claro
        before: async (user) => {
          const datos = user as typeof user & { rut: string; id_rol: number };

          const rutExistente = await prisma.usuario.findUnique({ where: { rut: datos.rut } });
          if (rutExistente) {
            throw new APIError('BAD_REQUEST', { message: 'Ya existe un usuario con ese RUT' });
          }

          const rol = await prisma.rol.findUnique({ where: { id_rol: Number(datos.id_rol) } });
          if (!rol) {
            throw new APIError('BAD_REQUEST', { message: 'El rol seleccionado no existe' });
          }

          return { data: { ...user, id_rol: rol.id_rol } };
        },
      },
    },
  },
});
