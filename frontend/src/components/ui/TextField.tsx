import type { InputHTMLAttributes } from 'react';

type TextFieldProps = InputHTMLAttributes<HTMLInputElement> & {
  id: string;
  label: string;
  hint?: string;
  error?: string; // mensaje bajo el campo; también lo marca como inválido
};

export const TextField = ({ id, label, hint, error, ...props }: TextFieldProps) => {
  const descripciones = [hint && `${id}-hint`, error && `${id}-error`].filter(Boolean).join(' ');

  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="text-sm font-medium text-txt-primary">
        {label}
      </label>
      <input
        id={id}
        name={id}
        aria-describedby={descripciones || undefined}
        aria-invalid={error ? true : undefined}
        className={`rounded-lg border bg-surface px-3 py-2 text-txt-primary accent-secondary caret-secondary transition placeholder:text-foreground-muted disabled:cursor-not-allowed disabled:bg-surface-hover disabled:text-foreground-muted ${
          error ? 'border-error' : 'border-border hover:border-foreground-muted focus:border-secondary'
        }`}
        {...props}
      />
      {hint && (
        <p id={`${id}-hint`} className="text-xs text-foreground-muted">
          {hint}
        </p>
      )}
      {error && (
        <p id={`${id}-error`} className="text-xs text-error">
          {error}
        </p>
      )}
    </div>
  );
};
