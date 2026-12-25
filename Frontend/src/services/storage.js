import { initialInvoices, initialClients, initialSettings } from "./mockData";

const INVOICES_KEY = "viteruca_invoices_data";
const CLIENTS_KEY = "viteruca_clients_data";
const SETTINGS_KEY = "viteruca_settings_data";
const COUNTER_KEY = "viteruca_invoice_counter";

export const StorageService = {
  // --- Initialize Storage ---
  init: () => {
    if (!localStorage.getItem(INVOICES_KEY)) {
      localStorage.setItem(INVOICES_KEY, JSON.stringify(initialInvoices));
    }
    if (!localStorage.getItem(CLIENTS_KEY)) {
      localStorage.setItem(CLIENTS_KEY, JSON.stringify(initialClients));
    }
    if (!localStorage.getItem(SETTINGS_KEY)) {
      localStorage.setItem(SETTINGS_KEY, JSON.stringify(initialSettings));
    }
    if (!localStorage.getItem(COUNTER_KEY)) {
      localStorage.setItem(COUNTER_KEY, "9");
    }
  },

  // --- Invoices ---
  getInvoices: () => {
    StorageService.init();
    try {
      const data = localStorage.getItem(INVOICES_KEY);
      return data ? JSON.parse(data) : initialInvoices;
    } catch (e) {
      console.error("Failed to load invoices from localStorage", e);
      return initialInvoices;
    }
  },

  getInvoiceById: (id) => {
    const invoices = StorageService.getInvoices();
    return invoices.find((inv) => String(inv._id) === String(id)) || null;
  },

  createInvoice: (invoiceData) => {
    const invoices = StorageService.getInvoices();
    const invNumber = invoiceData.invoiceNumber || StorageService.getNextInvoiceNumberFormatted();

    const newInvoice = {
      ...invoiceData,
      _id: "inv-" + Date.now() + "-" + Math.floor(Math.random() * 1000),
      invoiceNumber: invNumber,
      status: invoiceData.draft ? "draft" : (invoiceData.status || "pending"),
      draft: Boolean(invoiceData.draft || invoiceData.status === "draft"),
      createdAt: invoiceData.date || new Date().toISOString()
    };

    invoices.unshift(newInvoice);
    localStorage.setItem(INVOICES_KEY, JSON.stringify(invoices));
    StorageService.incrementCounter();
    return newInvoice;
  },

  updateInvoice: (id, updatedData) => {
    const invoices = StorageService.getInvoices();
    const index = invoices.findIndex((inv) => String(inv._id) === String(id));
    if (index === -1) return null;

    const existing = invoices[index];
    const nextStatus = updatedData.draft
      ? "draft"
      : (updatedData.status || existing.status || "pending");
    const updated = {
      ...existing,
      ...updatedData,
      _id: existing._id,
      status: nextStatus,
      draft: nextStatus === "draft"
    };

    invoices[index] = updated;
    localStorage.setItem(INVOICES_KEY, JSON.stringify(invoices));
    return updated;
  },

  duplicateInvoice: (id) => {
    const original = StorageService.getInvoiceById(id);
    if (!original) return null;
    const settings = StorageService.getSettings();
    const now = new Date();
    const due = new Date(now);
    due.setDate(due.getDate() + (Number(settings.defaultDueDays) || 14));

    const { _id: _unusedId, invoiceNumber: _unusedNum, createdAt: _unusedCreated, ...rest } = original;
    return StorageService.createInvoice({
      ...rest,
      date: now.toISOString(),
      dueDate: due.toISOString(),
      status: "draft",
      draft: true
    });
  },

  deleteInvoice: (id) => {
    const invoices = StorageService.getInvoices();
    const filtered = invoices.filter((inv) => String(inv._id) !== String(id));
    localStorage.setItem(INVOICES_KEY, JSON.stringify(filtered));
    return true;
  },

  // --- Clients ---
  getClients: () => {
    StorageService.init();
    try {
      const data = localStorage.getItem(CLIENTS_KEY);
      return data ? JSON.parse(data) : initialClients;
    } catch (e) {
      console.error("Failed to load clients from localStorage", e);
      return initialClients;
    }
  },

  getClientById: (id) => {
    const clients = StorageService.getClients();
    return clients.find((c) => String(c._id) === String(id)) || null;
  },

  createClient: (clientData) => {
    const clients = StorageService.getClients();
    const newClient = {
      ...clientData,
      _id: "client-" + Date.now() + "-" + Math.floor(Math.random() * 1000),
      status: clientData.status || "active",
      createdAt: new Date().toISOString()
    };
    clients.unshift(newClient);
    localStorage.setItem(CLIENTS_KEY, JSON.stringify(clients));
    return newClient;
  },

  updateClient: (id, updatedData) => {
    const clients = StorageService.getClients();
    const index = clients.findIndex((c) => String(c._id) === String(id));
    if (index === -1) return null;

    clients[index] = {
      ...clients[index],
      ...updatedData,
      _id: clients[index]._id
    };
    localStorage.setItem(CLIENTS_KEY, JSON.stringify(clients));
    return clients[index];
  },

  deleteClient: (id) => {
    const clients = StorageService.getClients();
    const filtered = clients.filter((c) => String(c._id) !== String(id));
    localStorage.setItem(CLIENTS_KEY, JSON.stringify(filtered));
    return true;
  },

  // --- Settings ---
  getSettings: () => {
    StorageService.init();
    try {
      const data = localStorage.getItem(SETTINGS_KEY);
      return data ? { ...initialSettings, ...JSON.parse(data) } : initialSettings;
    } catch (e) {
      console.error("Failed to load settings from localStorage", e);
      return initialSettings;
    }
  },

  updateSettings: (newSettings) => {
    const current = StorageService.getSettings();
    const merged = { ...current, ...newSettings };
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(merged));
    return merged;
  },

  // --- Counter ---
  getNextInvoiceNumber: () => {
    StorageService.init();
    const count = parseInt(localStorage.getItem(COUNTER_KEY) || "9", 10);
    return Number.isNaN(count) ? 9 : count;
  },

  getNextInvoiceNumberFormatted: () => {
    const settings = StorageService.getSettings();
    const prefix = (settings.invoicePrefix || "INV-2025").trim();
    const invoices = StorageService.getInvoices();
    let num = StorageService.getNextInvoiceNumber();
    const existingNums = new Set(invoices.map((i) => i.invoiceNumber));
    let candidate = `${prefix}-${String(num).padStart(3, "0")}`;
    while (existingNums.has(candidate)) {
      num += 1;
      candidate = `${prefix}-${String(num).padStart(3, "0")}`;
    }
    localStorage.setItem(COUNTER_KEY, String(num));
    return candidate;
  },

  incrementCounter: () => {
    const current = StorageService.getNextInvoiceNumber();
    localStorage.setItem(COUNTER_KEY, String(current + 1));
  },

  // --- Export ---
  exportAllData: () => {
    return {
      exportedAt: new Date().toISOString(),
      settings: StorageService.getSettings(),
      clients: StorageService.getClients(),
      invoices: StorageService.getInvoices()
    };
  },

  // --- Reset All to Demo Data ---
  resetDemoData: () => {
    localStorage.setItem(INVOICES_KEY, JSON.stringify(initialInvoices));
    localStorage.setItem(CLIENTS_KEY, JSON.stringify(initialClients));
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(initialSettings));
    localStorage.setItem(COUNTER_KEY, "9");
    return {
      invoices: initialInvoices,
      clients: initialClients,
      settings: initialSettings
    };
  },

  // --- Clear all data ---
  clearAll: () => {
    localStorage.setItem(INVOICES_KEY, JSON.stringify([]));
    localStorage.setItem(CLIENTS_KEY, JSON.stringify([]));
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(initialSettings));
    localStorage.setItem(COUNTER_KEY, "1");
  }
};
