import React, { useEffect, useState } from "react";
import Input from "./Input";
import { useDispatch, useSelector } from "react-redux";
import {
  updateClientName,
  updateClientAddress,
  updateClientPhone,
  setClientDetails
} from "../features/invoice/invoiceSlice";
import { api } from "../services/api";

export default function ClientInfo() {
  const dispatch = useDispatch();
  const clientId = useSelector((state) => state.invoice.clientId);
  const clientName = useSelector((state) => state.invoice.clientName);
  const clientPhone = useSelector((state) => state.invoice.clientPhone);
  const clientAddress = useSelector((state) => state.invoice.clientAddress);

  const [availableClients, setAvailableClients] = useState([]);

  useEffect(() => {
    const loadClients = async () => {
      const data = await api.getClients();
      setAvailableClients(data || []);
    };
    loadClients();
  }, []);

  const handleSelectClient = (e) => {
    const selectedId = e.target.value;
    if (!selectedId) return;
    const found = availableClients.find((c) => String(c._id) === String(selectedId));
    if (found) {
      dispatch(setClientDetails(found));
    }
  };

  return (
    <div className="space-y-3">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <h3 className="font-semibold text-slate-700 text-sm flex items-center gap-2">
          <i className="fa-solid fa-user-tag text-cyan-600"></i> Client Details
        </h3>
        {availableClients.length > 0 && (
          <div className="flex flex-col sm:flex-row sm:items-center gap-1.5 sm:gap-2 text-xs text-slate-500 w-full sm:w-auto">
            <span className="shrink-0">Quick fill client:</span>
            <select
              className="w-full sm:!w-auto border border-slate-300 rounded-md px-2.5 py-1.5 text-xs text-slate-700 bg-white cursor-pointer"
              onChange={handleSelectClient}
              value={clientId || ""}
            >
              <option value="">-- Choose client --</option>
              {availableClients.map((client) => (
                <option key={client._id} value={client._id}>
                  {client.name} ({client.city}, {client.country})
                </option>
              ))}
            </select>
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        <div>
          <label className="block text-xs font-medium text-slate-600 mb-1">
            Client Name <span className="text-rose-500">*</span>
          </label>
          <Input
            type="text"
            placeholder="e.g. Acrobat Digital Agency"
            value={clientName || ""}
            fun={(e) => dispatch(updateClientName(e.target.value))}
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-600 mb-1">
            Client Phone
          </label>
          <Input
            type="text"
            placeholder="e.g. +20 100 554 9912"
            value={clientPhone || ""}
            fun={(e) => dispatch(updateClientPhone(e.target.value))}
          />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        <div>
          <label className="block text-xs font-medium text-slate-600 mb-1">
            Country <span className="text-rose-500">*</span>
          </label>
          <Input
            type="text"
            placeholder="e.g. Egypt"
            value={clientAddress?.country || ""}
            fun={(e) =>
              dispatch(
                updateClientAddress({
                  field: "country",
                  value: e.target.value
                })
              )
            }
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-600 mb-1">
            City <span className="text-rose-500">*</span>
          </label>
          <Input
            type="text"
            placeholder="e.g. Cairo"
            value={clientAddress?.city || ""}
            fun={(e) =>
              dispatch(
                updateClientAddress({
                  field: "city",
                  value: e.target.value
                })
              )
            }
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-600 mb-1">
            Street Address
          </label>
          <Input
            type="text"
            placeholder="e.g. 22 Nasr Road"
            value={clientAddress?.street || ""}
            fun={(e) =>
              dispatch(
                updateClientAddress({
                  field: "street",
                  value: e.target.value
                })
              )
            }
          />
        </div>
      </div>
    </div>
  );
}
