import React, { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { useSelector } from "react-redux";
import HTMLTemplate from "../components/PDF/HTMLTemplate";
import Button from "../components/Button";
import { api } from "../services/api";

export default function InvoicePreview() {
  const { id } = useParams();
  const navigate = useNavigate();
  const currentReduxInvoice = useSelector((state) => state.invoice);
  const [invoice, setInvoice] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    const load = async () => {
      setLoading(true);
      try {
        if (id) {
          const found = await api.getInvoiceById(id);
          if (active) setInvoice(found);
        } else if (currentReduxInvoice?.clientName) {
          if (active) setInvoice(currentReduxInvoice);
        } else {
          const all = await api.getInvoices();
          if (active) setInvoice(all?.[0] || null);
        }
      } finally {
        if (active) setLoading(false);
      }
    };
    load();
    return () => {
      active = false;
    };
  }, [id, currentReduxInvoice]);

  if (loading) {
    return (
      <div className="page">
        <div className="page_container flex items-center justify-center py-20 text-slate-500 gap-3">
          <i className="fa-solid fa-spinner fa-spin text-cyan-600 text-xl"></i>
          <span>Preparing invoice preview...</span>
        </div>
      </div>
    );
  }

  if (!invoice) {
    return (
      <div className="page">
        <div className="page_container flex flex-col items-center justify-center py-20 text-center space-y-4">
          <h2 className="text-xl font-bold text-slate-800">Invoice Not Found</h2>
          <p className="text-sm text-slate-500">
            Select an invoice from the Invoices list to preview or export as PDF.
          </p>
          <Link to="/invoices">
            <Button type="button" text="Go to Invoices" style="btn_primary" />
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="page">
      <div className="max-w-[860px] mx-auto space-y-4">
        <div className="no-print bg-white border border-slate-200 rounded-xl p-3.5 sm:p-4 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => navigate(-1)}
              className="px-3 py-2 rounded-lg border border-slate-200 hover:bg-slate-100 text-slate-700 text-xs sm:text-sm font-medium flex items-center gap-1.5 cursor-pointer shrink-0"
            >
              <i className="fa-solid fa-arrow-left"></i> Back
            </button>
            <div className="min-w-0">
              <h2 className="font-bold text-slate-800 text-sm truncate">
                Preview: {invoice.invoiceNumber}
              </h2>
              <p className="text-xs text-slate-500">
                Print-ready A4 invoice layout &mdash; save directly as PDF
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:flex items-center gap-2 sm:gap-2.5 w-full sm:w-auto">
            {invoice._id && (
              <Link
                to={`/invoices/invoiceDetails/${invoice._id}`}
                className="px-3.5 h-[2.5rem] rounded-lg border border-slate-300 hover:bg-slate-100 text-slate-700 text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-2"
              >
                <i className="fa-solid fa-pen-to-square"></i> Edit
              </Link>
            )}
            <button
              type="button"
              onClick={() => window.print()}
              className={`px-3.5 h-[2.5rem] rounded-lg bg-cyan-600 hover:bg-cyan-700 text-white text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-2 shadow-sm cursor-pointer ${
                invoice._id ? "" : "col-span-2"
              }`}
            >
              <i className="fa-solid fa-print"></i> Print / PDF
            </button>
          </div>
        </div>

        <HTMLTemplate invoice={invoice} />
      </div>
    </div>
  );
}
