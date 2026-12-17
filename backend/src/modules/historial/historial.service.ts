import type { Prisma } from '../../generated/prisma/client.js';
import { prisma } from '../../config/prisma.js';
import type { NombreRol } from '../../config/roles.js';
import type { UsuarioSesion } from '../../middlewares/auth.js';
import { HttpError } from '../../middlewares/errors.js';

// =====================================================================
// Alcance por rol (RBAC)
// =====================================================================

// Coordinación y jefatura ven todas las carreras, semestres y prácticas.
// Cualquier otro rol (profesor) ve solo las inscripciones en las que es guía.
const ROLES_VEN_TODO: NombreRol[] = ['coordinador_practica', 'jefatura_carrera'];

export type Alcance = 'todos' | 'mis_estudiantes';

export const alcanceDe = (usuario: UsuarioSesion): Alcance =>
  ROLES_VEN_TODO.includes(usuario.rol) ? 'todos' : 'mis_estudiantes';

// =====================================================================
// Filtros (RF-12), leídos desde la query string
// =====================================================================

export type FiltrosHistorial = {
  tipo?: 'consulta' | 'reunion';
  estudiante?: string; // RUT, nombre, apellido o correo
  id_periodo_academico?: number;
  id_asignatura_practica?: number;
  id_carrera?: number;
  id_usuario?: number; // profesor o coordinador que atendió / registró
  desde?: string; // YYYY-MM-DD
  hasta?: string; // YYYY-MM-DD
  q?: string; // palabras clave en el contenido
  id_estudiante?: number; // uso interno (perfil del estudiante): no se lee desde la query string
};

const texto = (valor: unknown): string | undefined =>
  typeof valor === 'string' && valor.trim() !== '' ? valor.trim() : undefined;

const entero = (valor: unknown, nombre: string): number | undefined => {
  const t = texto(valor);
  if (t === undefined) return undefined;
  if (!/^\d+$/.test(t)) throw new HttpError(400, `El filtro "${nombre}" debe ser un número`);
  return Number(t);
};

const fecha = (valor: unknown, nombre: string): string | undefined => {
  const t = texto(valor);
  if (t === undefined) return undefined;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(t) || Number.isNaN(Date.parse(t))) {
    throw new HttpError(400, `El filtro "${nombre}" debe ser una fecha AAAA-MM-DD`);
  }
  return t;
};

export const leerFiltros = (query: Record<string, unknown>): FiltrosHistorial => {
  const tipo = texto(query['tipo']);
  if (tipo !== undefined && tipo !== 'consulta' && tipo !== 'reunion') {
    throw new HttpError(400, 'El filtro "tipo" debe ser "consulta" o "reunion"');
  }

  const filtros: FiltrosHistorial = {
    tipo,
    estudiante: texto(query['estudiante']),
    id_periodo_academico: entero(query['id_periodo_academico'], 'semestre'),
    id_asignatura_practica: entero(query['id_asignatura_practica'], 'práctica'),
    id_carrera: entero(query['id_carrera'], 'carrera'),
    id_usuario: entero(query['id_usuario'], 'atendido por'),
    desde: fecha(query['desde'], 'desde'),
    hasta: fecha(query['hasta'], 'hasta'),
    q: texto(query['q']),
  };

  if (filtros.desde && filtros.hasta && filtros.desde > filtros.hasta) {
    throw new HttpError(400, 'La fecha "desde" no puede ser posterior a "hasta"');
  }
  return filtros;
};

// =====================================================================
// Condiciones de Prisma
// =====================================================================

const contiene = (valor: string) => ({ contains: valor, mode: 'insensitive' as const });

// Filtros que dependen de la inscripción: alcance del rol, estudiante, semestre, práctica y carrera
const whereInscripcion = (
  filtros: FiltrosHistorial,
  usuario: UsuarioSesion,
): Prisma.InscripcionPracticaWhereInput => {
  const condiciones: Prisma.InscripcionPracticaWhereInput[] = [];

  if (alcanceDe(usuario) === 'mis_estudiantes') {
    condiciones.push({ guias: { some: { id_usuario: usuario.id } } });
  }
  if (filtros.id_estudiante) {
    condiciones.push({ id_estudiante: filtros.id_estudiante });
  }
  if (filtros.id_periodo_academico) {
    condiciones.push({ id_periodo_academico: filtros.id_periodo_academico });
  }
  if (filtros.id_asignatura_practica) {
    condiciones.push({ id_asignatura_practica: filtros.id_asignatura_practica });
  }
  if (filtros.id_carrera) {
    condiciones.push({ estudiante: { id_carrera: filtros.id_carrera } });
  }
  if (filtros.estudiante) {
    // "juan perez" -> cada palabra debe aparecer en el RUT, los nombres, los apellidos o el correo
    for (const palabra of filtros.estudiante.split(/\s+/)) {
      condiciones.push({
        estudiante: {
          OR: [
            { rut: contiene(palabra) },
            { nombres: contiene(palabra) },
            { apellido_paterno: contiene(palabra) },
            { apellido_materno: contiene(palabra) },
            { correo_institucional: contiene(palabra) },
          ],
        },
      });
    }
  }

  return { AND: condiciones };
};

// Rango [desde 00:00, hasta + 1 día 00:00) en la hora local del servidor
const rangoFechas = (filtros: FiltrosHistorial): Prisma.DateTimeFilter | undefined => {
  if (!filtros.desde && !filtros.hasta) return undefined;
  const rango: Prisma.DateTimeFilter = {};
  if (filtros.desde) rango.gte = new Date(`${filtros.desde}T00:00:00`);
  if (filtros.hasta) {
    const fin = new Date(`${filtros.hasta}T00:00:00`);
    fin.setDate(fin.getDate() + 1);
    rango.lt = fin;
  }
  return rango;
};

// =====================================================================
// Datos que se devuelven
// =====================================================================

const selectInscripcion = {
  select: {
    estudiante: {
      select: {
        id_estudiante: true,
        rut: true,
        nombres: true,
        apellido_paterno: true,
        apellido_materno: true,
        carrera: { select: { codigo: true } },
      },
    },
    asignatura_practica: { select: { nombre: true } },
    periodo_academico: { select: { codigo: true } },
  },
} satisfies Prisma.InscripcionPracticaDefaultArgs;

export const selectUsuario = {
  select: { id: true, nombres: true, apellido_paterno: true, rol: { select: { nombre: true } } },
} satisfies Prisma.UsuarioDefaultArgs;

type InscripcionConDatos = Prisma.InscripcionPracticaGetPayload<typeof selectInscripcion>;
type UsuarioConDatos = Prisma.UsuarioGetPayload<typeof selectUsuario>;

export type Participante = {
  id_estudiante: number;
  rut: string;
  nombre: string;
  carrera: string;
  practica: string;
  periodo: string;
};

export type Persona = { id: number; nombre: string; rol: string };

export type RegistroHistorial =
  | {
      tipo: 'consulta';
      id: number;
      fecha_hora: string;
      atendido_por: Persona;
      participantes: Participante[];
      medio_atencion: string;
      categoria: string;
      descripcion: string;
      respuesta: string | null;
    }
  | {
      tipo: 'reunion';
      id: number;
      fecha_hora: string;
      atendido_por: Persona;
      participantes: Participante[];
      tipo_reunion: string;
      duracion_minutos: number | null;
      minuta: string | null;
      acuerdos: {
        id: number;
        descripcion: string;
        responsable: string;
        fecha_limite: string | null;
        estado: string;
      }[];
    };

const aParticipante = ({ estudiante, asignatura_practica, periodo_academico }: InscripcionConDatos): Participante => ({
  id_estudiante: estudiante.id_estudiante,
  rut: estudiante.rut,
  nombre: [estudiante.nombres, estudiante.apellido_paterno, estudiante.apellido_materno].filter(Boolean).join(' '),
  carrera: estudiante.carrera.codigo,
  practica: asignatura_practica.nombre,
  periodo: periodo_academico.codigo,
});

export const aPersona = (usuario: UsuarioConDatos): Persona => ({
  id: usuario.id,
  nombre: `${usuario.nombres} ${usuario.apellido_paterno}`,
  rol: usuario.rol.nombre,
});

// =====================================================================
// Consulta principal: historial unificado (RF-11 + RF-12)
// =====================================================================

// Máximo de registros por respuesta (el prototipo no pagina)
const LIMITE = 200;

export const buscarHistorial = async (filtros: FiltrosHistorial, usuario: UsuarioSesion) => {
  const inscripcion = whereInscripcion(filtros, usuario);
  const fecha_hora = rangoFechas(filtros);
  const id_usuario = filtros.id_usuario;

  const [consultas, reuniones] = await Promise.all([
    filtros.tipo === 'reunion'
      ? []
      : prisma.consulta.findMany({
          where: {
            inscripcion_practica: inscripcion,
            id_usuario,
            fecha_hora,
            ...(filtros.q && {
              OR: [
                { categoria: contiene(filtros.q) },
                { descripcion: contiene(filtros.q) },
                { respuesta: contiene(filtros.q) },
              ],
            }),
          },
          include: { inscripcion_practica: selectInscripcion, usuario: selectUsuario },
          orderBy: { fecha_hora: 'desc' },
          take: LIMITE + 1,
        }),
    filtros.tipo === 'consulta'
      ? []
      : prisma.reunion.findMany({
          where: {
            participaciones: { some: { inscripcion_practica: inscripcion } },
            id_usuario,
            fecha_hora,
            ...(filtros.q && {
              OR: [
                { minuta: contiene(filtros.q) },
                { acuerdos: { some: { descripcion: contiene(filtros.q) } } },
              ],
            }),
          },
          include: {
            participaciones: { select: { inscripcion_practica: selectInscripcion } },
            usuario: selectUsuario,
            acuerdos: { orderBy: { id_acuerdo: 'asc' } },
          },
          orderBy: { fecha_hora: 'desc' },
          take: LIMITE + 1,
        }),
  ]);

  const registros: RegistroHistorial[] = [
    ...consultas.map((c): RegistroHistorial => ({
      tipo: 'consulta',
      id: c.id_consulta,
      fecha_hora: c.fecha_hora.toISOString(),
      atendido_por: aPersona(c.usuario),
      participantes: [aParticipante(c.inscripcion_practica)],
      medio_atencion: c.medio_atencion,
      categoria: c.categoria,
      descripcion: c.descripcion,
      respuesta: c.respuesta,
    })),
    ...reuniones.map((r): RegistroHistorial => ({
      tipo: 'reunion',
      id: r.id_reunion,
      fecha_hora: r.fecha_hora.toISOString(),
      atendido_por: aPersona(r.usuario),
      participantes: r.participaciones.map((p) => aParticipante(p.inscripcion_practica)),
      tipo_reunion: r.tipo,
      duracion_minutos: r.duracion_minutos,
      minuta: r.minuta,
      acuerdos: r.acuerdos.map((a) => ({
        id: a.id_acuerdo,
        descripcion: a.descripcion,
        responsable: a.responsable,
        fecha_limite: a.fecha_limite ? a.fecha_limite.toISOString().slice(0, 10) : null,
        estado: a.estado,
      })),
    })),
  ];

  // Línea de tiempo: lo más reciente primero
  registros.sort((a, b) => b.fecha_hora.localeCompare(a.fecha_hora));

  return {
    registros: registros.slice(0, LIMITE),
    truncado: registros.length > LIMITE,
  };
};

// =====================================================================
// Opciones para los selectores de la barra de filtros
// =====================================================================

export const opcionesFiltros = async (usuario: UsuarioSesion) => {
  const [periodos, practicas, carreras, usuarios] = await Promise.all([
    prisma.periodoAcademico.findMany({
      select: { id_periodo_academico: true, codigo: true, es_activo: true },
      orderBy: [{ anio: 'desc' }, { semestre: 'desc' }],
    }),
    prisma.asignaturaPractica.findMany({
      select: { id_asignatura_practica: true, nombre: true },
      orderBy: { numero_practica: 'asc' },
    }),
    prisma.carrera.findMany({
      select: { id_carrera: true, codigo: true, nombre: true },
      orderBy: { codigo: 'asc' },
    }),
    // Quienes pueden atender o registrar: profesores y coordinación
    prisma.usuario.findMany({
      where: { rol: { nombre: { in: ['profesor_practica', 'coordinador_practica'] } } },
      ...selectUsuario,
      orderBy: [{ apellido_paterno: 'asc' }, { nombres: 'asc' }],
    }),
  ]);

  return {
    alcance: alcanceDe(usuario),
    periodos,
    practicas,
    carreras,
    usuarios: usuarios.map(aPersona),
  };
};
