import { useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router';
import { useRoles } from '../../hooks/useRoles';
import { signUp, useSession } from '../../lib/auth-client';
import { traducirErrorAuth } from '../../lib/auth-errors';
import { etiquetaRol } from '../../lib/roles';
import { Alert } from '../ui/Alert';
import { Button } from '../ui/Button';
import { SelectField } from '../ui/SelectField';
import { TextField } from '../ui/TextField';

const MIN_PASSWORD = 8;

export const RegisterForm = () => {
  const navigate = useNavigate();
  const { refetch } = useSession();
  const { roles, cargando: cargandoRoles, error: errorRoles } = useRoles();
  const [error, setError] = useState<string | null>(null);
  const [enviando, setEnviando] = useState(false);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const datos = new FormData(event.currentTarget);
    const texto = (campo: string) => String(datos.get(campo) ?? '').trim();

    const password = String(datos.get('password'));
    if (password !== String(datos.get('confirmar_password'))) {
      setError('Las contraseñas no coinciden');
      return;
    }

    setError(null);
    setEnviando(true);

    const { error } = await signUp.email({
      name: texto('nombres'),
      email: texto('email'),
      password,
      rut: texto('rut'),
      apellido_paterno: texto('apellido_paterno'),
      apellido_materno: texto('apellido_materno') || undefined,
      id_rol: Number(datos.get('id_rol')),
    });

    if (error) {
      setError(traducirErrorAuth(error));
      setEnviando(false);
      return;
    }

    // El registro inicia sesión automáticamente: espera la sesión y entra al dashboard
    await refetch();
    navigate('/dashboard', { replace: true });
  };

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
      {error && <Alert>{error}</Alert>}

      <TextField id="nombres" label="Nombres" autoComplete="given-name" required />

      <div className="grid gap-4 sm:grid-cols-2">
        <TextField id="apellido_paterno" label="Apellido paterno" autoComplete="family-name" required />
        <TextField id="apellido_materno" label="Apellido materno (opcional)" />
      </div>

      <TextField
        id="rut"
        label="RUT"
        placeholder="12.345.678-9"
        pattern="\d{1,2}\.?\d{3}\.?\d{3}-[\dkK]"
        title="Formato: 12.345.678-9"
        required
      />

      <TextField
        id="email"
        label="Correo institucional"
        type="email"
        autoComplete="email"
        placeholder="nombre@ubb.cl"
        required
      />

      <SelectField
        id="id_rol"
        label="Rol"
        defaultValue=""
        required
        disabled={cargandoRoles || !!errorRoles}
        hint="Solo para el prototipo: elige el rol con el que quieres usar el sistema."
      >
        <option value="" disabled>
          {cargandoRoles ? 'Cargando roles…' : 'Selecciona un rol'}
        </option>
        {roles.map((rol) => (
          <option key={rol.id_rol} value={rol.id_rol}>
            {etiquetaRol(rol.nombre)}
          </option>
        ))}
      </SelectField>
      {errorRoles && <Alert>{errorRoles}. Revisa que el backend esté en ejecución.</Alert>}

      <TextField
        id="password"
        label="Contraseña"
        type="password"
        autoComplete="new-password"
        minLength={MIN_PASSWORD}
        hint={`Mínimo ${MIN_PASSWORD} caracteres.`}
        required
      />

      <TextField
        id="confirmar_password"
        label="Confirmar contraseña"
        type="password"
        autoComplete="new-password"
        minLength={MIN_PASSWORD}
        required
      />

      <Button type="submit" disabled={enviando || cargandoRoles || !!errorRoles} className="mt-2">
        {enviando ? 'Creando cuenta…' : 'Crear cuenta'}
      </Button>
    </form>
  );
};
