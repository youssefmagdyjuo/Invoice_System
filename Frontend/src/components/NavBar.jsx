import React, { useEffect, useState } from "react";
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

  // Lock background scroll while mobile drawer is open
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [isOpen]);

  const isActive = (link) => {
    if (link.exact) return location.pathname === link.to;
    return location.pathname === link.to || location.pathname.startsWith(`${link.to}/`);
  };

  return (
    <div className="navBar_container no-print">
      {/* Mobile & Tablet top bar: Burger icon on left, large logo on right */}
      <header className="mobile_topbar">
        <button
          type="button"
          onClick={() => setIsOpen(true)}
          aria-label="Open navigation menu"
          className="w-10 h-10 rounded-lg bg-white/10 hover:bg-white/20 flex items-center justify-center text-white cursor-pointer shrink-0"
        >
          <i className="fa-solid fa-bars text-lg"></i>
        </button>

        <Link
          to="/"
          aria-label="Home"
          className="h-11 w-32 sm:w-36 overflow-hidden flex items-center justify-end shrink-0"
        >
          <img
            src={logoSrc}
            alt="Viteruca Logo"
            className="w-32 h-32 sm:w-36 sm:h-36 object-contain shrink-0"
          />
        </Link>
      </header>

      {/* Mobile & Tablet drawer backdrop */}
      <div
        className={`nav_backdrop ${isOpen ? "active" : ""}`}
        onClick={() => setIsOpen(false)}
      />

      <nav className={`sidebar_nav ${isOpen ? "nav_active" : ""}`} aria-label="Primary Navigation">
        <div>
          <div className="flex items-center justify-between lg:justify-center pt-1 pb-5 mb-4 border-b border-white/10">
            <Link
              to="/"
              onClick={() => setIsOpen(false)}
              className="flex flex-col items-start lg:items-center"
            >
              <div className="h-14 w-36 overflow-hidden flex items-center justify-center">
                <img
                  src={logoSrc}
                  alt="Viteruca Invoice System"
                  className="w-36 h-36 object-contain shrink-0"
                />
              </div>
              <span className="mt-1 text-[11px] uppercase tracking-widest text-cyan-300 font-semibold">
                Invoice Management
              </span>
            </Link>

            <button
              type="button"
              onClick={() => setIsOpen(false)}
              aria-label="Close navigation menu"
              className="lg:hidden w-9 h-9 rounded-lg bg-white/10 hover:bg-white/20 flex items-center justify-center text-white cursor-pointer"
            >
              <i className="fa-solid fa-xmark text-lg"></i>
            </button>
          </div>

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

        <div className="pt-4 mt-6 border-t border-white/10 text-xs text-slate-300 space-y-2">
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
