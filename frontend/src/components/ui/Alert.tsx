import type { ReactNode } from 'react';

export const Alert = ({ children }: { children: ReactNode }) => (
  <p role="alert" className="rounded-lg border border-error/30 bg-error/5 px-3 py-2 text-sm text-error">
    {children}
  </p>
);
