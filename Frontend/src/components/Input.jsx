import React from "react";

export default function Input({
  id,
  name,
  placeholder,
  checked,
  value,
  fun,
  type = "text",
  min,
  max,
  step,
  disabled,
  readOnly,
  required,
  className = ""
}) {
  return (
    <input
      type={type}
      value={type === "checkbox" ? undefined : value ?? ""}
      placeholder={placeholder}
      onChange={fun}
      name={name}
      id={id}
      min={min}
      max={max}
      step={step}
      disabled={disabled}
      readOnly={readOnly}
      required={required}
      className={className}
      checked={type === "checkbox" ? Boolean(checked) : undefined}
    />
  );
}
