import type { AnchorHTMLAttributes, ReactNode } from 'react';
import './Button.css';

type Variant = 'primary' | 'dark' | 'soft' | 'outline-light';

interface ButtonProps extends AnchorHTMLAttributes<HTMLAnchorElement> {
  variant?: Variant;
  children: ReactNode;
}

export default function Button({ variant = 'primary', className = '', children, ...rest }: ButtonProps) {
  return (
    <a className={`btn btn--${variant} ${className}`.trim()} {...rest}>
      {children}
    </a>
  );
}
