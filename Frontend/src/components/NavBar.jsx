import React, { useState } from "react";
import { Link, useLocation } from "react-router-dom";

export default function NavBar() {
  const links = [
    { to: "/", icon: "fa-chart-pie", label: "Dashboard", exact: true },
    { to: "/createInvoice", icon: "fa-file-circle-plus", label: "Create Invoice" },
    { to: "/invoices", icon: "fa-file-invoice-dollar", label: "Invoices" },
    { to: "/clients", icon: "fa-users", label: "Clients" },
    { to: "/settings", icon: "fa-gear", label: "Settings" }
  ];

  const [isOpen, setIsOpen] = useState(false);
  const location = useLocation();
  const logoSrc = `${import.meta.env.BASE_URL}imges/logo.svg`;

  const isActive = (link) => {
    if (link.exact) return location.pathname === link.to;
    return location.pathname === link.to || location.pathname.startsWith(`${link.to}/`);
  };

  return (
    <div className="navBar_container no-print">
      {/* Mobile top bar */}
      <div className="mobile_topbar">
        <Link to="/" className="flex items-center gap-2.5">
          <img src={logoSrc} alt="Viteruca Logo" className="h-8 w-auto" />
        </Link>
        <button
          type="button"
          onClick={() => setIsOpen((prev) => !prev)}
          aria-label="Toggle navigation menu"
          className="w-9 h-9 rounded-lg bg-white/10 hover:bg-white/20 flex items-center justify-center text-white cursor-pointer"
        >
          <i className={`fa-solid ${isOpen ? "fa-xmark" : "fa-bars"} text-lg`}></i>
        </button>
      </div>

      {/* Mobile drawer backdrop */}
      <div
        className={`nav_backdrop ${isOpen ? "active" : ""}`}
        onClick={() => setIsOpen(false)}
      />

      <nav className={`sidebar_nav ${isOpen ? "nav_active" : ""}`}>
        <div>
          <Link
            to="/"
            onClick={() => setIsOpen(false)}
            className="flex flex-col items-center justify-center pt-2 pb-6 mb-5 border-b border-white/10"
          >
            <img src={logoSrc} alt="Viteruca Invoice System" className="w-36 h-auto" />
            <span className="mt-2 text-[11px] uppercase tracking-widest text-cyan-300 font-semibold">
              Invoice Management
            </span>
          </Link>

          <ul>
            {links.map((link) => (
              <Link to={link.to} key={link.to} onClick={() => setIsOpen(false)}>
                <li className={isActive(link) ? "active_link" : ""}>
                  <i className={`fa-solid ${link.icon}`}></i>
                  <span>{link.label}</span>
                </li>
              </Link>
            ))}
          </ul>
        </div>

        <div className="pt-4 border-t border-white/10 text-xs text-slate-300 space-y-2">
          <div className="flex items-center gap-2 px-2.5 py-2 rounded-lg bg-white/5">
            <span className="w-2 h-2 rounded-full bg-emerald-400 shrink-0"></span>
            <span className="truncate">Interactive Demo Mode</span>
          </div>
          <p className="text-[11px] text-slate-400 px-1">
            Data persists in your browser&apos;s local storage.
          </p>
        </div>
      </nav>
    </div>
  );
}
