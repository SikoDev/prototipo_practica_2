import { prisma } from './prisma.js';

// Roles del sistema definidos en el MER (modelos/MER/prototipo_practica.drawio.png)
export const ROLES = [
  {
    nombre: 'coordinador_practica',
    descripcion: 'Coordina el proceso de prácticas de la carrera',
  },
  {
    nombre: 'profesor_practica',
    descripcion: 'Guía y hace seguimiento a los estudiantes en práctica',
  },
  {
    nombre: 'jefatura_carrera',
    descripcion: 'Supervisa las prácticas de la carrera',
  },
] as const;

export type NombreRol = (typeof ROLES)[number]['nombre'];

/**
 * Revisa que los roles del sistema existan en la base de datos y crea los que falten.
 * Se puede ejecutar en cada arranque: no modifica ni duplica los roles existentes.
 */
export const asegurarRoles = async (): Promise<void> => {
  const existentes = await prisma.rol.findMany({
    where: { nombre: { in: ROLES.map((rol) => rol.nombre) } },
    select: { nombre: true },
  });
  const nombresExistentes = new Set(existentes.map((rol) => rol.nombre));

  const faltantes = ROLES.filter((rol) => !nombresExistentes.has(rol.nombre));

  if (faltantes.length === 0) {
    console.log('✔ Roles: los 3 roles ya existen');
    return;
  }

  // skipDuplicates evita un error si otro proceso creó el rol al mismo tiempo
  await prisma.rol.createMany({ data: [...faltantes], skipDuplicates: true });

  console.log(`✔ Roles creados: ${faltantes.map((rol) => rol.nombre).join(', ')}`);
};
