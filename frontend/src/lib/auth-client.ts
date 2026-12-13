import { createAuthClient } from 'better-auth/react';
import { inferAdditionalFields } from 'better-auth/client/plugins';

// Cliente de Better Auth. Usa /api/auth, que Vite redirige al backend (ver vite.config.ts).
export const authClient = createAuthClient({
  plugins: [
    // Campos extra del usuario definidos en backend/src/config/auth.ts
    inferAdditionalFields({
      user: {
        rut: { type: 'string', required: true },
        apellido_paterno: { type: 'string', required: true },
        apellido_materno: { type: 'string', required: false },
        id_rol: { type: 'number', required: true },
        activo: { type: 'boolean', required: false, input: false },
      },
    }),
  ],
});

export const { useSession, signIn, signUp, signOut } = authClient;
