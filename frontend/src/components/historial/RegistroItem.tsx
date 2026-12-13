import {
  ESTADOS_ACUERDO,
  fecha,
  fechaHora,
  MEDIOS_ATENCION,
  RESPONSABLES,
  type Participante,
  type RegistroHistorial,
} from '../../lib/historial';
import { etiquetaRol } from '../../lib/roles';

// Un registro de la línea de tiempo (RF-11): fecha, tipo, práctica y quién atendió
export const RegistroItem = ({ registro }: { registro: RegistroHistorial }) => {
  const esConsulta = registro.tipo === 'consulta';
  const etiquetaTipo = esConsulta
    ? 'Consulta'
    : registro.tipo_reunion === 'grupal'
      ? 'Reunión grupal'
      : 'Reunión individual';

  return (
    <article
      className={`rounded-2xl border border-l-4 border-border bg-surface p-5 ${esConsulta ? 'border-l-secondary' : 'border-l-primary'}`}
    >
      <header className="flex flex-wrap items-center gap-x-3 gap-y-1">
        <span
          className={`rounded-full border px-2.5 py-0.5 text-xs font-medium ${
            esConsulta ? 'border-info/30 bg-info/10 text-info' : 'border-primary/20 bg-primary/5 text-txt-primary'
          }`}
        >
          {etiquetaTipo}
        </span>
        <time dateTime={registro.fecha_hora} className="text-sm font-medium text-txt-primary">
          {fechaHora(registro.fecha_hora)}
        </time>
        <span className="text-sm text-foreground-secondary">
          {esConsulta ? 'Atendió' : 'Registró'}: {registro.atendido_por.nombre} ({etiquetaRol(registro.atendido_por.rol)})
        </span>
      </header>

      <ul className="mt-3 flex flex-col gap-1">
        {registro.participantes.map((p) => (
          <ParticipanteFila key={`${p.id_estudiante}-${p.periodo}`} participante={p} />
        ))}
      </ul>

      {esConsulta ? (
        <div className="mt-4 flex flex-col gap-2 text-sm">
          <p className="text-foreground-secondary">
            <span className="font-medium text-txt-primary">{registro.categoria}</span> ·{' '}
            {MEDIOS_ATENCION[registro.medio_atencion]}
          </p>
          <p className="text-txt-primary">{registro.descripcion}</p>
          {registro.respuesta && (
            <p className="border-l-2 border-secondary/40 pl-3 text-foreground-secondary">
              <span className="font-medium text-txt-primary">Respuesta: </span>
              {registro.respuesta}
            </p>
          )}
        </div>
      ) : (
        <div className="mt-4 flex flex-col gap-3 text-sm">
          {registro.minuta && (
            <p className="text-txt-primary">
              {registro.minuta}
              {registro.duracion_minutos !== null && (
                <span className="text-foreground-muted"> ({registro.duracion_minutos} min)</span>
              )}
            </p>
          )}

          {registro.acuerdos.length > 0 && (
            <div>
              <h3 className="font-medium text-txt-primary">Acuerdos</h3>
              <ul className="mt-2 flex flex-col gap-2">
                {registro.acuerdos.map((a) => (
                  <li key={a.id} className="flex flex-wrap items-center gap-x-2 gap-y-1">
                    <span className={`rounded-full border px-2 py-0.5 text-xs font-medium ${ESTADOS_ACUERDO[a.estado].clase}`}>
                      {ESTADOS_ACUERDO[a.estado].etiqueta}
                    </span>
                    <span className="text-txt-primary">{a.descripcion}</span>
                    <span className="text-foreground-muted">
                      · {RESPONSABLES[a.responsable]}
                      {a.fecha_limite && <> · hasta el {fecha(a.fecha_limite)}</>}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}
    </article>
  );
};

const ParticipanteFila = ({ participante: p }: { participante: Participante }) => (
  <li className="text-sm">
    <span className="font-medium text-txt-primary">{p.nombre}</span>{' '}
    <span className="text-foreground-muted">
      {p.rut} · {p.carrera} · {p.practica} · {p.periodo}
    </span>
  </li>
);
