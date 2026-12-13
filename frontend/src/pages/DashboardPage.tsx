import { useNavigate } from 'react-router';
import { Button } from '../components/ui/Button';
import { useRoles } from '../hooks/useRoles';
import { signOut, useSession } from '../lib/auth-client';
import { etiquetaRol } from '../lib/roles';

export const DashboardPage = () => {
  const navigate = useNavigate();
  const { data: session } = useSession();
  const { roles } = useRoles();

  // ProtectedRoute garantiza que hay sesión
  if (!session) return null;
  const { user } = session;

  const rol = roles.find((r) => r.id_rol === user.id_rol);
  const nombreCompleto = [user.name, user.apellido_paterno, user.apellido_materno].filter(Boolean).join(' ');

  const cerrarSesion = async () => {
    await signOut();
    navigate('/login', { replace: true });
  };

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b border-border bg-surface">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-6 py-4">
          <span className="font-semibold text-txt-primary">Prototipo Prácticas</span>
          <Button variant="secondary" onClick={cerrarSesion}>
            Cerrar sesión
          </Button>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-6 py-10">
        <h1 className="text-2xl font-semibold text-txt-primary">Hola, {user.name}</h1>
        <p className="mt-1 text-foreground-secondary">Bienvenido/a al dashboard.</p>

        <section className="mt-8 rounded-2xl border border-border bg-surface p-6">
          <h2 className="text-lg font-medium text-txt-primary">Tu cuenta</h2>
          <dl className="mt-4 grid gap-4 sm:grid-cols-2">
            <Dato termino="Nombre" valor={nombreCompleto} />
            <Dato termino="RUT" valor={user.rut} />
            <Dato termino="Correo institucional" valor={user.email} />
            <Dato termino="Rol" valor={rol ? etiquetaRol(rol.nombre) : '…'} />
          </dl>
        </section>
      </main>
    </div>
  );
};

const Dato = ({ termino, valor }: { termino: string; valor: string }) => (
  <div>
    <dt className="text-sm text-foreground-muted">{termino}</dt>
    <dd className="mt-0.5 text-txt-primary">{valor}</dd>
  </div>
);
