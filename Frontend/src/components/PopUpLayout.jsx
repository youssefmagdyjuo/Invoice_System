import React from "react";

export default function PopUpLayout({ children, open }) {
  if (!open) return null;
  return (
    <div className="PopUpLayout_container flex">
      <div className="PopUpLayout_box">{children}</div>
    </div>
  );
}
