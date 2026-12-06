import React from 'react';

function Field({
  label,
  value,
  onChange,
  placeholder,
  type = "text",
  error,
  disabled = false,
  readOnly = false
}) {
  const stateProps = onChange ? {
    value: value ?? "",
    onChange: (event) => onChange(event.target.value)
  } : { defaultValue: value };
  return <label className="field">
      <span>{label}</span>
      <input
        type={type}
        {...stateProps}
        placeholder={placeholder}
        disabled={disabled}
        readOnly={readOnly}
      />
      {error && <small>{error}</small>}
    </label>;
}

export default Field;
