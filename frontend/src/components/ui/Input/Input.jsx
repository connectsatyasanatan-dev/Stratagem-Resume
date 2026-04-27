import React, { forwardRef } from 'react'
import './Input.css'

const Input = forwardRef(({
  label,
  error,
  description,
  className = '',
  type = 'text',
  ...props
}, ref) => {
  const inputClasses = [
    'input-field',
    error ? 'input-error' : '',
    className
  ].filter(Boolean).join(' ')

  return (
    <div className="input-group">
      {label && (
        <label className="input-label" htmlFor={props.id}>
          {label}
        </label>
      )}

      <input
        ref={ref}
        type={type}
        className={inputClasses}
        {...props}
      />

      {description && !error && (
        <p className="input-description">{description}</p>
      )}

      {error && (
        <p className="input-error-msg">{error}</p>
      )}
    </div>
  )
})

Input.displayName = 'Input'
export default Input