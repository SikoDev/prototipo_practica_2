import type { RespuestaHistorial } from '../../lib/historial';
import { RegistroItem } from '../historial/RegistroItem';

// Consultas y reuniones de un estudiante, de la más reciente a la más antigua
export const HistorialEstudiante = ({ historial }: { historial: RespuestaHistorial }) => {
  const { registros, truncado } = historial;
  const consultas = registros.filter((r) => r.tipo === 'consulta').length;
  const reuniones = registros.length - consultas;

  return (
    <section aria-labelledby="historial-estudiante" className="flex flex-col gap-3">
      <div>
        <h2 id="historial-estudiante" className="text-lg font-medium text-txt-primary">
          Historial de atenciones
        </h2>
        <p className="mt-0.5 text-sm text-foreground-secondary">
          {registros.length === 0
            ? 'No tiene consultas ni reuniones registradas.'
            : `${consultas} ${consultas === 1 ? 'consulta' : 'consultas'} y ${reuniones} ${
                reuniones === 1 ? 'reunión' : 'reuniones'
              }, de la más reciente a la más antigua`}
          {truncado && '. Se muestran solo los primeros registros.'}
        </p>
      </div>

      {registros.length > 0 && (
        <ol className="flex flex-col gap-3">
          {registros.map((registro) => (
            <li key={`${registro.tipo}-${registro.id}`}>
              <RegistroItem registro={registro} />
            </li>
          ))}
        </ol>
      )}
    </section>
  );
};
