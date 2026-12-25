import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import Input from "../components/Input";
import Button from "../components/Button";
import InvoicesTable from "../components/InvoicesTable";
import { setInvoices } from "../features/all invoices/allInvoicesSlice";
import { api } from "../services/api";

export default function Invoices() {
  const dispatch = useDispatch();
  const { invoices } = useSelector((state) => state.allInvoices);
  const [currency, setCurrency] = useState("$");

  // Search & filter states
  const [specificCard, setSpecificCard] = useState("all");
  const [clientName, setClientName] = useState("");
  const [clientPhone, setClientPhone] = useState("");
  const [clientCountry, setClientCountry] = useState("");
  const [invoiceDate, setInvoiceDate] = useState("");
  const [showAdvancedFilters, setShowAdvancedFilters] = useState(false);

  useEffect(() => {
    const fetchInvoices = async () => {
      try {
        const [data, settings] = await Promise.all([api.getInvoices(), api.getSettings()]);
        dispatch(setInvoices(data || []));
        setCurrency(settings?.currency || "$");
      } catch (error) {
        console.error("Failed to fetch invoices:", error);
      }
    };
    fetchInvoices();
  }, [dispatch]);

  const getStatus = (inv) => inv.status || (inv.draft ? "draft" : "pending");

  const cards = [
    {
      icon: "fa-solid fa-folder-open",
      title: "All Invoices",
      state: "all",
      accent: "text-cyan-600 bg-cyan-50",
      borderActive: "border-cyan-500 ring-2 ring-cyan-100",
      items: invoices
    },
    {
      icon: "fa-solid fa-circle-check",
      title: "Paid",
      state: "paid",
      accent: "text-emerald-600 bg-emerald-50",
      borderActive: "border-emerald-500 ring-2 ring-emerald-100",
      items: invoices.filter((inv) => getStatus(inv) === "paid")
    },
    {
      icon: "fa-solid fa-clock",
      title: "Pending",
      state: "pending",
      accent: "text-amber-600 bg-amber-50",
      borderActive: "border-amber-500 ring-2 ring-amber-100",
      items: invoices.filter((inv) => getStatus(inv) === "pending")
    },
    {
      icon: "fa-solid fa-triangle-exclamation",
      title: "Overdue",
      state: "overdue",
      accent: "text-rose-600 bg-rose-50",
      borderActive: "border-rose-500 ring-2 ring-rose-100",
      items: invoices.filter((inv) => getStatus(inv) === "overdue")
    },
    {
      icon: "fa-solid fa-pen-to-square",
      title: "Draft",
      state: "draft",
      accent: "text-slate-600 bg-slate-100",
      borderActive: "border-slate-500 ring-2 ring-slate-200",
      items: invoices.filter((inv) => getStatus(inv) === "draft" || inv.draft === true)
    }
  ];

  const advancedCount = [clientCountry, clientPhone, invoiceDate].filter(Boolean).length;
  const hasActiveFilters = Boolean(
    clientName || clientPhone || clientCountry || invoiceDate || specificCard !== "all"
  );

  const clearFilters = () => {
    setClientName("");
    setClientPhone("");
    setClientCountry("");
    setInvoiceDate("");
    setSpecificCard("all");
  };

  return (
    <div className="page">
      <div className="page_container space-y-4 sm:space-y-5">
        {/* Page Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-4">
          <div>
            <h1 className="text-xl sm:text-2xl font-bold text-slate-800">Invoices</h1>
            <p className="text-xs sm:text-sm text-slate-500">
              Search, filter, update status, and export PDF invoices
            </p>
          </div>
          <Link to="/createInvoice" className="w-full sm:w-auto">
            <Button
              type="button"
              icon={<i className="fa-solid fa-plus"></i>}
              text="Create Invoice"
              style="btn_primary"
              className="w-full sm:w-auto"
            />
          </Link>
        </div>

        {/* Status Summary Cards */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2.5 sm:gap-3">
          {cards.map((card, idx) => {
            const totalAmount = card.items.reduce(
              (sum, inv) => sum + Number(inv.total_price || 0),
              0
            );
            const isSelected = specificCard === card.state;
            return (
              <button
                type="button"
                key={card.state}
                onClick={() => setSpecificCard(card.state)}
                className={`text-left rounded-xl border p-3 sm:p-3.5 transition-all cursor-pointer bg-white hover:shadow-sm ${
                  idx === 0 ? "col-span-2 sm:col-span-1" : ""
                } ${isSelected ? card.borderActive : "border-slate-200"}`}
              >
                <div className="flex items-center justify-between gap-2 mb-1.5">
                  <span className="text-xs font-semibold text-slate-600 truncate">
                    {card.title}
                  </span>
                  <span
                    className={`w-7 h-7 rounded-lg flex items-center justify-center text-xs shrink-0 ${card.accent}`}
                  >
                    <i className={card.icon}></i>
                  </span>
                </div>
                <div className="flex items-baseline justify-between gap-2 sm:block">
                  <div className="text-lg sm:text-xl font-extrabold text-slate-800">
                    {card.items.length}
                  </div>
                  <div className="text-xs text-slate-500 font-medium truncate">
                    {currency}
                    {totalAmount.toLocaleString(undefined, {
                      minimumFractionDigits: 2,
                      maximumFractionDigits: 2
                    })}
                  </div>
                </div>
              </button>
            );
          })}
        </div>

        {/* Search & Filter Controls */}
        <div className="bg-slate-50 border border-slate-200 rounded-xl p-3 sm:p-3.5 space-y-3">
          <div className="flex items-center gap-2 sm:hidden">
            <div className="flex-1">
              <Input
                placeholder="Search client or invoice #..."
                value={clientName}
                fun={(e) => setClientName(e.target.value)}
              />
            </div>
            <button
              type="button"
              onClick={() => setShowAdvancedFilters((prev) => !prev)}
              className={`h-[2.65rem] px-3 rounded-lg border text-xs font-semibold flex items-center gap-1.5 shrink-0 cursor-pointer ${
                showAdvancedFilters || advancedCount > 0
                  ? "bg-cyan-600 text-white border-cyan-600"
                  : "bg-white text-slate-700 border-slate-300"
              }`}
            >
              <i className="fa-solid fa-sliders"></i>
              <span>Filters{advancedCount > 0 ? ` (${advancedCount})` : ""}</span>
            </button>
          </div>

          <div
            className={`${
              showAdvancedFilters ? "grid" : "hidden"
            } sm:grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-3`}
          >
            <div className="hidden sm:block">
              <Input
                placeholder="Search client or invoice #..."
                value={clientName}
                fun={(e) => setClientName(e.target.value)}
              />
            </div>
            <Input
              placeholder="Filter by country..."
              value={clientCountry}
              fun={(e) => setClientCountry(e.target.value)}
            />
            <Input
              placeholder="Filter by phone..."
              value={clientPhone}
              fun={(e) => setClientPhone(e.target.value)}
            />
            <Input
              type="date"
              value={invoiceDate}
              fun={(e) => setInvoiceDate(e.target.value)}
            />
          </div>

          {hasActiveFilters && (
            <div className="flex justify-end">
              <button
                type="button"
                onClick={clearFilters}
                className="text-xs font-semibold text-cyan-700 hover:text-cyan-800 flex items-center gap-1.5 cursor-pointer"
              >
                <i className="fa-solid fa-rotate-left"></i> Clear All Filters
              </button>
            </div>
          )}
        </div>

        {/* Invoices List / Table */}
        <InvoicesTable
          stateInvoiceUi={specificCard}
          clientName={clientName}
          clientPhone={clientPhone}
          clientCountry={clientCountry}
          invoiceDate={invoiceDate}
          currency={currency}
        />
      </div>
    </div>
  );
}
