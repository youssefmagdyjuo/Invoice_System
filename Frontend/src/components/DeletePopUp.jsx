import React from "react";
import { useNavigate } from "react-router-dom";
import { useDispatch } from "react-redux";
import Button from "./Button";
import { resetInvoice } from "../features/invoice/invoiceSlice";
import { deleteInvoice } from "../features/all invoices/allInvoicesSlice";
import { api } from "../services/api";
import { useToast } from "../context/ToastContext";

export default function DeletePopUp({ changeOpen, id, redirectAfterDelete = false }) {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { showToast } = useToast();

  const handleDelete = async () => {
    try {
      await api.deleteInvoice(id);
      changeOpen(false);
      dispatch(resetInvoice());
      dispatch(deleteInvoice(id));
      showToast("Invoice deleted successfully.", "info");
      if (redirectAfterDelete) {
        navigate("/invoices");
      }
    } catch (error) {
      console.error("Failed to delete invoice:", error);
      showToast("Could not delete invoice.", "error");
    }
  };

  return (
    <div className="py-4 flex flex-col items-center justify-center gap-5 text-center">
      <div className="w-12 h-12 rounded-full bg-rose-50 text-rose-600 flex items-center justify-center text-xl">
        <i className="fa-solid fa-trash-can"></i>
      </div>
      <div className="space-y-1">
        <h3 className="text-lg font-bold text-slate-800">Delete Invoice?</h3>
        <p className="text-sm text-slate-500">
          This action will permanently remove this invoice from your records.
        </p>
      </div>
      <div className="flex gap-3 pt-1">
        <Button
          type="button"
          text="Cancel"
          style="btn_secondry"
          fun={() => changeOpen(false)}
        />
        <Button
          type="button"
          text="Delete"
          style="btn_danger"
          fun={handleDelete}
        />
      </div>
    </div>
  );
}
