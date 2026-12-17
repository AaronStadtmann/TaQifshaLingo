import { forwardRef, type ButtonHTMLAttributes } from 'react';
import { cn } from '@/lib/cn';

type Variant = 'primary' | 'secondary' | 'ghost' | 'gj' | 'ok' | 'danger' | 'gold';
type Size = 'sm' | 'md' | 'lg';

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  size?: Size;
  block?: boolean;
}

const variants: Record<Variant, string> = {
  primary: 'bg-brand text-white hover:brightness-110 active:brightness-95 shadow-[0_3px_0_var(--brand-deep)] active:shadow-none active:translate-y-[3px]',
  secondary: 'bg-surface text-ink border border-line-strong hover:bg-surface-2 shadow-[0_3px_0_var(--line-strong)] active:shadow-none active:translate-y-[3px]',
  ghost: 'bg-transparent text-ink-2 hover:bg-surface-2 hover:text-ink',
  gj: 'bg-gj text-white hover:brightness-110 shadow-[0_3px_0_color-mix(in_srgb,var(--gj)_60%,black)] active:shadow-none active:translate-y-[3px]',
  ok: 'bg-ok text-white hover:brightness-110 shadow-[0_3px_0_color-mix(in_srgb,var(--ok)_60%,black)] active:shadow-none active:translate-y-[3px] dark:text-[#06210f]',
  danger: 'bg-err text-white hover:brightness-110 shadow-[0_3px_0_color-mix(in_srgb,var(--err)_60%,black)] active:shadow-none active:translate-y-[3px] dark:text-[#2a0710]',
  gold: 'bg-gold text-[#3d2800] hover:brightness-105 shadow-[0_3px_0_color-mix(in_srgb,var(--gold)_65%,black)] active:shadow-none active:translate-y-[3px]',
};

const sizes: Record<Size, string> = {
  sm: 'h-9 px-3.5 text-sm rounded-xl gap-1.5',
  md: 'h-11 px-5 text-[15px] rounded-2xl gap-2',
  lg: 'h-14 px-6 text-base rounded-2xl gap-2 tracking-wide',
};

/** Knopf. `lg` + `block` ist die große Hauptaktion unten auf dem Bildschirm. */
export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  { variant = 'primary', size = 'md', block, className, type = 'button', ...rest },
  ref,
) {
  return (
    <button
      ref={ref}
      type={type}
      className={cn(
        'inline-flex select-none items-center justify-center font-bold transition-[transform,box-shadow,filter,background-color] duration-100 disabled:pointer-events-none disabled:opacity-45 disabled:shadow-none',
        variants[variant],
        sizes[size],
        block && 'w-full',
        className,
      )}
      {...rest}
    />
  );
});
