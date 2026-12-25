import React, { useEffect, useRef, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link } from "react-router-dom";
import PopUpLayout from "./PopUpLayout";
import DeletePopUp from "./DeletePopUp";
import { generatePDF } from "../utilities/generatePDF";
import { api } from "../services/api";
import {
  addInvoiceToStore,
  updateInvoiceInStore
} from "../features/all invoices/allInvoicesSlice";
import { useToast } from "../context/ToastContext";

const statusStyles = {
  paid: "bg-emerald-50 text-emerald-700 border-emerald-200",
  pending: "bg-amber-50 text-amber-700 border-amber-200",
  overdue: "bg-rose-50 text-rose-700 border-rose-200",
  draft: "bg-slate-100 text-slate-600 border-slate-200"
};

export default function InvoicesTable({
  stateInvoiceUi,
  clientName,
  clientPhone,
  clientCountry,
  invoiceDate,
  currency = "$"
}) {
  const dispatch = useDispatch();
  const { showToast } = useToast();
  const [openPopUp, setOpenPopUp] = useState(false);
  const [selectedId, setSelectedId] = useState(null);
  const [openOptionsId, setOpenOptionsId] = useState(null);
  const menuRef = useRef(null);

  const { invoices } = useSelector((state) => state.allInvoices);

  // Close actions menu on outside click
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        setOpenOptionsId(null);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const getStatus = (inv) => inv.status || (inv.draft ? "draft" : "pending");

  // 1) Filter by status card
  const filteredByStatus = invoices.filter((inv) => {
    const status = getStatus(inv);
    if (stateInvoiceUi === "all") return true;
    if (stateInvoiceUi === "saved") return !inv.draft;
    if (stateInvoiceUi === "draft") return status === "draft" || inv.draft === true;
    return status === stateInvoiceUi;
  });

  // 2) Case-insensitive search filter (name/invoice # + phone + country + date)
  const nameQuery = (clientName || "").trim().toLowerCase();
  const phoneQuery = (clientPhone || "").trim().toLowerCase();
  const countryQuery = (clientCountry || "").trim().toLowerCase();

  const filteredInvoices = filteredByStatus.filter((inv) => {
    const invName = (inv.clientName || "").toLowerCase();
    const invNumber = (inv.invoiceNumber || "").toLowerCase();
    const invPhone = (inv.clientPhone || "").toLowerCase();
    const invCountry = (inv.clientAddress?.country || "").toLowerCase();
    const invDateStr = inv.date ? inv.date.split("T")[0] : "";

    const matchName = !nameQuery || invName.includes(nameQuery) || invNumber.includes(nameQuery);
    const matchPhone = !phoneQuery || invPhone.includes(phoneQuery);
    const matchCountry = !countryQuery || invCountry.includes(countryQuery);
    const matchDate = !invoiceDate || invDateStr === invoiceDate;
    return matchName && matchPhone && matchCountry && matchDate;
  });

  const handleTogglePaid = async (invoice) => {
    const currentStatus = getStatus(invoice);
    const nextStatus = currentStatus === "paid" ? "pending" : "paid";
    const updated = await api.updateInvoice(invoice._id, {
      status: nextStatus,
      draft: false
    });
    if (updated) {
      dispatch(updateInvoiceInStore(updated));
      showToast(`${invoice.invoiceNumber} marked as ${nextStatus}.`, "success");
    }
    setOpenOptionsId(null);
  };

  const handleDuplicate = async (invoice) => {
    const copy = await api.duplicateInvoice(invoice._id);
    if (copy) {
      dispatch(addInvoiceToStore(copy));
      showToast(`Created duplicate draft ${copy.invoiceNumber}.`, "info");
    }
    setOpenOptionsId(null);
  };

  const formatAmount = (amount) =>
    `${currency}${Number(amount || 0).toLocaleString(undefined, {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    })}`;

  return (
    <>
      <PopUpLayout open={openPopUp}>
        <DeletePopUp changeOpen={setOpenPopUp} id={selectedId} />
      </PopUpLayout>

      {/* Mobile Card View (< 768px) */}
      <div className="md:hidden space-y-3">
        {filteredInvoices.length === 0 ? (
          <div className="rounded-xl border border-slate-200 p-8 text-center text-slate-500 space-y-2">
            <i className="fa-regular fa-folder-open text-3xl text-slate-300"></i>
            <p className="text-sm font-medium">No invoices match your search criteria.</p>
            <Link to="/createInvoice" className="text-xs font-semibold text-cyan-600 underline">
              + Create a new invoice
            </Link>
          </div>
        ) : (
          filteredInvoices.map((invoice) => {
            const status = getStatus(invoice);
            return (
              <article
                key={invoice._id}
                className="rounded-xl border border-slate-200 bg-white p-3.5 shadow-xs space-y-3"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <Link
                      to={`/invoices/invoiceDetails/${invoice._id}`}
                      className="font-bold text-sm text-slate-800 hover:text-cyan-600 block truncate"
                    >
                      {invoice.invoiceNumber}
                    </Link>
                    <p className="text-sm font-semibold text-slate-700 truncate">
                      {invoice.clientName}
                    </p>
                  </div>
                  <div className="text-right shrink-0">
                    <span
                      className={`inline-block text-[11px] font-semibold px-2.5 py-0.5 rounded-full border capitalize ${
                        statusStyles[status] || statusStyles.pending
                      }`}
                    >
                      {status}
                    </span>
                    <p className="text-base font-extrabold text-slate-800 mt-1">
                      {formatAmount(invoice.total_price)}
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-x-3 gap-y-1 text-xs text-slate-500 bg-slate-50 rounded-lg p-2.5">
                  <div className="truncate">
                    <i className="fa-solid fa-location-dot text-cyan-600 mr-1.5"></i>
                    {invoice.clientAddress?.country || "—"}
                  </div>
                  <div className="truncate">
                    <i className="fa-regular fa-calendar text-cyan-600 mr-1.5"></i>
                    {invoice.date ? invoice.date.split("T")[0] : "—"}
                  </div>
                  {invoice.clientPhone && (
                    <div className="col-span-2 truncate">
                      <i className="fa-solid fa-phone text-cyan-600 mr-1.5"></i>
                      {invoice.clientPhone}
                    </div>
                  )}
                </div>

                {/* Touch-friendly mobile actions */}
                <div className="grid grid-cols-3 gap-1.5 pt-1">
                  <Link
                    to={`/invoices/invoiceDetails/${invoice._id}`}
                    className="py-2 rounded-lg bg-slate-100 hover:bg-cyan-50 text-slate-700 text-xs font-semibold text-center"
                  >
                    <i className="fa-solid fa-pen-to-square mr-1"></i>Edit
                  </Link>
                  <Link
                    to={`/invoices/preview/${invoice._id}`}
                    className="py-2 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold text-center"
                  >
                    <i className="fa-solid fa-eye mr-1"></i>Preview
                  </Link>
                  <button
                    type="button"
                    onClick={() => generatePDF(invoice)}
                    className="py-2 rounded-lg bg-cyan-50 hover:bg-cyan-100 text-cyan-700 text-xs font-semibold cursor-pointer"
                  >
                    <i className="fa-solid fa-download mr-1"></i>PDF
                  </button>
                  <button
                    type="button"
                    onClick={() => handleTogglePaid(invoice)}
                    className="py-2 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-700 text-xs font-semibold cursor-pointer"
                  >
                    <i className="fa-solid fa-circle-check mr-1"></i>
                    {status === "paid" ? "Pending" : "Paid"}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDuplicate(invoice)}
                    className="py-2 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold cursor-pointer"
                  >
                    <i className="fa-regular fa-copy mr-1"></i>Copy
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedId(invoice._id);
                      setOpenPopUp(true);
                    }}
                    className="py-2 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-600 text-xs font-semibold cursor-pointer"
                  >
                    <i className="fa-solid fa-trash mr-1"></i>Delete
                  </button>
                </div>
              </article>
            );
          })
        )}
      </div>

      {/* Tablet & Desktop Table (>= 768px) */}
      <div className="hidden md:block rounded-lg border border-slate-200 min-h-[260px]">
        <table className="invoices_table">
          <thead>
            <tr>
              <th>Invoice #</th>
              <th>Client</th>
              <th className="hidden lg:table-cell">Country</th>
              <th className="hidden xl:table-cell">Phone</th>
              <th>Issue Date</th>
              <th>Status</th>
              <th className="text-right">Amount</th>
              <th className="text-center">Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredInvoices.length === 0 ? (
              <tr>
                <td colSpan={8} className="text-center py-12 text-slate-500">
                  <div className="flex flex-col items-center gap-2">
                    <i className="fa-regular fa-folder-open text-3xl text-slate-300"></i>
                    <p className="font-medium">No invoices match your search criteria.</p>
                    <Link
                      to="/createInvoice"
                      className="text-xs font-semibold text-cyan-600 hover:underline"
                    >
                      + Create a new invoice
                    </Link>
                  </div>
                </td>
              </tr>
            ) : (
              filteredInvoices.map((invoice, rowIndex) => {
                const status = getStatus(invoice);
                const isMenuOpen = openOptionsId === invoice._id;
                const openUpward =
                  filteredInvoices.length > 3 && rowIndex >= filteredInvoices.length - 2;
                return (
                  <tr key={invoice._id}>
                    <td className="font-semibold text-slate-800 whitespace-nowrap">
                      <Link
                        to={`/invoices/invoiceDetails/${invoice._id}`}
                        className="hover:text-cyan-600 transition-colors"
                      >
                        {invoice.invoiceNumber}
                      </Link>
                    </td>
                    <td>
                      <div className="font-medium text-slate-800">{invoice.clientName}</div>
                      <div className="text-xs text-slate-500 lg:hidden">
                        {invoice.clientAddress?.country || "—"}
                      </div>
                    </td>
                    <td className="hidden lg:table-cell">
                      {invoice.clientAddress?.country || "—"}
                    </td>
                    <td className="hidden xl:table-cell whitespace-nowrap">
                      {invoice.clientPhone || "—"}
                    </td>
                    <td className="whitespace-nowrap">
                      {invoice.date ? invoice.date.split("T")[0] : "—"}
                    </td>
                    <td>
                      <span
                        className={`inline-block text-xs font-semibold px-2.5 py-0.5 rounded-full border capitalize ${
                          statusStyles[status] || statusStyles.pending
                        }`}
                      >
                        {status}
                      </span>
                    </td>
                    <td className="text-right font-bold text-slate-800 whitespace-nowrap">
                      {formatAmount(invoice.total_price)}
                    </td>
                    <td className="text-center relative">
                      <div
                        className="inline-block relative"
                        ref={isMenuOpen ? menuRef : null}
                      >
                        <button
                          type="button"
                          aria-label={`Actions for ${invoice.invoiceNumber}`}
                          onClick={(e) => {
                            e.stopPropagation();
                            setOpenOptionsId(isMenuOpen ? null : invoice._id);
                          }}
                          className="w-8 h-8 rounded-lg hover:bg-slate-200/70 text-slate-600 flex items-center justify-center cursor-pointer transition-colors"
                        >
                          <i className="fa-solid fa-ellipsis-vertical"></i>
                        </button>

                        {isMenuOpen && (
                          <ul
                            className={`absolute right-0 ${
                              openUpward ? "bottom-9" : "top-9"
                            } w-48 bg-white rounded-lg shadow-xl border border-slate-200 py-1.5 z-30 text-left text-sm`}
                          >
                            <li>
                              <Link
                                to={`/invoices/invoiceDetails/${invoice._id}`}
                                onClick={() => setOpenOptionsId(null)}
                                className="flex items-center gap-2.5 px-3.5 py-2 text-slate-700 hover:bg-cyan-50 hover:text-cyan-700"
                              >
                                <i className="fa-solid fa-pen-to-square w-4"></i>
                                View / Edit
                              </Link>
                            </li>
                            <li>
                              <Link
                                to={`/invoices/preview/${invoice._id}`}
                                onClick={() => setOpenOptionsId(null)}
                                className="flex items-center gap-2.5 px-3.5 py-2 text-slate-700 hover:bg-cyan-50 hover:text-cyan-700"
                              >
                                <i className="fa-solid fa-eye w-4"></i>
                                Preview Invoice
                              </Link>
                            </li>
                            <li>
                              <button
                                type="button"
                                onClick={() => {
                                  generatePDF(invoice);
                                  setOpenOptionsId(null);
                                }}
                                className="w-full flex items-center gap-2.5 px-3.5 py-2 text-slate-700 hover:bg-cyan-50 hover:text-cyan-700 cursor-pointer"
                              >
                                <i className="fa-solid fa-download w-4"></i>
                                Download PDF
                              </button>
                            </li>
                            <li>
                              <button
                                type="button"
                                onClick={() => handleTogglePaid(invoice)}
                                className="w-full flex items-center gap-2.5 px-3.5 py-2 text-slate-700 hover:bg-emerald-50 hover:text-emerald-700 cursor-pointer"
                              >
                                <i className="fa-solid fa-circle-check w-4"></i>
                                {status === "paid" ? "Mark as Pending" : "Mark as Paid"}
                              </button>
                            </li>
                            <li>
                              <button
                                type="button"
                                onClick={() => handleDuplicate(invoice)}
                                className="w-full flex items-center gap-2.5 px-3.5 py-2 text-slate-700 hover:bg-slate-100 cursor-pointer"
                              >
                                <i className="fa-regular fa-copy w-4"></i>
                                Duplicate as Draft
                              </button>
                            </li>
                            <li className="border-t border-slate-100 mt-1 pt-1">
                              <button
                                type="button"
                                onClick={() => {
                                  setSelectedId(invoice._id);
                                  setOpenPopUp(true);
                                  setOpenOptionsId(null);
                                }}
                                className="w-full flex items-center gap-2.5 px-3.5 py-2 text-rose-600 hover:bg-rose-50 cursor-pointer"
                              >
                                <i className="fa-solid fa-trash w-4"></i>
                                Delete Invoice
                              </button>
                            </li>
                          </ul>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </>
  );
}
