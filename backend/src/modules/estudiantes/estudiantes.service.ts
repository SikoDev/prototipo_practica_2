import type { Prisma } from '../../generated/prisma/client.js';
import { prisma } from '../../config/prisma.js';
import { normalizarRut } from '../../lib/rut.js';
import type { UsuarioSesion } from '../../middlewares/auth.js';
import { HttpError } from '../../middlewares/errors.js';
import { alcanceDe, aPersona, buscarHistorial, selectUsuario } from '../historial/historial.service.js';

/**
 * Perfil de un estudiante buscado por RUT: datos generales, inscripciones a práctica y su
 * historial de consultas y reuniones, del más reciente al más antiguo.
 *
 * Usa el mismo alcance que el historial: coordinación y jefatura ven a cualquier estudiante;
 * un profesor solo a los que guía, y de ellos solo las inscripciones en las que es guía.
 */
export const perfilEstudiante = async (rutIngresado: string, usuario: UsuarioSesion) => {
  const rut = normalizarRut(rutIngresado);
  if (!rut) throw new HttpError(400, 'El RUT no es válido: revisa los dígitos y el dígito verificador');

  const soloMisEstudiantes = alcanceDe(usuario) === 'mis_estudiantes';
  const whereInscripcion: Prisma.InscripcionPracticaWhereInput = soloMisEstudiantes
    ? { guias: { some: { id_usuario: usuario.id } } }
    : {};

  const estudiante = await prisma.estudiante.findUnique({
    where: { rut },
    select: {
      id_estudiante: true,
      rut: true,
      nombres: true,
      apellido_paterno: true,
      apellido_materno: true,
      correo_institucional: true,
      carrera: { select: { codigo: true, nombre: true } },
      inscripciones: {
        where: whereInscripcion,
        select: {
          id_inscripcion_practica: true,
          fecha_inscripcion: true,
          estado: true,
          asignatura_practica: { select: { nombre: true } },
          periodo_academico: { select: { codigo: true } },
          guias: { select: { usuario: selectUsuario } },
        },
        orderBy: [{ periodo_academico: { anio: 'desc' } }, { periodo_academico: { semestre: 'desc' } }],
      },
    },
  });

  // Para un profesor, un estudiante que no guía es igual a uno que no existe: no se revela
  if (!estudiante || (soloMisEstudiantes && estudiante.inscripciones.length === 0)) {
    throw new HttpError(
      404,
      soloMisEstudiantes
        ? `No guías a ningún estudiante con el RUT ${rut}`
        : `No hay ningún estudiante con el RUT ${rut}`,
    );
  }

  const historial = await buscarHistorial({ id_estudiante: estudiante.id_estudiante }, usuario);

  return {
    estudiante: {
      id_estudiante: estudiante.id_estudiante,
      rut: estudiante.rut,
      nombres: estudiante.nombres,
      apellido_paterno: estudiante.apellido_paterno,
      apellido_materno: estudiante.apellido_materno,
      correo_institucional: estudiante.correo_institucional,
      carrera: estudiante.carrera,
    },
    inscripciones: estudiante.inscripciones.map((i) => ({
      id: i.id_inscripcion_practica,
      practica: i.asignatura_practica.nombre,
      periodo: i.periodo_academico.codigo,
      estado: i.estado,
      fecha_inscripcion: i.fecha_inscripcion.toISOString().slice(0, 10),
      guias: i.guias.map((g) => aPersona(g.usuario)),
    })),
    historial,
  };
};
