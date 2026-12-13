// Tipos y etiquetas del historial de atenciones (GET /api/historial)

export type Participante = {
  id_estudiante: number;
  rut: string;
  nombre: string;
  carrera: string;
  practica: string;
  periodo: string;
};

export type Persona = { id: number; nombre: string; rol: string };

export type Acuerdo = {
  id: number;
  descripcion: string;
  responsable: 'estudiante' | 'profesor';
  fecha_limite: string | null;
  estado: 'pendiente' | 'cumplido' | 'vencido';
};

type RegistroBase = {
  id: number;
  fecha_hora: string;
  atendido_por: Persona;
  participantes: Participante[];
};

export type RegistroConsulta = RegistroBase & {
  tipo: 'consulta';
  medio_atencion: 'presencial' | 'videollamada' | 'correo_electronico' | 'otro';
  categoria: string;
  descripcion: string;
  respuesta: string | null;
};

export type RegistroReunion = RegistroBase & {
  tipo: 'reunion';
  tipo_reunion: 'individual' | 'grupal';
  duracion_minutos: number | null;
  minuta: string | null;
  acuerdos: Acuerdo[];
};

export type RegistroHistorial = RegistroConsulta | RegistroReunion;

export type RespuestaHistorial = {
  registros: RegistroHistorial[];
  truncado: boolean;
};

export type OpcionesFiltros = {
  alcance: 'todos' | 'mis_estudiantes';
  periodos: { id_periodo_academico: number; codigo: string; es_activo: boolean }[];
  practicas: { id_asignatura_practica: number; nombre: string }[];
  carreras: { id_carrera: number; codigo: string; nombre: string }[];
  usuarios: Persona[];
};

// =====================================================================
// Filtros: se guardan en la URL (?tipo=reunion&id_periodo_academico=3...) para poder
// compartir el enlace y volver atrás con el navegador
// =====================================================================

export const CLAVES_FILTRO = [
  'estudiante',
  'q',
  'tipo',
  'id_periodo_academico',
  'id_asignatura_practica',
  'id_carrera',
  'id_usuario',
  'desde',
  'hasta',
] as const;

export type ClaveFiltro = (typeof CLAVES_FILTRO)[number];
export type ValoresFiltro = Record<ClaveFiltro, string>;

export const leerFiltros = (params: URLSearchParams): ValoresFiltro =>
  Object.fromEntries(CLAVES_FILTRO.map((clave) => [clave, params.get(clave) ?? ''])) as ValoresFiltro;

// Solo incluye los filtros con valor, siempre en el mismo orden
export const aQueryString = (valores: ValoresFiltro): string => {
  const params = new URLSearchParams();
  for (const clave of CLAVES_FILTRO) {
    const valor = valores[clave].trim();
    if (valor) params.set(clave, valor);
  }
  return params.toString();
};

// =====================================================================
// Etiquetas y formato
// =====================================================================

export const MEDIOS_ATENCION: Record<RegistroConsulta['medio_atencion'], string> = {
  presencial: 'Presencial',
  videollamada: 'Videollamada',
  correo_electronico: 'Correo electrónico',
  otro: 'Otro',
};

export const RESPONSABLES: Record<Acuerdo['responsable'], string> = {
  estudiante: 'Estudiante',
  profesor: 'Profesor/a',
};

export const ESTADOS_ACUERDO: Record<Acuerdo['estado'], { etiqueta: string; clase: string }> = {
  pendiente: { etiqueta: 'Pendiente', clase: 'border-warning/30 bg-warning/10 text-warning' },
  cumplido: { etiqueta: 'Cumplido', clase: 'border-success/30 bg-success/10 text-success' },
  vencido: { etiqueta: 'Vencido', clase: 'border-error/30 bg-error/10 text-error' },
};

const formatoFechaHora = new Intl.DateTimeFormat('es-CL', { dateStyle: 'medium', timeStyle: 'short' });
const formatoFecha = new Intl.DateTimeFormat('es-CL', { dateStyle: 'medium', timeZone: 'UTC' });

// "2026-12-05T18:30:00.000Z" -> "5 dic 2026, 15:30" (hora local del navegador)
export const fechaHora = (iso: string): string => formatoFechaHora.format(new Date(iso));

// "2026-12-12" -> "12 dic 2026" (fecha sin hora: se lee en UTC para no correr el día)
export const fecha = (dia: string): string => formatoFecha.format(new Date(dia));
