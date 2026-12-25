import { createSlice } from "@reduxjs/toolkit";
import { StorageService } from "../../services/storage";

const addDays = (date, days) => {
  const result = new Date(date);
  result.setDate(result.getDate() + days);
  return result.toISOString();
};

const createFreshInitialState = () => {
  const settings = typeof window !== "undefined" ? StorageService.getSettings() : { defaultDueDays: 14, taxRate: 0 };
  const now = new Date().toISOString();
  const dueDays = Number(settings.defaultDueDays) || 14;
  return {
    invoiceNumber: "",
    clientId: "",
    date: now,
    dueDate: addDays(now, dueDays),
    clientName: "",
    clientAddress: {
      country: "",
      street: "",
      city: ""
    },
    clientPhone: "",
    status: "pending",
    draft: false,
    taxRate: Number(settings.taxRate) || 0,
    notes: "",
    products: [
      {
        product_name: "",
        product_price: 0,
        product_total_price: 0,
        count: 1,
        descount: 0
      }
    ],
    subtotal: 0,
    taxAmount: 0,
    total_price: 0
  };
};

const recomputeTotals = (state) => {
  const subtotal = state.products.reduce(
    (sum, item) => sum + (Number(item.product_total_price) || 0),
    0
  );
  const roundedSubtotal = Math.round(subtotal * 100) / 100;
  const taxRate = Math.max(0, Math.min(100, Number(state.taxRate) || 0));
  const taxAmount = Math.round(roundedSubtotal * (taxRate / 100) * 100) / 100;
  state.subtotal = roundedSubtotal;
  state.taxAmount = taxAmount;
  state.total_price = Math.round((roundedSubtotal + taxAmount) * 100) / 100;
};

export const invoiceSlice = createSlice({
  name: "invoice",
  initialState: createFreshInitialState(),
  reducers: {
    setFullInvoice: (state, action) => {
      const invoice = action.payload;
      if (!invoice) return state;
      const products = invoice.products?.length
        ? invoice.products.map((p) => {
            const count = Number(p.count) || 1;
            const price = Number(p.product_price) || 0;
            const discount = Number(p.descount ?? p.discount ?? 0);
            const gross = price * count;
            const lineTotal =
              p.product_total_price !== undefined
                ? Number(p.product_total_price)
                : Math.max(0, Math.round((discount > 0 ? gross - gross * (discount / 100) : gross) * 100) / 100);
            return {
              ...p,
              count,
              product_price: price,
              descount: discount,
              product_total_price: lineTotal
            };
          })
        : createFreshInitialState().products;

      const subtotal = Math.round(
        products.reduce((sum, item) => sum + (Number(item.product_total_price) || 0), 0) * 100
      ) / 100;
      const taxRate = Number(invoice.taxRate) || 0;
      const taxAmount = Math.round(subtotal * (taxRate / 100) * 100) / 100;
      const totalPrice = Math.round((subtotal + taxAmount) * 100) / 100;

      return {
        ...createFreshInitialState(),
        ...invoice,
        clientAddress: {
          country: "",
          city: "",
          street: "",
          ...(invoice.clientAddress || {})
        },
        products,
        taxRate,
        subtotal,
        taxAmount,
        total_price: invoice.total_price !== undefined && taxRate === 0 ? Number(invoice.total_price) : totalPrice,
        status: invoice.status || (invoice.draft ? "draft" : "pending"),
        draft: Boolean(invoice.draft || invoice.status === "draft")
      };
    },
    updateInvoiceField: (state, action) => {
      const { field, value } = action.payload;
      state[field] = value;
      if (field === "taxRate") {
        recomputeTotals(state);
      }
    },
    updateClientName: (state, action) => {
      state.clientName = action.payload;
    },
    updateClientAddress: (state, action) => {
      const { field, value } = action.payload;
      state.clientAddress[field] = value;
    },
    updateClientPhone: (state, action) => {
      state.clientPhone = action.payload;
    },
    setClientDetails: (state, action) => {
      const client = action.payload;
      state.clientId = client._id || "";
      state.clientName = client.name || "";
      state.clientPhone = client.phone || "";
      state.clientAddress = {
        country: client.country || "",
        city: client.city || "",
        street: client.street || ""
      };
    },
    addProduct: (state) => {
      state.products.push({
        product_name: "",
        product_price: 0,
        count: 1,
        descount: 0,
        product_total_price: 0
      });
    },
    updateProduct: (state, action) => {
      const { index, field, value } = action.payload;
      if (!state.products[index]) return;

      const normalizedField = field === "discount" ? "descount" : field;
      state.products[index][normalizedField] = value;

      const item = state.products[index];
      const count = Number(item.count) || 0;
      const price = Number(item.product_price) || 0;
      const discount = Number(item.descount) || 0;
      const gross = price * count;

      item.product_total_price = discount > 0 ? gross - gross * (discount / 100) : gross;
      item.product_total_price = Math.max(0, Math.round(item.product_total_price * 100) / 100);
      recomputeTotals(state);
    },
    removeProduct: (state, action) => {
      if (state.products.length > 1) {
        state.products.splice(action.payload, 1);
        recomputeTotals(state);
      }
    },
    calculateTotal: (state) => {
      recomputeTotals(state);
    },
    resetInvoice: () => createFreshInitialState(),
    draftToggle: (state) => {
      state.draft = !state.draft;
      state.status = state.draft ? "draft" : "pending";
    },
    setStatus: (state, action) => {
      state.status = action.payload;
      state.draft = action.payload === "draft";
    },
    setInvoiceNumber: (state, action) => {
      state.invoiceNumber = action.payload;
    }
  }
});

export const {
  updateInvoiceField,
  updateClientName,
  updateClientAddress,
  updateClientPhone,
  setClientDetails,
  addProduct,
  updateProduct,
  removeProduct,
  resetInvoice,
  calculateTotal,
  draftToggle,
  setStatus,
  setFullInvoice,
  setInvoiceNumber
} = invoiceSlice.actions;

export default invoiceSlice.reducer;