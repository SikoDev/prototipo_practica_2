import { useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router';
import { rutParaUrl } from '../../lib/rut';
import { Button } from '../ui/Button';
import { TextField } from '../ui/TextField';

type BuscarEstudianteProps = {
  rutActual?: string; // RUT de la URL, para mostrarlo en el campo
};

// Formulario de búsqueda por RUT. Valida el dígito verificador antes de ir a /estudiantes/:rut
export const BuscarEstudiante = ({ rutActual = '' }: BuscarEstudianteProps) => {
  const navigate = useNavigate();
  const [valor, setValor] = useState(rutActual);
  const [error, setError] = useState<string>();

  const enviar = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const rut = rutParaUrl(valor);
    if (!rut) {
      setError('Ingresa un RUT válido, por ejemplo 20.123.456-7. Revisa el dígito verificador.');
      return;
    }
    navigate(`/estudiantes/${rut}`);
  };

  return (
    <form
      onSubmit={enviar}
      role="search"
      aria-label="Buscar estudiante por RUT"
      noValidate
      className="flex flex-col gap-3 rounded-2xl border border-border bg-surface p-5 sm:flex-row sm:items-start"
    >
      <div className="flex-1">
        <TextField
          id="rut"
          label="RUT del estudiante"
          placeholder="20.123.456-7"
          hint={error ? undefined : 'Con o sin puntos y guion'}
          autoComplete="off"
          spellCheck={false}
          value={valor}
          error={error}
          onChange={(e) => {
            setValor(e.target.value);
            setError(undefined);
          }}
        />
      </div>
      {/* sm:mt-6.5 alinea el botón con el campo, debajo de la etiqueta */}
      <Button type="submit" variant="secondary" className="sm:mt-6.5">
        Buscar
      </Button>
    </form>
  );
};
