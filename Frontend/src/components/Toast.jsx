import React, { useEffect } from "react";

const Toast = ({ message, type = "info", duration = 3200, onClose }) => {
  useEffect(() => {
    if (!duration) return undefined;
    const timer = setTimeout(() => {
      if (onClose) onClose();
    }, duration);
    return () => clearTimeout(timer);
  }, [duration, onClose]);

  const toastTypeStyles = {
    success: "bg-emerald-600 text-white border-emerald-700",
    error: "bg-rose-600 text-white border-rose-700",
    warning: "bg-amber-500 text-white border-amber-600",
    info: "bg-cyan-600 text-white border-cyan-700"
  };

  const toastIcons = {
    success: "fa-circle-check",
    error: "fa-circle-exclamation",
    warning: "fa-triangle-exclamation",
    info: "fa-circle-info"
  };

  return (
    <div
      role="status"
      className={`w-full sm:w-auto sm:min-w-[280px] sm:max-w-[380px] rounded-lg shadow-xl border px-4 py-3 flex items-center justify-between gap-3 transition-all ${
        toastTypeStyles[type] || toastTypeStyles.info
      }`}
    >
      <div className="flex items-center gap-2.5 text-sm font-medium">
        <i className={`fa-solid ${toastIcons[type] || toastIcons.info} text-base`}></i>
        <span>{message}</span>
      </div>
      <button
        type="button"
        aria-label="Close notification"
        className="text-white/80 hover:text-white text-lg leading-none cursor-pointer"
        onClick={() => onClose && onClose()}
      >
        &times;
      </button>
    </div>
  );
};

export default Toast;
