import React, { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import InvoiceForm from "../components/InvoiceForm";
import Button from "../components/Button";
import PopUpLayout from "../components/PopUpLayout";
import DeletePopUp from "../components/DeletePopUp";
import GeneratePDF from "../components/PDF/GeneratePDF";
import { resetInvoice, setFullInvoice } from "../features/invoice/invoiceSlice";
import {
  addInvoiceToStore,
  updateInvoiceInStore
} from "../features/all invoices/allInvoicesSlice";
import { api } from "../services/api";
import { generatePDF } from "../utilities/generatePDF";
import { useToast } from "../context/ToastContext";

export default function DetailsInvoice() {
  const { id } = useParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { showToast } = useToast();

  const invoice = useSelector((state) => state.invoice);
  const [openPopUp, setOpenPopUp] = useState(false);
  const [printState, setPrintState] = useState(false);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    let active = true;
    const fetchSpecificInvoice = async () => {
      setLoading(true);
      try {
        const data = await api.getInvoiceById(id);
        if (!active) return;
        if (!data) {
          setNotFound(true);
        } else {
          setNotFound(false);
          dispatch(setFullInvoice(data));
        }
      } catch (error) {
        console.error("Failed to fetch invoice:", error);
        if (active) setNotFound(true);
      } finally {
        if (active) setLoading(false);
      }
    };
    fetchSpecificInvoice();
    return () => {
      active = false;
    };
  }, [id, dispatch]);

  const hasName = Boolean(invoice.clientName?.trim());
  const hasCountry = Boolean(invoice.clientAddress?.country?.trim());
  const hasCity = Boolean(invoice.clientAddress?.city?.trim());
  const hasValidProduct = (invoice.products || []).some(
    (p) => Boolean(p.product_name?.trim()) && Number(p.product_price) > 0
  );
  const isFormValid = hasName && hasCountry && hasCity && hasValidProduct;

  const handleUpdate = async () => {
    if (isSaving || !isFormValid) return;
    setIsSaving(true);
    try {
      const updated = await api.updateInvoice(id, {
        ...invoice,
        status: invoice.draft ? "draft" : (invoice.status || "pending")
      });
      if (updated) {
        dispatch(updateInvoiceInStore(updated));
        showToast(`Invoice ${updated.invoiceNumber} updated successfully!`, "success");
        if (printState && !updated.draft) {
          generatePDF(updated);
        }
        dispatch(resetInvoice());
        navigate("/invoices");
      } else {
        showToast("Invoice could not be found.", "error");
      }
    } catch (error) {
      console.error("Failed to update invoice:", error);
      showToast("Failed to update invoice.", "error");
    } finally {
      setIsSaving(false);
    }
  };

  const handleDuplicate = async () => {
    const copy = await api.duplicateInvoice(id);
    if (copy) {
      dispatch(addInvoiceToStore(copy));
      showToast(`Duplicated as ${copy.invoiceNumber}.`, "info");
      navigate(`/invoices/invoiceDetails/${copy._id}`);
    }
  };

  if (loading) {
    return (
      <div className="page">
        <div className="page_container flex items-center justify-center py-20 text-slate-500 gap-3">
          <i className="fa-solid fa-spinner fa-spin text-cyan-600 text-xl"></i>
          <span>Loading invoice details...</span>
        </div>
      </div>
    );
  }

  if (notFound) {
    return (
      <div className="page">
        <div className="page_container flex flex-col items-center justify-center py-20 text-center space-y-4">
          <div className="w-16 h-16 rounded-full bg-slate-100 text-slate-400 flex items-center justify-center text-2xl">
            <i className="fa-solid fa-file-circle-xmark"></i>
          </div>
          <h2 className="text-xl font-bold text-slate-800">Invoice Not Found</h2>
          <p className="text-sm text-slate-500 max-w-md">
            The invoice you are looking for may have been deleted or the link is invalid.
          </p>
          <Link to="/invoices">
            <Button type="button" text="Back to Invoices" style="btn_primary" />
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div>
      <PopUpLayout open={openPopUp}>
        <DeletePopUp changeOpen={setOpenPopUp} id={id} redirectAfterDelete />
      </PopUpLayout>

      <InvoiceForm
        printState={printState}
        setPrintState={setPrintState}
        title="Invoice Details & Edit"
      >
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div className="grid grid-cols-2 sm:flex sm:flex-wrap gap-2.5 items-center">
            <Button
              type="button"
              icon={<i className="fa-solid fa-check"></i>}
              text={isSaving ? "Updating..." : "Update Invoice"}
              style="btn_primary"
              disabled={!isFormValid || isSaving}
              fun={handleUpdate}
              className="col-span-2 sm:col-span-1 w-full sm:w-auto"
            />
            <Link
              to={`/invoices/preview/${id}`}
              className="inline-flex items-center justify-center gap-2 px-3.5 h-[2.65rem] sm:h-[2.75rem] rounded-lg border border-cyan-600 text-cyan-700 hover:bg-cyan-50 font-semibold text-xs sm:text-sm transition-colors"
            >
              <i className="fa-solid fa-eye"></i> Preview
            </Link>
            <GeneratePDF invoice={invoice} className="w-full sm:w-auto" />
            <button
              type="button"
              onClick={handleDuplicate}
              className="col-span-2 sm:col-span-1 inline-flex items-center justify-center gap-2 px-3.5 h-[2.65rem] sm:h-[2.75rem] rounded-lg border border-slate-300 text-slate-700 hover:bg-slate-100 font-semibold text-xs sm:text-sm transition-colors cursor-pointer"
            >
              <i className="fa-regular fa-copy"></i> Duplicate
            </button>
          </div>

          <div className="grid grid-cols-2 sm:flex items-center gap-2.5 pt-2 lg:pt-0 border-t lg:border-t-0 border-slate-100">
            <Link
              to="/invoices"
              className="inline-flex items-center justify-center px-4 h-[2.65rem] sm:h-[2.75rem] rounded-lg border border-slate-200 text-sm font-medium text-slate-600 hover:bg-slate-100"
            >
              Back
            </Link>
            <Button
              type="button"
              icon={<i className="fa-solid fa-trash"></i>}
              text="Delete"
              style="btn_danger"
              fun={() => setOpenPopUp(true)}
              className="w-full sm:w-auto"
            />
          </div>
        </div>
      </InvoiceForm>
    </div>
  );
}
