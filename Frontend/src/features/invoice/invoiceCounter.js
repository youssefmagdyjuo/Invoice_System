import { createSlice } from "@reduxjs/toolkit";
import { StorageService } from "../../services/storage";

const invoiceCounterSlice = createSlice({
  name: "invoiceCounter",
  initialState: {
    lastNumber: typeof window !== "undefined" ? StorageService.getNextInvoiceNumber() : 9
  },
  reducers: {
    incrementInvoice(state) {
      state.lastNumber += 1;
    },
    setInvoiceCounter(state, action) {
      state.lastNumber = Number(action.payload) || 1;
    },
    resetInvoiceNumber(state) {
      state.lastNumber = 1;
    }
  }
});

export const { incrementInvoice, setInvoiceCounter, resetInvoiceNumber } =
  invoiceCounterSlice.actions;
export default invoiceCounterSlice.reducer;
