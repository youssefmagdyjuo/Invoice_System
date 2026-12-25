import React, { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { useSelector, useDispatch } from "react-redux";
import InvoiceForm from "../components/InvoiceForm";
import Button from "../components/Button";
import {
  resetInvoice,
  setClientDetails,
  setInvoiceNumber
} from "../features/invoice/invoiceSlice";
import { addInvoiceToStore } from "../features/all invoices/allInvoicesSlice";
import { incrementInvoice } from "../features/invoice/invoiceCounter";
import { generatePDF } from "../utilities/generatePDF";
import { api } from "../services/api";
import { useToast } from "../context/ToastContext";

export default function CreateInvoice() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const { showToast } = useToast();
  const invoice = useSelector((state) => state.invoice);

  const [nextNumber, setNextNumber] = useState("");
  const [printState, setPrintState] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    let active = true;
    dispatch(resetInvoice());

    if (location.state?.client) {
      dispatch(setClientDetails(location.state.client));
    }

    const loadNextNumber = async () => {
      const formatted = await api.getNextInvoiceNumberFormatted();
      if (active) setNextNumber(formatted);
    };
    loadNextNumber();

    return () => {
      active = false;
    };
  }, [dispatch, location.state]);

  // Validation
  const hasName = Boolean(invoice.clientName?.trim());
  const hasCountry = Boolean(invoice.clientAddress?.country?.trim());
  const hasCity = Boolean(invoice.clientAddress?.city?.trim());
  const hasValidProduct = (invoice.products || []).some(
    (p) => Boolean(p.product_name?.trim()) && Number(p.product_price) > 0
  );
  const isFormValid = hasName && hasCountry && hasCity && hasValidProduct;

  const handleFormSubmission = async () => {
    if (isSubmitting || !isFormValid) return;
    setIsSubmitting(true);

    try {
      const invoiceNumber = nextNumber || (await api.getNextInvoiceNumberFormatted());
      dispatch(setInvoiceNumber(invoiceNumber));

      const cleanedProducts = (invoice.products || []).filter((p) => p.product_name?.trim());
      const invoiceToSend = {
        ...invoice,
        products: cleanedProducts.length > 0 ? cleanedProducts : invoice.products,
        invoiceNumber,
        status: invoice.draft ? "draft" : (invoice.status || "pending"),
        total_price: invoice.total_price || 0
      };

      const saved = await api.createInvoice(invoiceToSend);
      dispatch(incrementInvoice());
      dispatch(addInvoiceToStore(saved));
      dispatch(resetInvoice());

      showToast(`Invoice ${saved.invoiceNumber} created successfully!`, "success");

      if (printState && !saved.draft) {
        generatePDF(saved);
      }

      navigate("/invoices");
    } catch (error) {
      console.error("Failed to create invoice:", error);
      showToast("Failed to save invoice. Please try again.", "error");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <InvoiceForm
      printState={printState}
      setPrintState={setPrintState}
      title="Create New Invoice"
      previewNumber={nextNumber}
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="grid grid-cols-2 sm:flex sm:flex-wrap gap-2.5 sm:gap-3 items-center w-full sm:w-auto">
          <Button
            type="button"
            icon={<i className="fa-solid fa-floppy-disk"></i>}
            text={isSubmitting ? "Saving..." : "Save Invoice"}
            style="btn_primary"
            disabled={!isFormValid || isSubmitting}
            fun={handleFormSubmission}
            className="w-full sm:w-auto"
          />
          <button
            type="button"
            onClick={() => navigate("/invoices")}
            className="w-full sm:w-auto px-5 h-[2.65rem] sm:h-[2.75rem] rounded-lg border border-slate-300 text-slate-600 hover:bg-slate-100 font-semibold text-sm transition-colors cursor-pointer"
          >
            Cancel
          </button>
        </div>

        {!isFormValid && (
          <p className="text-xs text-amber-600 flex items-start sm:items-center gap-1.5">
            <i className="fa-solid fa-circle-info mt-0.5 sm:mt-0 shrink-0"></i>
            <span>Fill client name, country, city, and at least one item with price &gt; 0.</span>
          </p>
        )}
      </div>
    </InvoiceForm>
  );
}
