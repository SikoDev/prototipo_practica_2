import { useEffect, type ReactNode } from 'react';
import { NavLink, useNavigate } from 'react-router';
import { useRoles } from '../../hooks/useRoles';
import { signOut, useSession } from '../../lib/auth-client';
import { etiquetaRol } from '../../lib/roles';
import { Button } from '../ui/Button';

type SidebarProps = {
  id: string;
  abierto: boolean; // solo aplica en móvil; desde lg el sidebar siempre está visible
  onCerrar: () => void;
};

const ENLACES: { to: string; texto: string; icono: ReactNode }[] = [
  {
    to: '/dashboard',
    texto: 'Inicio',
    icono: <path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1z" />,
  },
  {
    to: '/historial',
    texto: 'Historial de atenciones',
    icono: <path d="M12 7v5l3 2M3 12a9 9 0 1 0 3-6.7M3 4v4h4" />,
  },
  {
    to: '/estudiantes',
    texto: 'Buscar estudiante',
    icono: <path d="M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM3 21v-1a6 6 0 0 1 8-5.7M14 17a3 3 0 1 0 6 0 3 3 0 0 0-6 0M21.5 21.5l-1.9-1.9" />,
  },
];

// Navegación lateral de las páginas con sesión: enlaces, usuario, rol y cierre de sesión
export const Sidebar = ({ id, abierto, onCerrar }: SidebarProps) => {
  const navigate = useNavigate();
  const { data: session } = useSession();
  const { roles } = useRoles();

  const rol = roles.find((r) => r.id_rol === session?.user.id_rol);

  // En móvil, Escape cierra el menú
  useEffect(() => {
    if (!abierto) return;
    const alPresionar = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onCerrar();
    };
    document.addEventListener('keydown', alPresionar);
    return () => document.removeEventListener('keydown', alPresionar);
  }, [abierto, onCerrar]);

  const cerrarSesion = async () => {
    await signOut();
    navigate('/login', { replace: true });
  };

  return (
    <>
      {/* Fondo que cubre la página mientras el menú está abierto en móvil */}
      {abierto && (
        <div aria-hidden="true" onClick={onCerrar} className="fixed inset-0 z-30 bg-background/70 backdrop-blur-sm lg:hidden" />
      )}

      <aside
        id={id}
        aria-label="Menú principal"
        className={`fixed inset-y-0 left-0 z-40 w-64 flex-col border-r border-t-4 border-border border-t-secondary bg-surface lg:flex ${
          abierto ? 'flex' : 'hidden'
        }`}
      >
        <div className="flex items-center justify-between px-5 py-5">
          <span className="font-semibold text-txt-primary">Prototipo Prácticas</span>
          <button
            type="button"
            onClick={onCerrar}
            className="rounded-lg p-1.5 text-foreground-secondary transition hover:bg-surface-hover hover:text-txt-primary lg:hidden"
          >
            <Icono>
              <path d="M6 6l12 12M18 6 6 18" />
            </Icono>
            <span className="sr-only">Cerrar menú</span>
          </button>
        </div>

        <nav aria-label="Principal" className="flex-1 overflow-y-auto px-3">
          <ul className="flex flex-col gap-1">
            {ENLACES.map((enlace) => (
              <li key={enlace.to}>
                <NavLink
                  to={enlace.to}
                  onClick={onCerrar}
                  className={({ isActive }) =>
                    `flex items-center gap-3 rounded-lg px-3 py-2 text-sm transition ${
                      isActive
                        ? 'bg-secondary/10 font-medium text-secondary'
                        : 'text-foreground-secondary hover:bg-surface-hover hover:text-txt-primary'
                    }`
                  }
                >
                  <Icono>{enlace.icono}</Icono>
                  {enlace.texto}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>

        <div className="flex flex-col gap-3 border-t border-divider p-4">
          {session && (
            <div className="min-w-0 text-sm">
              <p className="truncate font-medium text-txt-primary">{session.user.name}</p>
              <p className="truncate text-foreground-muted">{rol ? etiquetaRol(rol.nombre) : '…'}</p>
            </div>
          )}
          <Button variant="outline" onClick={cerrarSesion} className="w-full">
            Cerrar sesión
          </Button>
        </div>
      </aside>
    </>
  );
};

// Ícono de trazo de 20 px que toma el color del texto
export const Icono = ({ children }: { children: ReactNode }) => (
  <svg
    aria-hidden="true"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth={2}
    strokeLinecap="round"
    strokeLinejoin="round"
    className="size-5 shrink-0"
  >
    {children}
  </svg>
);
