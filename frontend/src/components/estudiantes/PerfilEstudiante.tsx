import { ESTADOS_INSCRIPCION, type Inscripcion, type PerfilEstudiante as Perfil } from '../../lib/estudiantes';
import { fecha } from '../../lib/historial';
import { Dato } from '../ui/Dato';

// Información del alumno: cabecera grafito (distinta de las tarjetas del historial),
// datos generales e inscripciones a práctica
export const PerfilEstudiante = ({ perfil }: { perfil: Perfil }) => {
  const { estudiante, inscripciones } = perfil;
  const nombreCompleto = [estudiante.nombres, estudiante.apellido_paterno, estudiante.apellido_materno]
    .filter(Boolean)
    .join(' ');
  const iniciales = `${estudiante.nombres[0] ?? ''}${estudiante.apellido_paterno[0] ?? ''}`.toUpperCase();

  return (
    <section aria-labelledby="perfil-titulo" className="overflow-hidden rounded-2xl border border-border bg-surface shadow-sm">
      <header className="bg-primary px-6 py-3">
        <h2 id="perfil-titulo" className="text-sm font-semibold tracking-wide text-on-primary uppercase">
          Información del alumno
        </h2>
      </header>

      <div className="p-6">
        <div className="flex items-center gap-4">
          <span
            aria-hidden="true"
            className="grid size-14 shrink-0 place-items-center rounded-full bg-secondary text-lg font-semibold text-on-secondary"
          >
            {iniciales}
          </span>
          <div className="min-w-0">
            <p className="text-xl font-semibold text-txt-primary">{nombreCompleto}</p>
            <p className="mt-0.5 text-foreground-secondary">{estudiante.carrera.nombre}</p>
          </div>
        </div>

        <dl className="mt-6 grid gap-4 rounded-xl bg-background p-4 sm:grid-cols-3">
          <Dato termino="RUT" valor={estudiante.rut} />
          <Dato
            termino="Correo institucional"
            valor={
              <a href={`mailto:${estudiante.correo_institucional}`} className="text-secondary hover:underline">
                {estudiante.correo_institucional}
              </a>
            }
          />
          <Dato termino="Carrera" valor={estudiante.carrera.codigo} />
        </dl>

        <h3 className="mt-6 font-medium text-txt-primary">Prácticas inscritas</h3>
        {inscripciones.length === 0 ? (
          <p className="mt-2 text-sm text-foreground-secondary">No tiene inscripciones a práctica.</p>
        ) : (
          <ul className="mt-2 divide-y divide-divider">
            {inscripciones.map((inscripcion) => (
              <InscripcionFila key={inscripcion.id} inscripcion={inscripcion} />
            ))}
          </ul>
        )}
      </div>
    </section>
  );
};

const InscripcionFila = ({ inscripcion: i }: { inscripcion: Inscripcion }) => (
  <li className="flex flex-wrap items-center gap-x-3 gap-y-1 py-3 text-sm">
    <span className="font-medium text-txt-primary">{i.practica}</span>
    <span className="text-foreground-secondary">Semestre {i.periodo}</span>
    <span className={`rounded-full border px-2 py-0.5 text-xs font-medium ${ESTADOS_INSCRIPCION[i.estado].clase}`}>
      {ESTADOS_INSCRIPCION[i.estado].etiqueta}
    </span>
    <span className="text-foreground-muted">
      Inscripción: {fecha(i.fecha_inscripcion)}
      {i.guias.length > 0 && <> · Guía: {i.guias.map((g) => g.nombre).join(', ')}</>}
    </span>
  </li>
);
