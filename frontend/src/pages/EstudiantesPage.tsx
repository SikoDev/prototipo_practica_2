import { useParams } from 'react-router';
import { BuscarEstudiante } from '../components/estudiantes/BuscarEstudiante';
import { HistorialEstudiante } from '../components/estudiantes/HistorialEstudiante';
import { PerfilEstudiante } from '../components/estudiantes/PerfilEstudiante';
import { Alert } from '../components/ui/Alert';
import { useFetchJson } from '../hooks/useFetchJson';
import type { PerfilEstudiante as Perfil } from '../lib/estudiantes';

// Búsqueda de un estudiante por RUT: /estudiantes muestra el buscador y /estudiantes/:rut, su perfil
export const EstudiantesPage = () => {
  const { rut } = useParams();

  return (
    <div className="flex flex-col gap-6">
      <header>
        <h1 className="text-2xl font-semibold text-txt-primary">Buscar estudiante</h1>
        <p className="mt-1 text-foreground-secondary">
          Ingresa el RUT de un estudiante para ver sus datos, sus prácticas y su historial de atenciones.
        </p>
      </header>

      {/* key: si el RUT de la URL cambia (atrás/adelante del navegador), el campo se pone al día */}
      <BuscarEstudiante key={rut ?? ''} rutActual={rut} />

      {rut ? (
        <ResultadoEstudiante rut={rut} />
      ) : (
        <p className="rounded-2xl border border-dashed border-border p-6 text-center text-foreground-secondary">
          Aún no has buscado a ningún estudiante.
        </p>
      )}
    </div>
  );
};

const ResultadoEstudiante = ({ rut }: { rut: string }) => {
  const { datos, cargando, error } = useFetchJson<Perfil>(`/api/estudiantes/${encodeURIComponent(rut)}`);

  if (error) return <Alert>{error}</Alert>;
  if (!datos) {
    return (
      <p role="status" className="text-foreground-secondary">
        Cargando…
      </p>
    );
  }

  return (
    <div aria-busy={cargando} className={`flex flex-col gap-6 transition-opacity ${cargando ? 'opacity-60' : ''}`}>
      <PerfilEstudiante perfil={datos} />
      <HistorialEstudiante historial={datos.historial} />
    </div>
  );
};
