import React from 'react';

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
}

export function Input({ label, error, className = '', ...props }: InputProps) {
  return (
    <div className={`input-group ${className}`} style={{ marginBottom: '1rem' }}>
      {label && <label>{label}</label>}
      <input {...props} />
      {error && <p style={{ color: 'var(--accent)', fontSize: '0.875rem', marginTop: '0.25rem' }}>{error}</p>}
    </div>
  );
}
