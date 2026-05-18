import { forwardRef } from 'react';

const Input = forwardRef(function Input(
  { label, id, error, hint, className = '', as = 'input', children, ...rest },
  ref
) {
  const inputId = id || rest.name;
  const Element = as;
  const baseClass = `input ${error ? 'border-red-400 focus:border-red-500 focus:ring-red-200' : ''}`.trim();

  return (
    <div className={`flex flex-col ${className}`}>
      {label && (
        <label htmlFor={inputId} className="label">
          {label}
        </label>
      )}
      <Element id={inputId} ref={ref} className={baseClass} {...rest}>
        {children}
      </Element>
      {error ? (
        <p className="mt-1 text-xs text-red-600">{error}</p>
      ) : hint ? (
        <p className="mt-1 text-xs text-ink-500">{hint}</p>
      ) : null}
    </div>
  );
});

export default Input;
