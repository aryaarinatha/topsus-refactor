const VARIANTS = {
  primary: 'btn btn-primary',
  secondary: 'btn btn-secondary',
  danger: 'btn btn-danger',
  ghost: 'btn btn-ghost',
};

export default function Button({
  variant = 'primary',
  type = 'button',
  className = '',
  disabled,
  loading = false,
  children,
  ...rest
}) {
  const variantClass = VARIANTS[variant] || VARIANTS.primary;
  return (
    <button
      type={type}
      disabled={disabled || loading}
      className={`${variantClass} ${className}`.trim()}
      {...rest}
    >
      {loading ? (
        <span className="inline-flex items-center gap-2">
          <span
            className="h-4 w-4 animate-spin rounded-full border-2 border-current border-r-transparent"
            aria-hidden="true"
          />
          <span>Memproses...</span>
        </span>
      ) : (
        children
      )}
    </button>
  );
}
