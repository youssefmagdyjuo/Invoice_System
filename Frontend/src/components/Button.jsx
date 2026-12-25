import React from "react";

export default function Button({
  icon,
  type = "button",
  text,
  fun,
  style = "",
  disabled,
  id,
  name,
  className = ""
}) {
  return (
    <button
      type={type}
      onClick={fun}
      className={`btn ${style} ${className}`.trim()}
      disabled={disabled}
      id={id}
      name={name}
    >
      {icon} {text}
    </button>
  );
}
