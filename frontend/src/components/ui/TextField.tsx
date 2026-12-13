import type { InputHTMLAttributes } from 'react';

type TextFieldProps = InputHTMLAttributes<HTMLInputElement> & {
  id: string;
  label: string;
  hint?: string;
};

export const TextField = ({ id, label, hint, ...props }: TextFieldProps) => (
  <div className="flex flex-col gap-1.5">
    <label htmlFor={id} className="text-sm font-medium text-txt-primary">
      {label}
    </label>
    <input
      id={id}
      name={id}
      aria-describedby={hint ? `${id}-hint` : undefined}
      className="rounded-lg border border-border bg-surface px-3 py-2 text-txt-primary accent-secondary caret-secondary transition placeholder:text-foreground-muted hover:border-foreground-muted focus:border-secondary disabled:cursor-not-allowed disabled:bg-surface-hover disabled:text-foreground-muted"
      {...props}
    />
    {hint && (
      <p id={`${id}-hint`} className="text-xs text-foreground-muted">
        {hint}
      </p>
    )}
  </div>
);
