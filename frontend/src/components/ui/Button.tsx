import type { ButtonHTMLAttributes } from 'react';

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: 'primary' | 'secondary' | 'outline';
};

// primary: grafito; secondary: cian de marca; outline: neutro con borde que se tiñe de cian
const VARIANTES = {
  primary: 'bg-primary text-on-primary hover:opacity-90',
  secondary: 'bg-secondary text-on-secondary hover:opacity-90',
  outline: 'border border-border bg-surface text-txt-primary hover:border-secondary hover:bg-surface-hover hover:text-secondary',
};

export const Button = ({ variant = 'primary', className = '', type = 'button', ...props }: ButtonProps) => (
  <button
    type={type}
    className={`rounded-lg px-4 py-2 font-medium transition disabled:cursor-not-allowed disabled:opacity-60 ${VARIANTES[variant]} ${className}`}
    {...props}
  />
);
