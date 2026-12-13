import type { ReactNode } from 'react';

type AuthLayoutProps = {
  title: string;
  subtitle: string;
  children: ReactNode;
  footer: ReactNode;
};

// Contenedor común de las páginas de login y registro
export const AuthLayout = ({ title, subtitle, children, footer }: AuthLayoutProps) => (
  <main className="grid min-h-screen place-items-center bg-background px-4 py-10">
    <div className="w-full max-w-md">
      <div className="rounded-2xl border border-t-4 border-border border-t-secondary bg-surface p-8 shadow-sm">
        <header className="mb-6">
          <h1 className="text-2xl font-semibold text-txt-primary">{title}</h1>
          <p className="mt-1 text-sm text-foreground-secondary">{subtitle}</p>
        </header>
        {children}
      </div>
      <div className="mt-6 text-center text-sm text-foreground-secondary">{footer}</div>
    </div>
  </main>
);
