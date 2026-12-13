import { useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router';
import { signIn, useSession } from '../../lib/auth-client';
import { traducirErrorAuth } from '../../lib/auth-errors';
import { Alert } from '../ui/Alert';
import { Button } from '../ui/Button';
import { TextField } from '../ui/TextField';

export const LoginForm = () => {
  const navigate = useNavigate();
  const { refetch } = useSession();
  const [error, setError] = useState<string | null>(null);
  const [enviando, setEnviando] = useState(false);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const datos = new FormData(event.currentTarget);

    setError(null);
    setEnviando(true);

    const { error } = await signIn.email({
      email: String(datos.get('email')).trim(),
      password: String(datos.get('password')),
    });

    if (error) {
      setError(traducirErrorAuth(error));
      setEnviando(false);
      return;
    }

    // Espera a que la sesión esté disponible antes de entrar al dashboard
    await refetch();
    navigate('/dashboard', { replace: true });
  };

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
      {error && <Alert>{error}</Alert>}

      <TextField
        id="email"
        label="Correo institucional"
        type="email"
        autoComplete="email"
        placeholder="nombre@ubb.cl"
        required
      />

      <TextField
        id="password"
        label="Contraseña"
        type="password"
        autoComplete="current-password"
        required
      />

      <Button type="submit" disabled={enviando} className="mt-2">
        {enviando ? 'Ingresando…' : 'Iniciar sesión'}
      </Button>
    </form>
  );
};
