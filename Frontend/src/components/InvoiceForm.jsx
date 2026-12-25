import React from "react";
import ClientInfo from "./ClientInfo";
import EnterProducts from "./EnterProducts";
import { useSelector, useDispatch } from "react-redux";
import {
  draftToggle,
  setStatus,
  updateInvoiceField
} from "../features/invoice/invoiceSlice";
import Input from "./Input";
import { StorageService } from "../services/storage";

export default function InvoiceForm({
  children,
  printState,
  setPrintState,
  title = "Invoice Form",
  previewNumber
}) {
  const dispatch = useDispatch();
  const invoice = useSelector((state) => state.invoice);
  const settings = StorageService.getSettings();
  const currency = settings.currency || "$";

  const formattedDate = invoice.date ? invoice.date.split("T")[0] : "";
  const formattedDueDate = invoice.dueDate ? invoice.dueDate.split("T")[0] : "";
  const displayNumber = invoice.invoiceNumber || previewNumber;

  const subtotal =
    invoice.subtotal !== undefined && invoice.subtotal !== 0
      ? Number(invoice.subtotal)
      : (invoice.products || []).reduce((sum, p) => sum + Number(p.product_total_price || 0), 0);
  const taxRate = Number(invoice.taxRate) || 0;
  const taxAmount = Math.round(subtotal * (taxRate / 100) * 100) / 100;
  const grandTotal =
    invoice.total_price !== undefined
      ? Number(invoice.total_price)
      : Math.round((subtotal + taxAmount) * 100) / 100;

  return (
    <div className="page">
      <div className="page_container flex flex-col justify-between space-y-5">
        <div className="border-b border-slate-100 pb-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl font-bold text-slate-800">{title}</h1>
            <p className="text-xs text-slate-500 mt-0.5">
              {displayNumber ? `Invoice #${displayNumber}` : "New Invoice Document"}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-xs text-slate-500 font-semibold">Status:</span>
            <select
              value={invoice.status || (invoice.draft ? "draft" : "pending")}
              onChange={(e) => dispatch(setStatus(e.target.value))}
              className={`!w-auto text-xs font-semibold px-3 py-1.5 rounded-full border cursor-pointer ${
                invoice.status === "paid"
                  ? "bg-emerald-50 text-emerald-700 border-emerald-300"
                  : invoice.status === "overdue"
                  ? "bg-rose-50 text-rose-700 border-rose-300"
                  : invoice.status === "draft"
                  ? "bg-slate-100 text-slate-700 border-slate-300"
                  : "bg-amber-50 text-amber-700 border-amber-300"
              }`}
            >
              <option value="pending">Pending</option>
              <option value="paid">Paid</option>
              <option value="overdue">Overdue</option>
              <option value="draft">Draft</option>
            </select>
          </div>
        </div>

        <form onSubmit={(e) => e.preventDefault()} className="flex flex-col gap-5">
          <ClientInfo />

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 bg-slate-50 p-4 rounded-xl border border-slate-200">
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                Invoice Date
              </label>
              <Input
                type="date"
                value={formattedDate}
                fun={(e) => {
                  if (!e.target.value) return;
                  dispatch(
                    updateInvoiceField({
                      field: "date",
                      value: new Date(`${e.target.value}T10:00:00.000Z`).toISOString()
                    })
                  );
                }}
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                Due Date
              </label>
              <Input
                type="date"
                value={formattedDueDate}
                fun={(e) => {
                  if (!e.target.value) return;
                  dispatch(
                    updateInvoiceField({
                      field: "dueDate",
                      value: new Date(`${e.target.value}T10:00:00.000Z`).toISOString()
                    })
                  );
                }}
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                Tax / VAT Rate (%)
              </label>
              <Input
                type="number"
                min="0"
                max="100"
                step="0.5"
                placeholder="0"
                value={taxRate}
                fun={(e) => {
                  const val = Math.min(100, Math.max(0, Number(e.target.value) || 0));
                  dispatch(updateInvoiceField({ field: "taxRate", value: val }));
                }}
              />
            </div>
          </div>

          <EnterProducts currency={currency} />

          {/* Optional Invoice Notes */}
          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1.5">
              Invoice Notes / Payment Instructions (Optional)
            </label>
            <textarea
              rows={2}
              placeholder={settings.notes || "Add payment instructions or thank-you notes..."}
              value={invoice.notes || ""}
              onChange={(e) =>
                dispatch(updateInvoiceField({ field: "notes", value: e.target.value }))
              }
            />
          </div>

          <div className="flex flex-col md:flex-row justify-between items-start md:items-center bg-slate-50 p-4 rounded-xl border border-slate-200 gap-4">
            <div className="flex flex-col gap-2.5">
              <label className="flex items-center gap-2.5 cursor-pointer">
                <Input
                  type="checkbox"
                  checked={invoice.draft}
                  fun={() => {
                    if (printState && !invoice.draft) {
                      setPrintState(false);
                    }
                    dispatch(draftToggle());
                  }}
                />
                <span className="text-sm font-medium text-slate-700">Save as Draft</span>
              </label>
              <label className="flex items-center gap-2.5 cursor-pointer">
                <Input
                  type="checkbox"
                  checked={printState}
                  disabled={invoice.draft}
                  fun={() => {
                    if (!invoice.draft) {
                      setPrintState((prev) => !prev);
                    }
                  }}
                />
                <span
                  className={`text-sm font-medium ${
                    invoice.draft ? "text-slate-400" : "text-slate-700"
                  }`}
                >
                  Print / Download PDF upon saving
                </span>
              </label>
            </div>

            <div className="text-left md:text-right w-full md:w-auto space-y-1">
              <div className="text-xs text-slate-500 flex md:justify-end gap-4">
                <span>Subtotal:</span>
                <span className="font-semibold text-slate-700">
                  {currency}
                  {subtotal.toLocaleString(undefined, {
                    minimumFractionDigits: 2,
                    maximumFractionDigits: 2
                  })}
                </span>
              </div>
              {taxRate > 0 && (
                <div className="text-xs text-slate-500 flex md:justify-end gap-4">
                  <span>Tax ({taxRate}%):</span>
                  <span className="font-semibold text-slate-700">
                    {currency}
                    {taxAmount.toLocaleString(undefined, {
                      minimumFractionDigits: 2,
                      maximumFractionDigits: 2
                    })}
                  </span>
                </div>
              )}
              <div className="pt-1 border-t border-slate-200">
                <span className="text-xs text-slate-500 uppercase tracking-wider block">
                  Total Amount
                </span>
                <span className="text-2xl font-black text-cyan-600">
                  {currency}
                  {grandTotal.toLocaleString(undefined, {
                    minimumFractionDigits: 2,
                    maximumFractionDigits: 2
                  })}
                </span>
              </div>
            </div>
          </div>

          <div className="pt-1">{children}</div>
        </form>
      </div>
    </div>
  );
}
