import React, { forwardRef } from 'react';
import { EyeIcon, EyeOffIcon } from 'lucide-react';

const Input = forwardRef(({ 
  label, 
  type = 'text', 
  error, 
  icon: Icon, 
  showPasswordToggle = false,
  className = '',
  ...props 
}, ref) => {
  const [showPassword, setShowPassword] = React.useState(false);
  
  const inputType = showPasswordToggle ? (showPassword ? 'text' : 'password') : type;
  const inputId = props.id || props.name;
  const errorId = inputId ? `${inputId}-error` : undefined;

  return (
    <div className="form-field">
      {label && (
        <label className="field-label" htmlFor={inputId}>
          {label}
        </label>
      )}
      
      <div className="relative">
        {Icon && (
          <Icon className="field-icon" size={18} aria-hidden="true" />
        )}
        
        <input
          ref={ref}
          id={inputId}
          type={inputType}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? errorId : undefined}
          className={`field-input${Icon ? ' has-leading-icon' : ''}${showPasswordToggle ? ' has-trailing-action' : ''}${error ? ' has-error' : ''} ${className}`}
          {...props}
        />
        
        {showPasswordToggle && (
          <button
            type="button"
            className="field-toggle"
            aria-label={`${showPassword ? 'Hide' : 'Show'} ${label || 'password'}`}
            aria-pressed={showPassword}
            onClick={() => setShowPassword(!showPassword)}
          >
            {showPassword ? (
              <EyeOffIcon size={17} aria-hidden="true" />
            ) : (
              <EyeIcon size={17} aria-hidden="true" />
            )}
          </button>
        )}
      </div>
      
      {error && (
        <p className="field-error" id={errorId}>{error}</p>
      )}
    </div>
  );
});

Input.displayName = 'Input';

export default Input;