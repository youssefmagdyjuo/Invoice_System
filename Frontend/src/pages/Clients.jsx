import React, { useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import Button from "../components/Button";
import Input from "../components/Input";
import PopUpLayout from "../components/PopUpLayout";
import { api } from "../services/api";
import { useToast } from "../context/ToastContext";

const emptyClientForm = {
  name: "",
  contactPerson: "",
  email: "",
  phone: "",
  country: "",
  city: "",
  street: "",
  status: "active"
};

export default function Clients() {
  const navigate = useNavigate();
  const { showToast } = useToast();

  const [clients, setClients] = useState([]);
  const [invoices, setInvoices] = useState([]);
  const [currency, setCurrency] = useState("$");

  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  // Add/Edit modal state
  const [modalOpen, setModalOpen] = useState(false);
  const [editingClient, setEditingClient] = useState(null);
  const [formData, setFormData] = useState(emptyClientForm);

  // Delete modal state
  const [deleteTarget, setDeleteTarget] = useState(null);

  const loadData = async () => {
    const [clientList, invoiceList, settings] = await Promise.all([
      api.getClients(),
      api.getInvoices(),
      api.getSettings()
    ]);
    setClients(clientList || []);
    setInvoices(invoiceList || []);
    setCurrency(settings?.currency || "$");
  };

  useEffect(() => {
    let active = true;
    const init = async () => {
      const [clientList, invoiceList, settings] = await Promise.all([
        api.getClients(),
        api.getInvoices(),
        api.getSettings()
      ]);
      if (!active) return;
      setClients(clientList || []);
      setInvoices(invoiceList || []);
      setCurrency(settings?.currency || "$");
    };
    init();
    return () => {
      active = false;
    };
  }, []);

  const getClientStats = (client) => {
    const clientInvoices = invoices.filter(
      (inv) =>
        String(inv.clientId) === String(client._id) ||
        (inv.clientName || "").trim().toLowerCase() === (client.name || "").trim().toLowerCase()
    );
    const totalBilled = clientInvoices.reduce((sum, inv) => sum + Number(inv.total_price || 0), 0);
    return { count: clientInvoices.length, totalBilled };
  };

  const filteredClients = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return clients.filter((client) => {
      const matchesStatus = statusFilter === "all" || (client.status || "active") === statusFilter;
      const matchesQuery =
        !q ||
        (client.name || "").toLowerCase().includes(q) ||
        (client.contactPerson || "").toLowerCase().includes(q) ||
        (client.email || "").toLowerCase().includes(q) ||
        (client.phone || "").toLowerCase().includes(q) ||
        (client.country || "").toLowerCase().includes(q) ||
        (client.city || "").toLowerCase().includes(q);
      return matchesStatus && matchesQuery;
    });
  }, [clients, searchQuery, statusFilter]);

  const activeCount = clients.filter((c) => (c.status || "active") === "active").length;
  const countriesCount = new Set(clients.map((c) => (c.country || "").trim()).filter(Boolean)).size;
  const totalRevenueAll = invoices.reduce((sum, inv) => sum + Number(inv.total_price || 0), 0);

  const openAddModal = () => {
    setEditingClient(null);
    setFormData(emptyClientForm);
    setModalOpen(true);
  };

  const openEditModal = (client) => {
    setEditingClient(client);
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
    setModalOpen(true);
  };

  const handleSaveClient = async (e) => {
    e.preventDefault();
    if (!formData.name.trim() || !formData.country.trim() || !formData.city.trim()) {
      showToast("Please enter client name, country, and city.", "warning");
      return;
    }

    if (editingClient) {
      await api.updateClient(editingClient._id, formData);
      showToast(`Client "${formData.name}" updated.`, "success");
    } else {
      await api.createClient(formData);
      showToast(`Client "${formData.name}" added successfully!`, "success");
    }

    setModalOpen(false);
    await loadData();
  };

  const handleDeleteClient = async () => {
    if (!deleteTarget) return;
    await api.deleteClient(deleteTarget._id);
    showToast(`Client "${deleteTarget.name}" removed.`, "info");
    setDeleteTarget(null);
    await loadData();
  };

  return (
    <div className="page">
      {/* Add / Edit Client Modal */}
      <PopUpLayout open={modalOpen}>
        <form onSubmit={handleSaveClient} className="space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <h2 className="text-lg font-bold text-slate-800">
              {editingClient ? "Edit Client" : "Add New Client"}
            </h2>
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="text-slate-400 hover:text-slate-700 text-xl leading-none cursor-pointer"
            >
              &times;
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                Company / Client Name *
              </label>
              <Input
                placeholder="e.g. Nile Tech Studio"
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
                placeholder="e.g. Omar Hassan"
                value={formData.contactPerson}
                fun={(e) => setFormData({ ...formData, contactPerson: e.target.value })}
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                Email Address
              </label>
              <Input
                type="email"
                placeholder="billing@company.com"
                value={formData.email}
                fun={(e) => setFormData({ ...formData, email: e.target.value })}
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                Phone Number
              </label>
              <Input
                placeholder="+20 100 000 0000"
                value={formData.phone}
                fun={(e) => setFormData({ ...formData, phone: e.target.value })}
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                Country *
              </label>
              <Input
                placeholder="e.g. Egypt"
                value={formData.country}
                required
                fun={(e) => setFormData({ ...formData, country: e.target.value })}
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                City *
              </label>
              <Input
                placeholder="e.g. Alexandria"
                value={formData.city}
                required
                fun={(e) => setFormData({ ...formData, city: e.target.value })}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                Street Address
              </label>
              <Input
                placeholder="Street, suite, floor..."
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
              fun={() => setModalOpen(false)}
            />
            <Button
              type="submit"
              text={editingClient ? "Save Changes" : "Add Client"}
              style="btn_primary"
            />
          </div>
        </form>
      </PopUpLayout>

      {/* Delete Confirmation Modal */}
      <PopUpLayout open={Boolean(deleteTarget)}>
        <div className="py-4 flex flex-col items-center text-center gap-4">
          <div className="w-12 h-12 rounded-full bg-rose-50 text-rose-600 flex items-center justify-center text-xl">
            <i className="fa-solid fa-user-xmark"></i>
          </div>
          <div className="space-y-1">
            <h3 className="text-lg font-bold text-slate-800">Delete Client?</h3>
            <p className="text-sm text-slate-500">
              Remove <strong>{deleteTarget?.name}</strong> from your client directory? Existing
              invoices will remain intact.
            </p>
          </div>
          <div className="flex gap-3 pt-1">
            <Button
              type="button"
              text="Cancel"
              style="btn_secondry"
              fun={() => setDeleteTarget(null)}
            />
            <Button
              type="button"
              text="Delete"
              style="btn_danger"
              fun={handleDeleteClient}
            />
          </div>
        </div>
      </PopUpLayout>

      <div className="page_container space-y-4 sm:space-y-5">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-4">
          <div>
            <h1 className="text-xl sm:text-2xl font-bold text-slate-800">Clients Directory</h1>
            <p className="text-xs sm:text-sm text-slate-500">
              Manage client profiles, billing history, and quick invoice creation
            </p>
          </div>
          <Button
            type="button"
            icon={<i className="fa-solid fa-user-plus"></i>}
            text="Add Client"
            style="btn_primary"
            fun={openAddModal}
            className="w-full sm:w-auto"
          />
        </div>

        {/* KPI Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-3">
          <div className="rounded-xl border border-slate-200 bg-white p-3.5 sm:p-4">
            <span className="text-xs font-semibold uppercase text-slate-500">Total Clients</span>
            <p className="text-xl sm:text-2xl font-extrabold text-slate-800 mt-1">
              {clients.length}
            </p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-white p-3.5 sm:p-4">
            <span className="text-xs font-semibold uppercase text-slate-500">Active Clients</span>
            <p className="text-xl sm:text-2xl font-extrabold text-emerald-600 mt-1">
              {activeCount}
            </p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-white p-3.5 sm:p-4">
            <span className="text-xs font-semibold uppercase text-slate-500">Countries</span>
            <p className="text-xl sm:text-2xl font-extrabold text-cyan-600 mt-1">
              {countriesCount}
            </p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-white p-3.5 sm:p-4">
            <span className="text-xs font-semibold uppercase text-slate-500">Total Billed</span>
            <p className="text-lg sm:text-2xl font-extrabold text-slate-800 mt-1 break-words">
              {currency}
              {totalRevenueAll.toLocaleString(undefined, {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2
              })}
            </p>
          </div>
        </div>

        {/* Search & Status Filters */}
        <div className="flex flex-col sm:flex-row gap-2.5 sm:gap-3 items-stretch sm:items-center justify-between bg-slate-50 p-3 sm:p-3.5 rounded-xl border border-slate-200">
          <div className="flex-1">
            <Input
              placeholder="Search by name, contact, email, phone, or country..."
              value={searchQuery}
              fun={(e) => setSearchQuery(e.target.value)}
            />
          </div>
          <div className="grid grid-cols-3 sm:flex items-center gap-2">
            {["all", "active", "inactive"].map((st) => (
              <button
                type="button"
                key={st}
                onClick={() => setStatusFilter(st)}
                className={`px-3 py-2 rounded-lg text-xs font-semibold capitalize cursor-pointer transition-colors ${
                  statusFilter === st
                    ? "bg-cyan-600 text-white shadow-sm"
                    : "bg-white border border-slate-200 text-slate-600 hover:bg-slate-100"
                }`}
              >
                {st}
              </button>
            ))}
          </div>
        </div>

        {/* Mobile Client Cards (< 768px) */}
        <div className="md:hidden space-y-3">
          {filteredClients.length === 0 ? (
            <div className="rounded-xl border border-slate-200 p-8 text-center text-sm text-slate-500">
              No clients found matching your search.
            </div>
          ) : (
            filteredClients.map((client) => {
              const stats = getClientStats(client);
              const isActive = (client.status || "active") === "active";
              return (
                <article
                  key={client._id}
                  className="rounded-xl border border-slate-200 bg-white p-3.5 shadow-xs space-y-3"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <Link
                        to={`/clients/clientDetails/${client._id}`}
                        className="font-bold text-base text-slate-800 hover:text-cyan-600 block truncate"
                      >
                        {client.name}
                      </Link>
                      {client.contactPerson && (
                        <p className="text-xs text-slate-600 truncate">{client.contactPerson}</p>
                      )}
                      {client.email && (
                        <p className="text-xs text-slate-500 truncate">{client.email}</p>
                      )}
                    </div>
                    <span
                      className={`inline-block text-[11px] font-semibold px-2.5 py-0.5 rounded-full border capitalize shrink-0 ${
                        isActive
                          ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                          : "bg-slate-100 text-slate-600 border-slate-200"
                      }`}
                    >
                      {client.status || "active"}
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-2 text-xs bg-slate-50 rounded-lg p-2.5 text-slate-600">
                    <div className="truncate">
                      <i className="fa-solid fa-location-dot text-cyan-600 mr-1.5"></i>
                      {[client.city, client.country].filter(Boolean).join(", ") || "—"}
                    </div>
                    <div className="truncate">
                      <i className="fa-solid fa-phone text-cyan-600 mr-1.5"></i>
                      {client.phone || "—"}
                    </div>
                    <div>
                      <span className="text-slate-500">Invoices:</span>{" "}
                      <strong className="text-slate-800">{stats.count}</strong>
                    </div>
                    <div className="text-right">
                      <span className="text-slate-500">Billed:</span>{" "}
                      <strong className="text-slate-800">
                        {currency}
                        {stats.totalBilled.toLocaleString(undefined, {
                          minimumFractionDigits: 2,
                          maximumFractionDigits: 2
                        })}
                      </strong>
                    </div>
                  </div>

                  <div className="grid grid-cols-4 gap-1.5">
                    <Link
                      to={`/clients/clientDetails/${client._id}`}
                      className="py-2 rounded-lg bg-slate-100 hover:bg-cyan-50 text-slate-700 text-xs font-semibold text-center"
                    >
                      View
                    </Link>
                    <button
                      type="button"
                      onClick={() => navigate("/createInvoice", { state: { client } })}
                      className="py-2 rounded-lg bg-cyan-50 hover:bg-cyan-100 text-cyan-700 text-xs font-semibold cursor-pointer"
                    >
                      + Inv
                    </button>
                    <button
                      type="button"
                      onClick={() => openEditModal(client)}
                      className="py-2 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold cursor-pointer"
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeleteTarget(client)}
                      className="py-2 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-600 text-xs font-semibold cursor-pointer"
                    >
                      Del
                    </button>
                  </div>
                </article>
              );
            })
          )}
        </div>

        {/* Tablet & Desktop Table (>= 768px) */}
        <div className="hidden md:block scrollable_container rounded-lg border border-slate-200">
          <table className="invoices_table">
            <thead>
              <tr>
                <th>Client / Company</th>
                <th className="hidden lg:table-cell">Contact</th>
                <th>Location</th>
                <th className="text-center">Invoices</th>
                <th className="text-right">Total Billed</th>
                <th>Status</th>
                <th className="text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredClients.length === 0 ? (
                <tr>
                  <td colSpan={7} className="text-center py-12 text-slate-500">
                    No clients found matching your search.
                  </td>
                </tr>
              ) : (
                filteredClients.map((client) => {
                  const stats = getClientStats(client);
                  const isActive = (client.status || "active") === "active";
                  return (
                    <tr key={client._id}>
                      <td>
                        <Link
                          to={`/clients/clientDetails/${client._id}`}
                          className="font-bold text-slate-800 hover:text-cyan-600 transition-colors block"
                        >
                          {client.name}
                        </Link>
                        {client.email && (
                          <span className="text-xs text-slate-500">{client.email}</span>
                        )}
                      </td>
                      <td className="hidden lg:table-cell">
                        <div className="text-sm font-medium text-slate-700">
                          {client.contactPerson || "—"}
                        </div>
                        <div className="text-xs text-slate-500">{client.phone || "—"}</div>
                      </td>
                      <td>
                        {[client.city, client.country].filter(Boolean).join(", ") || "—"}
                      </td>
                      <td className="text-center font-semibold text-slate-700">{stats.count}</td>
                      <td className="text-right font-bold text-slate-800 whitespace-nowrap">
                        {currency}
                        {stats.totalBilled.toLocaleString(undefined, {
                          minimumFractionDigits: 2,
                          maximumFractionDigits: 2
                        })}
                      </td>
                      <td>
                        <span
                          className={`inline-block text-xs font-semibold px-2.5 py-0.5 rounded-full border capitalize ${
                            isActive
                              ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                              : "bg-slate-100 text-slate-600 border-slate-200"
                          }`}
                        >
                          {client.status || "active"}
                        </span>
                      </td>
                      <td className="text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-1.5">
                          <Link
                            to={`/clients/clientDetails/${client._id}`}
                            title="View Client Profile"
                            className="px-2.5 py-1.5 rounded-md bg-slate-100 hover:bg-cyan-50 hover:text-cyan-700 text-slate-700 text-xs font-semibold"
                          >
                            View
                          </Link>
                          <button
                            type="button"
                            title="Create Invoice for Client"
                            onClick={() => navigate("/createInvoice", { state: { client } })}
                            className="px-2.5 py-1.5 rounded-md bg-cyan-50 hover:bg-cyan-100 text-cyan-700 text-xs font-semibold cursor-pointer"
                          >
                            <i className="fa-solid fa-file-circle-plus"></i>
                          </button>
                          <button
                            type="button"
                            title="Edit Client"
                            onClick={() => openEditModal(client)}
                            className="px-2.5 py-1.5 rounded-md bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs cursor-pointer"
                          >
                            <i className="fa-solid fa-pen"></i>
                          </button>
                          <button
                            type="button"
                            title="Delete Client"
                            onClick={() => setDeleteTarget(client)}
                            className="px-2.5 py-1.5 rounded-md bg-rose-50 hover:bg-rose-100 text-rose-600 text-xs cursor-pointer"
                          >
                            <i className="fa-solid fa-trash"></i>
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
  );
}
