// Tipos del perfil del estudiante (GET /api/estudiantes/:rut)
import type { Persona, RespuestaHistorial } from './historial';

export type Inscripcion = {
  id: number;
  practica: string;
  periodo: string;
  estado: 'activa' | 'cerrada';
  fecha_inscripcion: string; // AAAA-MM-DD
  guias: Persona[];
};

export type PerfilEstudiante = {
  estudiante: {
    id_estudiante: number;
    rut: string;
    nombres: string;
    apellido_paterno: string;
    apellido_materno: string | null;
    correo_institucional: string;
    carrera: { codigo: string; nombre: string };
  };
  inscripciones: Inscripcion[]; // del semestre más reciente al más antiguo
  historial: RespuestaHistorial;
};

export const ESTADOS_INSCRIPCION: Record<Inscripcion['estado'], { etiqueta: string; clase: string }> = {
  activa: { etiqueta: 'Activa', clase: 'border-secondary/30 bg-secondary/10 text-secondary' },
  cerrada: { etiqueta: 'Cerrada', clase: 'border-border bg-surface-hover text-foreground-secondary' },
};
