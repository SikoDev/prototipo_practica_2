import type { ReactNode } from 'react';

// Par término / valor dentro de un <dl>
export const Dato = ({ termino, valor }: { termino: string; valor: ReactNode }) => (
  <div className="min-w-0">
    <dt className="text-sm text-foreground-muted">{termino}</dt>
    <dd className="mt-0.5 break-words text-txt-primary">{valor}</dd>
  </div>
);
