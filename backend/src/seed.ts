/**
 * Carga los datos de prueba a mano: npm run seed (desde backend/).
 * El servidor ya los carga al arrancar si la base de datos está vacía; este comando sirve para
 * completarlos sin reiniciar el servidor. Los datos están en config/datos-prueba.ts.
 */
import { poblarDatosPrueba } from './config/datos-prueba.js';
import { prisma } from './config/prisma.js';
import { asegurarRoles } from './config/roles.js';

try {
  await asegurarRoles();
  await poblarDatosPrueba();
} catch (error) {
  console.error('✘ Error al cargar los datos de prueba:', error);
  process.exitCode = 1;
} finally {
  await prisma.$disconnect();
}
