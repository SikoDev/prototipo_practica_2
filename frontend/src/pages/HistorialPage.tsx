import { useSearchParams } from 'react-router';
import { FiltrosHistorial } from '../components/historial/FiltrosHistorial';
import { RegistroItem } from '../components/historial/RegistroItem';
import { Alert } from '../components/ui/Alert';
import { useFetchJson } from '../hooks/useFetchJson';
import {
  aQueryString,
  leerFiltros,
  type OpcionesFiltros,
  type RespuestaHistorial,
  type ValoresFiltro,
} from '../lib/historial';

// Historial de consultas y reuniones con filtros (RF-11, RF-12). Lo que se ve depende del rol.
export const HistorialPage = () => {
  const [params, setParams] = useSearchParams();
  const valores = leerFiltros(params);
  const query = aQueryString(valores);

  const { datos: opciones, error: errorOpciones } = useFetchJson<OpcionesFiltros>('/api/historial/filtros');
  const { datos, cargando, error } = useFetchJson<RespuestaHistorial>(`/api/historial${query ? `?${query}` : ''}`);

  const aplicar = (nuevos: ValoresFiltro) => setParams(aQueryString(nuevos));

  return (
    <div className="flex flex-col gap-6">
      <header>
        <h1 className="text-2xl font-semibold text-txt-primary">Historial de atenciones</h1>
        {opciones && (
          <p className="mt-1 text-foreground-secondary">
            {opciones.alcance === 'todos'
              ? 'Consultas y reuniones de todas las carreras, semestres y prácticas.'
              : 'Consultas y reuniones de los estudiantes que guías.'}
          </p>
        )}
      </header>

      {errorOpciones && <Alert>No se pudieron cargar las opciones de los filtros: {errorOpciones}</Alert>}

      <FiltrosHistorial valores={valores} opciones={opciones} onAplicar={aplicar} />

      <section aria-labelledby="resultados" aria-busy={cargando}>
        <h2 id="resultados" className="sr-only">
          Resultados
        </h2>

        {error ? (
          <Alert>{error}</Alert>
        ) : !datos ? (
          <p role="status" className="text-foreground-secondary">
            Cargando…
          </p>
        ) : (
          <div className={`flex flex-col gap-3 transition-opacity ${cargando ? 'opacity-60' : ''}`}>
            <p role="status" className="text-sm text-foreground-secondary">
              {datos.registros.length === 0
                ? 'No hay registros con estos filtros.'
                : `${datos.registros.length} ${datos.registros.length === 1 ? 'registro' : 'registros'}, del más reciente al más antiguo`}
              {datos.truncado && '. Se muestran solo los primeros; agrega filtros para acotar la búsqueda.'}
            </p>

            <ol className="flex flex-col gap-3">
              {datos.registros.map((registro) => (
                <li key={`${registro.tipo}-${registro.id}`}>
                  <RegistroItem registro={registro} />
                </li>
              ))}
            </ol>
          </div>
        )}
      </section>
    </div>
  );
};
