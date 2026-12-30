import React from 'react';

// Label + input. "...inputProps" passes type, value, onChange, etc. to the input
export default function FormField({ label, ...inputProps }) {
  return (
    <label className="field">
      <span>{label}</span>
      <input {...inputProps} />
    </label>
  );
}
