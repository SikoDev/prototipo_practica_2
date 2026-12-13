import { Link } from 'react-router';
import { useRoles } from '../hooks/useRoles';
import { useSession } from '../lib/auth-client';
import { etiquetaRol } from '../lib/roles';

// Qué puede hacer cada rol en el historial (sección 1 de la especificación: RBAC)
const DESCRIPCION_HISTORIAL: Record<string, string> = {
  coordinador_practica:
    'Revisa las consultas y reuniones de ambas carreras, todos los semestres, todas las prácticas y todos los profesores.',
  jefatura_carrera: 'Revisa la coordinación de prácticas y el historial de estudiantes y profesores, en modo lectura.',
  profesor_practica: 'Revisa las consultas y reuniones de los estudiantes que guías, en todos tus semestres y prácticas.',
};

export const DashboardPage = () => {
  const { data: session } = useSession();
  const { roles } = useRoles();

  // ProtectedRoute garantiza que hay sesión
  if (!session) return null;
  const { user } = session;

  const rol = roles.find((r) => r.id_rol === user.id_rol);
  const nombreCompleto = [user.name, user.apellido_paterno, user.apellido_materno].filter(Boolean).join(' ');

  return (
    <>
      <h1 className="text-2xl font-semibold text-txt-primary">Hola, {user.name}</h1>
      <p className="mt-1 text-foreground-secondary">Bienvenido/a al sistema de seguimiento de prácticas.</p>

      <Link
        to="/historial"
        className="mt-8 block rounded-2xl border border-border bg-surface p-6 transition hover:border-secondary hover:bg-surface-hover"
      >
        <h2 className="text-lg font-medium text-txt-primary">
          Historial de atenciones <span className="text-secondary">→</span>
        </h2>
        <p className="mt-1 text-foreground-secondary">
          {rol ? (DESCRIPCION_HISTORIAL[rol.nombre] ?? 'Revisa las consultas y reuniones.') : '…'} Filtra por
          estudiante, tipo de registro, semestre, práctica, carrera, profesor, fechas o palabras clave.
        </p>
      </Link>

      <section className="mt-6 rounded-2xl border border-border bg-surface p-6">
        <h2 className="text-lg font-medium text-txt-primary">Tu cuenta</h2>
        <dl className="mt-4 grid gap-4 sm:grid-cols-2">
          <Dato termino="Nombre" valor={nombreCompleto} />
          <Dato termino="RUT" valor={user.rut} />
          <Dato termino="Correo institucional" valor={user.email} />
          <Dato termino="Rol" valor={rol ? etiquetaRol(rol.nombre) : '…'} />
        </dl>
      </section>
    </>
  );
};

const Dato = ({ termino, valor }: { termino: string; valor: string }) => (
  <div>
    <dt className="text-sm text-foreground-muted">{termino}</dt>
    <dd className="mt-0.5 text-txt-primary">{valor}</dd>
  </div>
);
