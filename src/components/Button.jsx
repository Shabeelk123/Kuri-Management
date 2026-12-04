const VARIANTS = {
  primary:
    'bg-primary-container text-on-primary shadow-brand hover:brightness-110 active:scale-[0.98]',
  secondary:
    'bg-surface-container-lowest text-on-surface border border-outline-variant hover:bg-surface-container-low active:scale-[0.98]',
  ghost: 'bg-transparent text-on-surface-variant hover:text-primary-container active:scale-[0.98]',
  danger: 'bg-error text-on-error shadow-sm hover:brightness-110 active:scale-[0.98]',
}

const SIZES = {
  lg: 'h-14 rounded-xl',
  md: 'h-12 rounded-lg',
}

export default function Button({
  children,
  variant = 'primary',
  size = 'lg',
  icon,
  className = '',
  ...props
}) {
  return (
    <button
      className={`w-full flex items-center justify-center gap-2 font-label-lg text-label-lg font-bold transition-all duration-150 disabled:opacity-50 disabled:shadow-none disabled:pointer-events-none ${VARIANTS[variant]} ${SIZES[size]} ${className}`}
      {...props}
    >
      {icon}
      {children}
    </button>
  )
}
