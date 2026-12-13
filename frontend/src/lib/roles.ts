export type Rol = {
  id_rol: number;
  nombre: string;
  descripcion: string | null;
};

const ETIQUETAS: Record<string, string> = {
  coordinador_practica: 'Coordinador/a de práctica',
  profesor_practica: 'Profesor/a de práctica',
  jefatura_carrera: 'Jefatura de carrera',
};

// "coordinador_practica" -> "Coordinador/a de práctica"
export const etiquetaRol = (nombre: string): string =>
  ETIQUETAS[nombre] ?? nombre.replaceAll('_', ' ');
