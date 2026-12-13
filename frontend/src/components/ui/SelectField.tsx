import type { ReactNode, SelectHTMLAttributes } from 'react';

type SelectFieldProps = SelectHTMLAttributes<HTMLSelectElement> & {
  id: string;
  label: string;
  hint?: string;
  children: ReactNode;
};

export const SelectField = ({ id, label, hint, children, ...props }: SelectFieldProps) => (
  <div className="flex flex-col gap-1.5">
    <label htmlFor={id} className="text-sm font-medium text-txt-primary">
      {label}
    </label>
    <select
      id={id}
      name={id}
      aria-describedby={hint ? `${id}-hint` : undefined}
      className="rounded-lg border border-border bg-surface px-3 py-2 text-txt-primary accent-secondary caret-secondary transition hover:border-foreground-muted focus:border-secondary disabled:cursor-not-allowed disabled:bg-surface-hover disabled:text-foreground-muted"
      {...props}
    >
      {children}
    </select>
    {hint && (
      <p id={`${id}-hint`} className="text-xs text-foreground-muted">
        {hint}
      </p>
    )}
  </div>
);
