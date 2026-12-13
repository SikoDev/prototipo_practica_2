import { useState, type FormEvent } from 'react';
import { aQueryString, CLAVES_FILTRO, type ClaveFiltro, type OpcionesFiltros, type ValoresFiltro } from '../../lib/historial';
import { etiquetaRol } from '../../lib/roles';
import { Button } from '../ui/Button';
import { SelectField } from '../ui/SelectField';
import { TextField } from '../ui/TextField';

type FiltrosHistorialProps = {
  valores: ValoresFiltro; // filtros aplicados (los de la URL)
  opciones: OpcionesFiltros | undefined;
  onAplicar: (valores: ValoresFiltro) => void;
};

const VACIOS = Object.fromEntries(CLAVES_FILTRO.map((clave) => [clave, ''])) as ValoresFiltro;

/**
 * Barra de filtros del historial (RF-12).
 * Los selectores y las fechas se aplican al cambiar; los campos de texto, con Enter o "Buscar".
 */
export const FiltrosHistorial = ({ valores, opciones, onAplicar }: FiltrosHistorialProps) => {
  const [borrador, setBorrador] = useState(valores);

  // Si los filtros aplicados cambian desde fuera (atrás/adelante del navegador, "Limpiar"),
  // el formulario se pone al día
  const [aplicados, setAplicados] = useState(valores);
  if (aQueryString(valores) !== aQueryString(aplicados)) {
    setAplicados(valores);
    setBorrador(valores);
  }

  const cambiarTexto = (clave: ClaveFiltro, valor: string) => setBorrador({ ...borrador, [clave]: valor });

  const cambiarYAplicar = (clave: ClaveFiltro, valor: string) => {
    const nuevos = { ...borrador, [clave]: valor };
    setBorrador(nuevos);
    onAplicar(nuevos);
  };

  const enviar = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    onAplicar(borrador);
  };

  const hayFiltros = aQueryString(borrador) !== '';

  return (
    <form
      onSubmit={enviar}
      aria-label="Filtros del historial"
      className="flex flex-col gap-4 rounded-2xl border border-border bg-surface p-5"
    >
      <div className="grid gap-4 md:grid-cols-2">
        <TextField
          id="estudiante"
          label="Estudiante"
          type="search"
          placeholder="RUT, nombre, apellido o correo"
          value={borrador.estudiante}
          onChange={(e) => cambiarTexto('estudiante', e.target.value)}
        />
        <TextField
          id="q"
          label="Palabras clave"
          type="search"
          placeholder="En la consulta, la respuesta, la minuta o los acuerdos"
          value={borrador.q}
          onChange={(e) => cambiarTexto('q', e.target.value)}
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <SelectField id="tipo" label="Tipo de registro" value={borrador.tipo} onChange={(e) => cambiarYAplicar('tipo', e.target.value)}>
          <option value="">Consultas y reuniones</option>
          <option value="consulta">Solo consultas</option>
          <option value="reunion">Solo reuniones</option>
        </SelectField>

        <SelectField
          id="id_periodo_academico"
          label="Semestre"
          value={borrador.id_periodo_academico}
          onChange={(e) => cambiarYAplicar('id_periodo_academico', e.target.value)}
        >
          <option value="">Todos</option>
          {opciones?.periodos.map((p) => (
            <option key={p.id_periodo_academico} value={p.id_periodo_academico}>
              {p.codigo}
              {p.es_activo ? ' (activo)' : ''}
            </option>
          ))}
        </SelectField>

        <SelectField
          id="id_asignatura_practica"
          label="Práctica"
          value={borrador.id_asignatura_practica}
          onChange={(e) => cambiarYAplicar('id_asignatura_practica', e.target.value)}
        >
          <option value="">Todas</option>
          {opciones?.practicas.map((p) => (
            <option key={p.id_asignatura_practica} value={p.id_asignatura_practica}>
              {p.nombre}
            </option>
          ))}
        </SelectField>

        <SelectField
          id="id_carrera"
          label="Carrera"
          value={borrador.id_carrera}
          onChange={(e) => cambiarYAplicar('id_carrera', e.target.value)}
        >
          <option value="">Todas</option>
          {opciones?.carreras.map((c) => (
            <option key={c.id_carrera} value={c.id_carrera}>
              {c.codigo}: {c.nombre}
            </option>
          ))}
        </SelectField>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <SelectField
          id="id_usuario"
          label="Atendido o registrado por"
          value={borrador.id_usuario}
          onChange={(e) => cambiarYAplicar('id_usuario', e.target.value)}
        >
          <option value="">Cualquiera</option>
          {opciones?.usuarios.map((u) => (
            <option key={u.id} value={u.id}>
              {u.nombre} ({etiquetaRol(u.rol)})
            </option>
          ))}
        </SelectField>

        <TextField
          id="desde"
          label="Desde"
          type="date"
          value={borrador.desde}
          max={borrador.hasta || undefined}
          onChange={(e) => cambiarYAplicar('desde', e.target.value)}
        />
        <TextField
          id="hasta"
          label="Hasta"
          type="date"
          value={borrador.hasta}
          min={borrador.desde || undefined}
          onChange={(e) => cambiarYAplicar('hasta', e.target.value)}
        />

        <div className="flex items-end gap-2">
          <Button type="submit" variant="secondary" className="flex-1">
            Buscar
          </Button>
          <Button
            variant="outline"
            className="flex-1"
            disabled={!hayFiltros}
            onClick={() => {
              setBorrador(VACIOS);
              onAplicar(VACIOS);
            }}
          >
            Limpiar
          </Button>
        </div>
      </div>
    </form>
  );
};
