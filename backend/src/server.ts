import { app, sirveFrontend } from './app.js';
import { poblarSiEstaVacia } from './config/datos-prueba.js';
import { env } from './config/env.js';
import { prisma } from './config/prisma.js';
import { asegurarRoles } from './config/roles.js';

const iniciar = async (): Promise<void> => {
  try {
    await prisma.$connect();
    console.log('✔ Conectado a la base de datos');

    await asegurarRoles();

    // Si la base de datos está vacía, carga los datos de prueba. Si falla, el servidor arranca
    // igual (el login y el registro funcionan) y el próximo arranque lo vuelve a intentar.
    try {
      await poblarSiEstaVacia();
    } catch (error) {
      console.error('✘ No se pudieron cargar los datos de prueba:', error);
    }

    const server = app.listen(env.PORT, () => {
      console.log(`✔ Servidor escuchando en http://localhost:${env.PORT}`);
      if (sirveFrontend) {
        console.log(`✔ Sirviendo el frontend desde ${env.FRONTEND_DIST}`);
      } else if (env.isProduction) {
        console.warn(`⚠ No se encontró el build del frontend en ${env.FRONTEND_DIST}: solo se sirve la API`);
      }
    });

    // Cierra el servidor y la conexión a la base de datos al detener el proceso (Ctrl+C, PM2)
    const cerrar = (senal: string) => {
      console.log(`\n${senal} recibido, cerrando el servidor...`);
      // Si algo queda colgado, fuerza la salida a los 10 segundos
      setTimeout(() => process.exit(1), 10_000).unref();
      server.close(async () => {
        await prisma.$disconnect();
        process.exit(0);
      });
    };
    process.on('SIGINT', () => cerrar('SIGINT'));
    process.on('SIGTERM', () => cerrar('SIGTERM'));
  } catch (error) {
    console.error('✘ No se pudo iniciar el servidor:', error);
    await prisma.$disconnect();
    process.exit(1);
  }
};

void iniciar();
