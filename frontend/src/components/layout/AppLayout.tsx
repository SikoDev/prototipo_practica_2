import { useCallback, useState } from 'react';
import { Outlet } from 'react-router';
import { Icono, Sidebar } from './Sidebar';

const ID_SIDEBAR = 'sidebar';

// Estructura común de las páginas con sesión: sidebar a la izquierda y la página a la derecha
export const AppLayout = () => {
  const [menuAbierto, setMenuAbierto] = useState(false);
  const cerrarMenu = useCallback(() => setMenuAbierto(false), []);

  return (
    <div className="min-h-screen bg-background lg:pl-64">
      <Sidebar id={ID_SIDEBAR} abierto={menuAbierto} onCerrar={cerrarMenu} />

      {/* Barra superior solo en móvil, para abrir el menú */}
      <header className="sticky top-0 z-20 flex items-center gap-3 border-t-4 border-b border-t-secondary border-b-border bg-surface px-4 py-3 lg:hidden">
        <button
          type="button"
          onClick={() => setMenuAbierto(true)}
          aria-controls={ID_SIDEBAR}
          aria-expanded={menuAbierto}
          className="rounded-lg p-1.5 text-foreground-secondary transition hover:bg-surface-hover hover:text-txt-primary"
        >
          <Icono>
            <path d="M4 6h16M4 12h16M4 18h16" />
          </Icono>
          <span className="sr-only">Abrir menú</span>
        </button>
        <span className="font-semibold text-txt-primary">Prototipo Prácticas</span>
      </header>

      <main className="mx-auto max-w-5xl px-6 py-10">
        <Outlet />
      </main>
    </div>
  );
};
