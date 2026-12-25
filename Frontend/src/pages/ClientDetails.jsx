import React, { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import Button from "../components/Button";
import Input from "../components/Input";
import PopUpLayout from "../components/PopUpLayout";
import { api } from "../services/api";
import { generatePDF } from "../utilities/generatePDF";
import { useToast } from "../context/ToastContext";

const statusStyles = {
  paid: "bg-emerald-50 text-emerald-700 border-emerald-200",
  pending: "bg-amber-50 text-amber-700 border-amber-200",
  overdue: "bg-rose-50 text-rose-700 border-rose-200",
  draft: "bg-slate-100 text-slate-600 border-slate-200"
};

export default function ClientDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { showToast } = useToast();

  const [client, setClient] = useState(null);
  const [clientInvoices, setClientInvoices] = useState([]);
  const [currency, setCurrency] = useState("$");
  const [loading, setLoading] = useState(true);

  const [editOpen, setEditOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [formData, setFormData] = useState({});

  const loadClientDetails = async () => {
    setLoading(true);
    try {
      const [foundClient, allInvoices, settings] = await Promise.all([
        api.getClientById(id),
        api.getInvoices(),
        api.getSettings()
      ]);
      setClient(foundClient);
      setCurrency(settings?.currency || "$");
      if (foundClient) {
        const matched = (allInvoices || []).filter(
          (inv) =>
            String(inv.clientId) === String(foundClient._id) ||
            (inv.clientName || "").trim().toLowerCase() ===
              (foundClient.name || "").trim().toLowerCase()
        );
        setClientInvoices(matched);
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let active = true;
    const init = async () => {
      setLoading(true);
      try {
        const [foundClient, allInvoices, settings] = await Promise.all([
          api.getClientById(id),
          api.getInvoices(),
          api.getSettings()
        ]);
        if (!active) return;
        setClient(foundClient);
        setCurrency(settings?.currency || "$");
        if (foundClient) {
          const matched = (allInvoices || []).filter(
            (inv) =>
              String(inv.clientId) === String(foundClient._id) ||
              (inv.clientName || "").trim().toLowerCase() ===
                (foundClient.name || "").trim().toLowerCase()
          );
          setClientInvoices(matched);
        }
      } finally {
        if (active) setLoading(false);
      }
    };
    init();
    return () => {
      active = false;
    };
  }, [id]);

  const openEdit = () => {
    setFormData({
      name: client.name || "",
      contactPerson: client.contactPerson || "",
      email: client.email || "",
      phone: client.phone || "",
      country: client.country || "",
      city: client.city || "",
      street: client.street || "",
      status: client.status || "active"
    });
    setEditOpen(true);
  };

  const handleSaveEdit = async (e) => {
    e.preventDefault();
    if (!formData.name?.trim() || !formData.country?.trim() || !formData.city?.trim()) {
      showToast("Client name, country, and city are required.", "warning");
      return;
    }
    await api.updateClient(client._id, formData);
    showToast("Client profile updated.", "success");
    setEditOpen(false);
    await loadClientDetails();
  };

  const handleDelete = async () => {
    await api.deleteClient(client._id);
    showToast(`Client "${client.name}" deleted.`, "info");
    navigate("/clients");
  };

  if (loading) {
    return (
      <div className="page">
        <div className="page_container flex items-center justify-center py-20 text-slate-500 gap-3">
          <i className="fa-solid fa-spinner fa-spin text-cyan-600 text-xl"></i>
          <span>Loading client profile...</span>
        </div>
      </div>
    );
  }

  if (!client) {
    return (
      <div className="page">
        <div className="page_container flex flex-col items-center justify-center py-20 text-center space-y-4">
          <div className="w-16 h-16 rounded-full bg-slate-100 text-slate-400 flex items-center justify-center text-2xl">
            <i className="fa-solid fa-user-slash"></i>
          </div>
          <h2 className="text-xl font-bold text-slate-800">Client Not Found</h2>
          <Link to="/clients">
            <Button type="button" text="Back to Clients" style="btn_primary" />
          </Link>
        </div>
      </div>
    );
  }

  const paidTotal = clientInvoices
    .filter((i) => i.status === "paid")
    .reduce((sum, i) => sum + Number(i.total_price || 0), 0);
  const outstandingTotal = clientInvoices
    .filter((i) => i.status === "pending" || i.status === "overdue")
    .reduce((sum, i) => sum + Number(i.total_price || 0), 0);

  const initials = (client.name || "C")
    .split(" ")
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase())
    .join("");

  return (
    <div className="page">
      {/* Edit Modal */}
      <PopUpLayout open={editOpen}>
        <form onSubmit={handleSaveEdit} className="space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <h2 className="text-lg font-bold text-slate-800">Edit Client Profile</h2>
            <button
              type="button"
              onClick={() => setEditOpen(false)}
              className="text-slate-400 hover:text-slate-700 text-xl cursor-pointer"
            >
              &times;
            </button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                Client Name *
              </label>
              <Input
                value={formData.name}
                required
                fun={(e) => setFormData({ ...formData, name: e.target.value })}
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                Contact Person
              </label>
              <Input
                value={formData.contactPerson}
                fun={(e) => setFormData({ ...formData, contactPerson: e.target.value })}
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Email</label>
              <Input
                type="email"
                value={formData.email}
                fun={(e) => setFormData({ ...formData, email: e.target.value })}
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Phone</label>
              <Input
                value={formData.phone}
                fun={(e) => setFormData({ ...formData, phone: e.target.value })}
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Country *</label>
              <Input
                value={formData.country}
                required
                fun={(e) => setFormData({ ...formData, country: e.target.value })}
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">City *</label>
              <Input
                value={formData.city}
                required
                fun={(e) => setFormData({ ...formData, city: e.target.value })}
              />
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-slate-600 mb-1">Street</label>
              <Input
                value={formData.street}
                fun={(e) => setFormData({ ...formData, street: e.target.value })}
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Status</label>
              <select
                value={formData.status}
                onChange={(e) => setFormData({ ...formData, status: e.target.value })}
              >
                <option value="active">Active</option>
                <option value="inactive">Inactive</option>
              </select>
            </div>
          </div>
          <div className="flex justify-end gap-3 pt-2 border-t border-slate-100">
            <Button
              type="button"
              text="Cancel"
              style="btn_secondry"
              fun={() => setEditOpen(false)}
            />
            <Button type="submit" text="Save Changes" style="btn_primary" />
          </div>
        </form>
      </PopUpLayout>

      {/* Delete Modal */}
      <PopUpLayout open={deleteOpen}>
        <div className="py-4 flex flex-col items-center text-center gap-4">
          <div className="w-12 h-12 rounded-full bg-rose-50 text-rose-600 flex items-center justify-center text-xl">
            <i className="fa-solid fa-trash-can"></i>
          </div>
          <div className="space-y-1">
            <h3 className="text-lg font-bold text-slate-800">Delete {client.name}?</h3>
            <p className="text-sm text-slate-500">
              This removes the client from your directory. Existing invoices will not be deleted.
            </p>
          </div>
          <div className="flex gap-3">
            <Button
              type="button"
              text="Cancel"
              style="btn_secondry"
              fun={() => setDeleteOpen(false)}
            />
            <Button type="button" text="Delete" style="btn_danger" fun={handleDelete} />
          </div>
        </div>
      </PopUpLayout>

      <div className="page_container space-y-5 sm:space-y-6">
        {/* Top Bar */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-slate-100 pb-4">
          <div className="flex items-center gap-3.5 min-w-0">
            <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-xl bg-gradient-to-br from-cyan-500 to-slate-700 text-white font-extrabold text-lg sm:text-xl flex items-center justify-center shadow-sm shrink-0">
              {initials}
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <h1 className="text-xl sm:text-2xl font-bold text-slate-800 truncate">
                  {client.name}
                </h1>
                <span
                  className={`text-xs font-semibold px-2.5 py-0.5 rounded-full border capitalize ${
                    (client.status || "active") === "active"
                      ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                      : "bg-slate-100 text-slate-600 border-slate-200"
                  }`}
                >
                  {client.status || "active"}
                </span>
              </div>
              <p className="text-xs sm:text-sm text-slate-500 truncate">
                Contact: {client.contactPerson || "—"} &bull;{" "}
                {[client.city, client.country].filter(Boolean).join(", ")}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-2 sm:gap-2.5">
            <Link
              to="/clients"
              className="px-3.5 h-[2.65rem] sm:h-[2.75rem] rounded-lg border border-slate-300 hover:bg-slate-100 text-slate-700 text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-2"
            >
              <i className="fa-solid fa-arrow-left"></i> Clients
            </Link>
            <Button
              type="button"
              icon={<i className="fa-solid fa-plus"></i>}
              text="New Invoice"
              style="btn_primary"
              fun={() => navigate("/createInvoice", { state: { client } })}
              className="w-full sm:w-auto"
            />
            <Button
              type="button"
              icon={<i className="fa-solid fa-pen"></i>}
              text="Edit"
              style="btn_secondry"
              fun={openEdit}
              className="w-full sm:w-auto"
            />
            <Button
              type="button"
              icon={<i className="fa-solid fa-trash"></i>}
              text="Delete"
              style="btn_danger"
              fun={() => setDeleteOpen(true)}
              className="w-full sm:w-auto"
            />
          </div>
        </div>

        {/* Contact Info & KPIs */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
          <div className="sm:col-span-2 lg:col-span-1 rounded-xl border border-slate-200 bg-slate-50 p-4 space-y-2 text-sm">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
              Contact Information
            </h3>
            <p className="text-slate-700 break-words">
              <i className="fa-solid fa-envelope text-cyan-600 w-5"></i> {client.email || "—"}
            </p>
            <p className="text-slate-700">
              <i className="fa-solid fa-phone text-cyan-600 w-5"></i> {client.phone || "—"}
            </p>
            <p className="text-slate-700 break-words">
              <i className="fa-solid fa-location-dot text-cyan-600 w-5"></i>{" "}
              {[client.street, client.city, client.country].filter(Boolean).join(", ") || "—"}
            </p>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-4 flex flex-col justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Total Paid Revenue
            </span>
            <p className="text-2xl sm:text-3xl font-extrabold text-emerald-600 mt-2 break-words">
              {currency}
              {paidTotal.toLocaleString(undefined, {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2
              })}
            </p>
            <span className="text-xs text-slate-500 mt-1">
              From {clientInvoices.length} total invoice{clientInvoices.length === 1 ? "" : "s"}
            </span>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-4 flex flex-col justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Outstanding Balance
            </span>
            <p className="text-2xl sm:text-3xl font-extrabold text-amber-600 mt-2 break-words">
              {currency}
              {outstandingTotal.toLocaleString(undefined, {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2
              })}
            </p>
            <span className="text-xs text-slate-500 mt-1">Pending &amp; overdue invoices</span>
          </div>
        </div>

        {/* Client Invoice History */}
        <div className="space-y-3">
          <h2 className="text-base sm:text-lg font-bold text-slate-800">
            Invoice History ({clientInvoices.length})
          </h2>

          {/* Mobile Invoice History Cards (< 768px) */}
          <div className="md:hidden space-y-3">
            {clientInvoices.length === 0 ? (
              <div className="rounded-xl border border-slate-200 p-8 text-center text-sm text-slate-500">
                No invoices recorded for this client yet.
              </div>
            ) : (
              clientInvoices.map((inv) => {
                const status = inv.status || (inv.draft ? "draft" : "pending");
                return (
                  <div
                    key={inv._id}
                    className="rounded-xl border border-slate-200 bg-white p-3.5 space-y-2.5"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <Link
                          to={`/invoices/invoiceDetails/${inv._id}`}
                          className="font-bold text-sm text-slate-800 hover:text-cyan-600 block"
                        >
                          {inv.invoiceNumber}
                        </Link>
                        <p className="text-xs text-slate-500">
                          Issued: {inv.date ? inv.date.split("T")[0] : "—"} &bull; Due:{" "}
                          {inv.dueDate ? inv.dueDate.split("T")[0] : "—"}
                        </p>
                      </div>
                      <div className="text-right shrink-0">
                        <span
                          className={`inline-block text-[11px] font-semibold px-2 py-0.5 rounded-full border capitalize ${
                            statusStyles[status] || statusStyles.pending
                          }`}
                        >
                          {status}
                        </span>
                        <p className="text-sm font-extrabold text-slate-800 mt-1">
                          {currency}
                          {Number(inv.total_price || 0).toLocaleString(undefined, {
                            minimumFractionDigits: 2,
                            maximumFractionDigits: 2
                          })}
                        </p>
                      </div>
                    </div>
                    <div className="grid grid-cols-3 gap-2 pt-2 border-t border-slate-100">
                      <Link
                        to={`/invoices/invoiceDetails/${inv._id}`}
                        className="py-1.5 rounded-lg bg-slate-100 text-slate-700 text-xs font-semibold text-center"
                      >
                        Edit
                      </Link>
                      <Link
                        to={`/invoices/preview/${inv._id}`}
                        className="py-1.5 rounded-lg bg-slate-100 text-slate-700 text-xs font-semibold text-center"
                      >
                        Preview
                      </Link>
                      <button
                        type="button"
                        onClick={() => generatePDF(inv)}
                        className="py-1.5 rounded-lg bg-cyan-50 text-cyan-700 text-xs font-semibold cursor-pointer"
                      >
                        PDF
                      </button>
                    </div>
                  </div>
                );
              })
            )}
          </div>

          {/* Tablet & Desktop Table (>= 768px) */}
          <div className="hidden md:block scrollable_container rounded-lg border border-slate-200">
            <table className="invoices_table">
              <thead>
                <tr>
                  <th>Invoice #</th>
                  <th>Issue Date</th>
                  <th>Due Date</th>
                  <th>Status</th>
                  <th className="text-right">Amount</th>
                  <th className="text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {clientInvoices.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="text-center py-10 text-slate-500">
                      No invoices recorded for this client yet.
                    </td>
                  </tr>
                ) : (
                  clientInvoices.map((inv) => {
                    const status = inv.status || (inv.draft ? "draft" : "pending");
                    return (
                      <tr key={inv._id}>
                        <td className="font-semibold text-slate-800 whitespace-nowrap">
                          <Link
                            to={`/invoices/invoiceDetails/${inv._id}`}
                            className="hover:text-cyan-600"
                          >
                            {inv.invoiceNumber}
                          </Link>
                        </td>
                        <td className="whitespace-nowrap">
                          {inv.date ? inv.date.split("T")[0] : "—"}
                        </td>
                        <td className="whitespace-nowrap">
                          {inv.dueDate ? inv.dueDate.split("T")[0] : "—"}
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
                          {currency}
                          {Number(inv.total_price || 0).toLocaleString(undefined, {
                            minimumFractionDigits: 2,
                            maximumFractionDigits: 2
                          })}
                        </td>
                        <td className="text-right whitespace-nowrap">
                          <div className="inline-flex gap-1.5">
                            <Link
                              to={`/invoices/invoiceDetails/${inv._id}`}
                              className="px-2.5 py-1 rounded bg-slate-100 hover:bg-cyan-50 hover:text-cyan-700 text-xs font-semibold text-slate-700"
                            >
                              Edit
                            </Link>
                            <Link
                              to={`/invoices/preview/${inv._id}`}
                              className="px-2.5 py-1 rounded bg-slate-100 hover:bg-slate-200 text-xs text-slate-700"
                            >
                              <i className="fa-solid fa-eye"></i>
                            </Link>
                            <button
                              type="button"
                              onClick={() => generatePDF(inv)}
                              className="px-2.5 py-1 rounded bg-cyan-50 hover:bg-cyan-100 text-cyan-700 text-xs cursor-pointer"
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
        </div>
      </div>
    </div>
  );
}
