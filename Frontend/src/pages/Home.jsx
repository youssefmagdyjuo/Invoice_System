import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import Button from "../components/Button";
import { api } from "../services/api";
import { generatePDF } from "../utilities/generatePDF";

const statusBadgeStyles = {
  paid: "bg-emerald-50 text-emerald-700 border-emerald-200",
  pending: "bg-amber-50 text-amber-700 border-amber-200",
  overdue: "bg-rose-50 text-rose-700 border-rose-200",
  draft: "bg-slate-100 text-slate-600 border-slate-200"
};

export default function Home() {
  const [invoices, setInvoices] = useState([]);
  const [clients, setClients] = useState([]);
  const [settings, setSettings] = useState({ currency: "$", companyName: "Viteruca Solutions Ltd." });

  useEffect(() => {
    const loadDashboard = async () => {
      const [invData, clientData, settingsData] = await Promise.all([
        api.getInvoices(),
        api.getClients(),
        api.getSettings()
      ]);
      setInvoices(invData || []);
      setClients(clientData || []);
      setSettings(settingsData || { currency: "$", companyName: "Viteruca Solutions Ltd." });
    };
    loadDashboard();
  }, []);

  const currency = settings.currency || "$";
  const formatMoney = (amount) =>
    `${currency}${Number(amount || 0).toLocaleString(undefined, {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    })}`;

  const paidTotal = invoices
    .filter((i) => i.status === "paid")
    .reduce((sum, i) => sum + Number(i.total_price || 0), 0);
  const pendingTotal = invoices
    .filter((i) => i.status === "pending")
    .reduce((sum, i) => sum + Number(i.total_price || 0), 0);
  const overdueTotal = invoices
    .filter((i) => i.status === "overdue")
    .reduce((sum, i) => sum + Number(i.total_price || 0), 0);
  const paidCount = invoices.filter((i) => i.status === "paid").length;
  const pendingCount = invoices.filter((i) => i.status === "pending").length;
  const overdueCount = invoices.filter((i) => i.status === "overdue").length;

  const recentInvoices = invoices.slice(0, 5);
  const heroImgSrc = `${import.meta.env.BASE_URL}imges/homeImge.svg`;

  return (
    <div className="page">
      <div className="page_container space-y-6">
        {/* Hero Banner */}
        <section className="rounded-xl bg-gradient-to-r from-slate-800 via-slate-700 to-cyan-800 text-white p-6 md:p-8 flex flex-col md:flex-row items-center justify-between gap-6 shadow-md">
          <div className="space-y-3 max-w-xl">
            <span className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider bg-white/15 text-cyan-200 px-3 py-1 rounded-full">
              <i className="fa-solid fa-bolt"></i> {settings.companyName || "Viteruca Solutions"}
            </span>
            <h1 className="text-2xl md:text-3xl font-extrabold leading-tight">
              Invoice Management Dashboard
            </h1>
            <p className="text-sm md:text-base text-slate-200">
              Create professional invoices with automatic numbering, track payment statuses,
              manage your client directory, and export print-ready PDF documents.
            </p>
            <div className="flex flex-wrap gap-3 pt-2">
              <Link to="/createInvoice">
                <Button
                  type="button"
                  icon={<i className="fa-solid fa-plus"></i>}
                  text="Add Invoice"
                  style="btn_primary"
                />
              </Link>
              <Link to="/invoices">
                <Button
                  type="button"
                  icon={<i className="fa-solid fa-file-invoice"></i>}
                  text="All Invoices"
                  style="btn_secondry"
                />
              </Link>
              <Link
                to="/clients"
                className="inline-flex items-center gap-2 px-4 h-[2.75rem] rounded-lg border border-white/30 bg-white/10 hover:bg-white/20 text-white text-sm font-semibold transition-colors"
              >
                <i className="fa-solid fa-users"></i> Clients ({clients.length})
              </Link>
            </div>
          </div>

          <div className="w-48 md:w-64 shrink-0 bg-white/95 rounded-xl p-3 shadow-lg">
            <img src={heroImgSrc} alt="Invoice Management Illustration" className="w-full h-auto" />
          </div>
        </section>

        {/* KPI Cards */}
        <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm hover:shadow-md transition-shadow">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                Collected Revenue
              </span>
              <span className="w-9 h-9 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center">
                <i className="fa-solid fa-circle-check"></i>
              </span>
            </div>
            <p className="text-2xl font-extrabold text-slate-800 mt-2">{formatMoney(paidTotal)}</p>
            <p className="text-xs text-emerald-600 font-medium mt-1">
              {paidCount} paid invoice{paidCount === 1 ? "" : "s"}
            </p>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm hover:shadow-md transition-shadow">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                Pending Payment
              </span>
              <span className="w-9 h-9 rounded-lg bg-amber-50 text-amber-600 flex items-center justify-center">
                <i className="fa-solid fa-clock"></i>
              </span>
            </div>
            <p className="text-2xl font-extrabold text-slate-800 mt-2">
              {formatMoney(pendingTotal)}
            </p>
            <p className="text-xs text-amber-600 font-medium mt-1">
              {pendingCount} awaiting payment
            </p>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm hover:shadow-md transition-shadow">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                Overdue Balance
              </span>
              <span className="w-9 h-9 rounded-lg bg-rose-50 text-rose-600 flex items-center justify-center">
                <i className="fa-solid fa-triangle-exclamation"></i>
              </span>
            </div>
            <p className="text-2xl font-extrabold text-slate-800 mt-2">
              {formatMoney(overdueTotal)}
            </p>
            <p className="text-xs text-rose-600 font-medium mt-1">
              {overdueCount} overdue invoice{overdueCount === 1 ? "" : "s"}
            </p>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm hover:shadow-md transition-shadow">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                Total Invoices & Clients
              </span>
              <span className="w-9 h-9 rounded-lg bg-cyan-50 text-cyan-600 flex items-center justify-center">
                <i className="fa-solid fa-folder-open"></i>
              </span>
            </div>
            <p className="text-2xl font-extrabold text-slate-800 mt-2">{invoices.length}</p>
            <p className="text-xs text-cyan-700 font-medium mt-1">
              Across {clients.length} client{clients.length === 1 ? "" : "s"}
            </p>
          </div>
        </section>

        {/* Recent Invoices */}
        <section className="space-y-3">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-lg font-bold text-slate-800">Recent Invoices</h2>
              <p className="text-xs text-slate-500">
                Latest billing activity across your client accounts
              </p>
            </div>
            <Link
              to="/invoices"
              className="text-sm font-semibold text-cyan-600 hover:text-cyan-700 flex items-center gap-1.5"
            >
              View All <i className="fa-solid fa-arrow-right text-xs"></i>
            </Link>
          </div>

          <div className="scrollable_container rounded-lg border border-slate-200">
            <table className="invoices_table">
              <thead>
                <tr>
                  <th>Invoice #</th>
                  <th>Client</th>
                  <th>Issue Date</th>
                  <th>Status</th>
                  <th>Amount</th>
                  <th className="text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {recentInvoices.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="text-center py-8 text-slate-500">
                      No invoices yet.{" "}
                      <Link to="/createInvoice" className="text-cyan-600 font-semibold underline">
                        Create your first invoice
                      </Link>
                    </td>
                  </tr>
                ) : (
                  recentInvoices.map((inv) => {
                    const status = inv.status || (inv.draft ? "draft" : "pending");
                    return (
                      <tr key={inv._id}>
                        <td className="font-semibold text-slate-800">
                          <Link
                            to={`/invoices/invoiceDetails/${inv._id}`}
                            className="hover:text-cyan-600 transition-colors"
                          >
                            {inv.invoiceNumber}
                          </Link>
                        </td>
                        <td>
                          <div className="font-medium text-slate-800">{inv.clientName}</div>
                          <div className="text-xs text-slate-500">
                            {inv.clientAddress?.country || "—"}
                          </div>
                        </td>
                        <td>{inv.date ? inv.date.split("T")[0] : "—"}</td>
                        <td>
                          <span
                            className={`inline-block text-xs font-semibold px-2.5 py-0.5 rounded-full border capitalize ${
                              statusBadgeStyles[status] || statusBadgeStyles.pending
                            }`}
                          >
                            {status}
                          </span>
                        </td>
                        <td className="font-bold text-slate-800">{formatMoney(inv.total_price)}</td>
                        <td className="text-right">
                          <div className="inline-flex items-center gap-2">
                            <Link
                              to={`/invoices/invoiceDetails/${inv._id}`}
                              title="Edit Invoice"
                              className="px-2.5 py-1.5 text-xs font-medium rounded-md bg-slate-100 hover:bg-cyan-50 hover:text-cyan-700 text-slate-700 transition-colors"
                            >
                              <i className="fa-solid fa-pen-to-square mr-1"></i>Edit
                            </Link>
                            <Link
                              to={`/invoices/preview/${inv._id}`}
                              title="Preview Invoice"
                              className="px-2.5 py-1.5 text-xs font-medium rounded-md bg-slate-100 hover:bg-slate-200 text-slate-700 transition-colors"
                            >
                              <i className="fa-solid fa-eye"></i>
                            </Link>
                            <button
                              type="button"
                              title="Print / Download PDF"
                              onClick={() => generatePDF(inv)}
                              className="px-2.5 py-1.5 text-xs font-medium rounded-md bg-cyan-50 hover:bg-cyan-100 text-cyan-700 transition-colors cursor-pointer"
                            >
                              <i className="fa-solid fa-download"></i>
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </div>
  );
}
