import React, { useEffect, useState } from "react";
import { useDispatch } from "react-redux";
import Input from "../components/Input";
import Button from "../components/Button";
import PopUpLayout from "../components/PopUpLayout";
import { api } from "../services/api";
import { setInvoices } from "../features/all invoices/allInvoicesSlice";
import { setInvoiceCounter } from "../features/invoice/invoiceCounter";
import { useToast } from "../context/ToastContext";

const CURRENCY_OPTIONS = [
  { label: "USD ($)", value: "$" },
  { label: "EUR (€)", value: "€" },
  { label: "GBP (£)", value: "£" },
  { label: "EGP (EGP )", value: "EGP " },
  { label: "SAR (SAR )", value: "SAR " },
  { label: "AED (AED )", value: "AED " }
];

export default function Settings() {
  const dispatch = useDispatch();
  const { showToast } = useToast();

  const [form, setForm] = useState({
    companyName: "",
    tagline: "",
    email: "",
    phone: "",
    website: "",
    taxNumber: "",
    street: "",
    city: "",
    country: "",
    currency: "$",
    defaultDueDays: 14,
    taxRate: 0,
    invoicePrefix: "INV-2025",
    notes: ""
  });

  const [saving, setSaving] = useState(false);
  const [confirmClearOpen, setConfirmClearOpen] = useState(false);

  useEffect(() => {
    const loadSettings = async () => {
      const data = await api.getSettings();
      if (data) setForm(data);
    };
    loadSettings();
  }, []);

  const handleChange = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const saved = await api.updateSettings({
        ...form,
        defaultDueDays: Math.max(1, Number(form.defaultDueDays) || 14),
        taxRate: Math.min(100, Math.max(0, Number(form.taxRate) || 0))
      });
      setForm(saved);
      showToast("Company & invoice settings saved!", "success");
    } catch (error) {
      console.error("Failed to save settings:", error);
      showToast("Could not save settings.", "error");
    } finally {
      setSaving(false);
    }
  };

  const handleExportJSON = async () => {
    const bundle = await api.exportAllData();
    const blob = new Blob([JSON.stringify(bundle, null, 2)], {
      type: "application/json"
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `viteruca-invoice-backup-${new Date().toISOString().split("T")[0]}.json`;
    link.click();
    URL.revokeObjectURL(url);
    showToast("Backup JSON exported successfully!", "info");
  };

  const handleResetDemo = async () => {
    const reset = await api.resetDemoData();
    setForm(reset.settings);
    dispatch(setInvoices(reset.invoices));
    dispatch(setInvoiceCounter(9));
    showToast("Demo data restored to defaults!", "success");
  };

  const handleClearAll = async () => {
    await api.clearAll();
    const freshSettings = await api.getSettings();
    setForm(freshSettings);
    dispatch(setInvoices([]));
    dispatch(setInvoiceCounter(1));
    setConfirmClearOpen(false);
    showToast("All invoices and clients have been cleared.", "info");
  };

  return (
    <div className="page">
      <PopUpLayout open={confirmClearOpen}>
        <div className="py-4 flex flex-col items-center text-center gap-4">
          <div className="w-12 h-12 rounded-full bg-rose-50 text-rose-600 flex items-center justify-center text-xl">
            <i className="fa-solid fa-triangle-exclamation"></i>
          </div>
          <div className="space-y-1">
            <h3 className="text-lg font-bold text-slate-800">Clear All Workspace Data?</h3>
            <p className="text-sm text-slate-500">
              This will delete all invoices and clients in local storage. You can restore sample
              data anytime with &ldquo;Reset Demo Data&rdquo;.
            </p>
          </div>
          <div className="flex gap-3">
            <Button
              type="button"
              text="Cancel"
              style="btn_secondry"
              fun={() => setConfirmClearOpen(false)}
            />
            <Button
              type="button"
              text="Clear All"
              style="btn_danger"
              fun={handleClearAll}
            />
          </div>
        </div>
      </PopUpLayout>

      <div className="page_container space-y-6">
        {/* Header */}
        <div className="border-b border-slate-100 pb-4">
          <h1 className="text-2xl font-bold text-slate-800">Settings & Branding</h1>
          <p className="text-sm text-slate-500">
            Configure your company identity, invoice defaults, PDF branding, and demo data
          </p>
        </div>

        <form onSubmit={handleSave} className="space-y-6">
          {/* Live PDF Header Preview */}
          <div className="rounded-xl border border-cyan-200 bg-gradient-to-r from-cyan-50/60 to-slate-50 p-5">
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-bold uppercase tracking-wider text-cyan-700">
                <i className="fa-solid fa-eye mr-1.5"></i>Live PDF Invoice Header Preview
              </span>
              <span className="text-xs text-slate-500">
                Next Prefix: <strong>{form.invoicePrefix || "INV-2025"}-XXX</strong>
              </span>
            </div>
            <div className="bg-white rounded-lg border border-slate-200 p-4 flex flex-col sm:flex-row justify-between gap-3">
              <div>
                <h3 className="text-lg font-extrabold text-cyan-700">
                  {form.companyName || "Your Company Name"}
                </h3>
                <p className="text-xs text-slate-500">{form.tagline}</p>
                <p className="text-xs text-slate-500 mt-1">
                  {[form.street, form.city, form.country].filter(Boolean).join(", ")}
                </p>
                <p className="text-xs text-slate-500">
                  {form.email} {form.phone ? `| ${form.phone}` : ""}
                </p>
              </div>
              <div className="sm:text-right text-xs text-slate-600 space-y-0.5">
                <div className="text-lg font-black text-slate-800">INVOICE</div>
                <div>
                  Currency: <strong>{form.currency}</strong>
                </div>
                <div>
                  Default Tax: <strong>{form.taxRate || 0}%</strong>
                </div>
                <div>
                  Terms: <strong>Net {form.defaultDueDays || 14} Days</strong>
                </div>
              </div>
            </div>
          </div>

          {/* Company Information */}
          <section className="space-y-4">
            <h2 className="text-base font-bold text-slate-800 flex items-center gap-2">
              <i className="fa-solid fa-building text-cyan-600"></i> Company Profile
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Company Name
                </label>
                <Input
                  value={form.companyName}
                  fun={(e) => handleChange("companyName", e.target.value)}
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Business Tagline
                </label>
                <Input
                  value={form.tagline}
                  fun={(e) => handleChange("tagline", e.target.value)}
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Billing Email
                </label>
                <Input
                  type="email"
                  value={form.email}
                  fun={(e) => handleChange("email", e.target.value)}
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Phone Number
                </label>
                <Input
                  value={form.phone}
                  fun={(e) => handleChange("phone", e.target.value)}
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Website</label>
                <Input
                  value={form.website}
                  fun={(e) => handleChange("website", e.target.value)}
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Tax / VAT Registration Number
                </label>
                <Input
                  value={form.taxNumber}
                  fun={(e) => handleChange("taxNumber", e.target.value)}
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Street Address
                </label>
                <Input
                  value={form.street}
                  fun={(e) => handleChange("street", e.target.value)}
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">City</label>
                <Input value={form.city} fun={(e) => handleChange("city", e.target.value)} />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Country</label>
                <Input
                  value={form.country}
                  fun={(e) => handleChange("country", e.target.value)}
                />
              </div>
            </div>
          </section>

          {/* Invoice Defaults */}
          <section className="space-y-4 border-t border-slate-100 pt-5">
            <h2 className="text-base font-bold text-slate-800 flex items-center gap-2">
              <i className="fa-solid fa-sliders text-cyan-600"></i> Invoice Defaults
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Currency</label>
                <select
                  value={form.currency}
                  onChange={(e) => handleChange("currency", e.target.value)}
                >
                  {CURRENCY_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Invoice Prefix
                </label>
                <Input
                  value={form.invoicePrefix}
                  placeholder="INV-2025"
                  fun={(e) => handleChange("invoicePrefix", e.target.value)}
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Default Due Days
                </label>
                <Input
                  type="number"
                  min="1"
                  max="365"
                  value={form.defaultDueDays}
                  fun={(e) => handleChange("defaultDueDays", e.target.value)}
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Default Tax / VAT (%)
                </label>
                <Input
                  type="number"
                  min="0"
                  max="100"
                  step="0.5"
                  value={form.taxRate}
                  fun={(e) => handleChange("taxRate", e.target.value)}
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                Default Invoice Footer Notes
              </label>
              <textarea
                rows={3}
                value={form.notes}
                onChange={(e) => handleChange("notes", e.target.value)}
                placeholder="Payment instructions, bank transfer details, or thank-you message..."
              />
            </div>

            <div className="flex justify-end">
              <Button
                type="submit"
                icon={<i className="fa-solid fa-floppy-disk"></i>}
                text={saving ? "Saving..." : "Save Settings"}
                style="btn_primary"
                disabled={saving}
                className="w-full sm:w-auto"
              />
            </div>
          </section>
        </form>

        {/* Data & Demo Controls */}
        <section className="border-t border-slate-200 pt-5 space-y-3">
          <h2 className="text-base font-bold text-slate-800 flex items-center gap-2">
            <i className="fa-solid fa-database text-cyan-600"></i> Workspace Data &amp; Demo
            Controls
          </h2>
          <p className="text-xs text-slate-500">
            Export a JSON backup of all your invoices and clients, restore the default showcase
            dataset, or start fresh with an empty workspace.
          </p>
          <div className="grid grid-cols-1 sm:flex sm:flex-wrap gap-2.5 sm:gap-3 pt-1">
            <Button
              type="button"
              icon={<i className="fa-solid fa-file-export"></i>}
              text="Export JSON"
              style="btn_secondry"
              fun={handleExportJSON}
              className="w-full sm:w-auto"
            />
            <button
              type="button"
              onClick={handleResetDemo}
              className="w-full sm:w-auto px-4 h-[2.65rem] sm:h-[2.75rem] rounded-lg border border-cyan-600 text-cyan-700 hover:bg-cyan-50 font-semibold text-sm inline-flex items-center justify-center gap-2 cursor-pointer transition-colors"
            >
              <i className="fa-solid fa-rotate-left"></i> Reset Demo Data
            </button>
            <Button
              type="button"
              icon={<i className="fa-solid fa-trash-can"></i>}
              text="Clear All Data"
              style="btn_danger"
              fun={() => setConfirmClearOpen(true)}
              className="w-full sm:w-auto"
            />
          </div>
        </section>
      </div>
    </div>
  );
}
