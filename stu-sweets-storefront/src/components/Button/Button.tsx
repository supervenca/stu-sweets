import type { ButtonHTMLAttributes, ReactNode } from 'react'
import { Link, type LinkProps } from 'react-router'
import LoaderIcon from '@/assets/icons/loader.svg?react'
import s from './Button.module.scss'

// UI Kit → Button.
// Primary — main action, Secondary — additional, Tertiary — no fill.
// M = 44px, L = 52px. Hover/Focus/Disabled come from CSS states.

export type ButtonVariant = 'primary' | 'secondary' | 'tertiary'
export type ButtonSize = 'm' | 'l'

type CommonProps = {
  variant?: ButtonVariant
  size?: ButtonSize
  /** Icon before the label (20px). Without children → square icon-only button. */
  icon?: ReactNode
  /** Stretch to the parent's width (e.g. "В корзину за 30 €" on the product page). */
  fullWidth?: boolean
  children?: ReactNode
}

function classes({ variant = 'primary', size = 'm', fullWidth, icon, children }: CommonProps, extra?: string) {
  return [
    s.button,
    s[variant],
    s[size],
    fullWidth && s.fullWidth,
    icon && !children && s.iconOnly,
    extra,
  ]
    .filter(Boolean)
    .join(' ')
}

type ButtonProps = CommonProps &
  ButtonHTMLAttributes<HTMLButtonElement> & {
    /** Shows a spinner and blocks clicks, keeping the normal (not disabled) look. */
    loading?: boolean
  }

export function Button({
  variant,
  size,
  icon,
  fullWidth,
  loading = false,
  className,
  children,
  type = 'button',
  onClick,
  ...rest
}: ButtonProps) {
  return (
    <button
      type={type}
      className={classes({ variant, size, fullWidth, icon, children }, className)}
      aria-busy={loading || undefined}
      data-loading={loading || undefined}
      // Not `disabled` while loading: keeps focus and the regular look.
      onClick={loading ? undefined : onClick}
      {...rest}
    >
      {loading ? <LoaderIcon className={`${s.icon} ${s.spinner}`} aria-hidden /> : icon && <span className={s.icon} aria-hidden>{icon}</span>}
      {children}
    </button>
  )
}

type ButtonLinkProps = CommonProps & Omit<LinkProps, 'children'>

/** Same look as Button, but navigates (e.g. "На главную", "Продолжить покупки"). */
export function ButtonLink({ variant, size, icon, fullWidth, className, children, ...rest }: ButtonLinkProps) {
  return (
    <Link className={classes({ variant, size, fullWidth, icon, children }, className)} {...rest}>
      {icon && <span className={s.icon} aria-hidden>{icon}</span>}
      {children}
    </Link>
  )
}
