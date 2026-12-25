import React from "react";
import { useSelector, useDispatch } from "react-redux";
import {
  addProduct,
  updateProduct,
  removeProduct,
  calculateTotal
} from "../features/invoice/invoiceSlice";
import Input from "./Input";

export default function EnterProducts({ currency = "$" }) {
  const dispatch = useDispatch();
  const products = useSelector((state) => state.invoice.products || []);

  const handleFieldChange = (index, field, rawValue) => {
    let value = rawValue;
    if (field === "count") value = Math.max(1, Number(rawValue) || 1);
    if (field === "product_price") value = Math.max(0, Number(rawValue) || 0);
    if (field === "descount") value = Math.min(100, Math.max(0, Number(rawValue) || 0));

    dispatch(updateProduct({ index, field, value }));
    dispatch(calculateTotal());
  };

  return (
    <div className="space-y-3">
      <div className="flex justify-between items-center gap-2">
        <h3 className="font-semibold text-slate-700 text-sm flex items-center gap-2">
          <i className="fa-solid fa-list-check text-cyan-600"></i> Line Items &amp; Services
        </h3>
        <button
          type="button"
          className="flex items-center gap-1.5 bg-slate-700 hover:bg-cyan-600 text-white px-3.5 py-2 rounded-lg text-xs font-semibold transition-all shadow-sm cursor-pointer shrink-0"
          onClick={() => dispatch(addProduct())}
        >
          <i className="fa-solid fa-plus text-xs"></i> Add Item
        </button>
      </div>

      {/* Mobile Stacked Cards (< 768px) */}
      <div className="md:hidden space-y-3">
        {products.map((product, index) => (
          <div
            key={index}
            className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5 space-y-3"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                Item #{index + 1}
              </span>
              {products.length > 1 && (
                <button
                  type="button"
                  onClick={() => {
                    dispatch(removeProduct(index));
                    dispatch(calculateTotal());
                  }}
                  className="text-xs font-semibold text-rose-600 hover:text-rose-700 flex items-center gap-1 cursor-pointer"
                >
                  <i className="fa-solid fa-trash-can"></i> Remove
                </button>
              )}
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">
                Item Description *
              </label>
              <Input
                placeholder="e.g. Web Development or UI Design"
                value={product.product_name || ""}
                fun={(e) => handleFieldChange(index, "product_name", e.target.value)}
              />
            </div>

            <div className="grid grid-cols-3 gap-2">
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">Qty</label>
                <Input
                  type="number"
                  min="1"
                  placeholder="1"
                  value={product.count ?? 1}
                  fun={(e) => handleFieldChange(index, "count", e.target.value)}
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">
                  Price ({currency})
                </label>
                <Input
                  type="number"
                  min="0"
                  step="any"
                  placeholder="0.00"
                  value={product.product_price ?? 0}
                  fun={(e) => handleFieldChange(index, "product_price", e.target.value)}
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">Disc (%)</label>
                <Input
                  type="number"
                  min="0"
                  max="100"
                  placeholder="0"
                  value={product.descount ?? 0}
                  fun={(e) => handleFieldChange(index, "descount", e.target.value)}
                />
              </div>
            </div>

            <div className="flex items-center justify-between pt-2 border-t border-slate-200 text-sm">
              <span className="text-xs font-semibold uppercase text-slate-500">Line Total</span>
              <span className="font-extrabold text-cyan-700">
                {currency}
                {Number(product.product_total_price || 0).toFixed(2)}
              </span>
            </div>
          </div>
        ))}
      </div>

      {/* Tablet & Desktop Table (>= 768px) */}
      <div className="hidden md:block scrollable_container border border-slate-200 rounded-xl">
        <table className="w-full border-collapse">
          <thead>
            <tr className="bg-slate-100 text-slate-700 text-xs uppercase tracking-wider">
              <th className="p-2.5 text-left">Item Description *</th>
              <th className="p-2.5 text-center w-20">Qty</th>
              <th className="p-2.5 text-center w-28">Price ({currency}) *</th>
              <th className="p-2.5 text-center w-24">Disc (%)</th>
              <th className="p-2.5 text-center w-32">Total ({currency})</th>
              <th className="p-2.5 text-center w-11"></th>
            </tr>
          </thead>
          <tbody>
            {products.map((product, index) => (
              <tr key={index} className="border-t border-slate-100">
                <td className="p-2">
                  <Input
                    placeholder="e.g. Web Development or UI Design"
                    value={product.product_name || ""}
                    fun={(e) => handleFieldChange(index, "product_name", e.target.value)}
                  />
                </td>
                <td className="p-2">
                  <Input
                    type="number"
                    min="1"
                    placeholder="1"
                    value={product.count ?? 1}
                    fun={(e) => handleFieldChange(index, "count", e.target.value)}
                  />
                </td>
                <td className="p-2">
                  <Input
                    type="number"
                    min="0"
                    step="any"
                    placeholder="0.00"
                    value={product.product_price ?? 0}
                    fun={(e) => handleFieldChange(index, "product_price", e.target.value)}
                  />
                </td>
                <td className="p-2">
                  <Input
                    type="number"
                    min="0"
                    max="100"
                    placeholder="0"
                    value={product.descount ?? 0}
                    fun={(e) => handleFieldChange(index, "descount", e.target.value)}
                  />
                </td>
                <td className="p-2">
                  <input
                    type="text"
                    readOnly
                    className="!bg-slate-50 text-slate-800 font-semibold text-center cursor-not-allowed"
                    value={`${currency}${Number(product.product_total_price || 0).toFixed(2)}`}
                  />
                </td>
                <td className="p-2 text-center">
                  {products.length > 1 && (
                    <button
                      type="button"
                      title="Remove item"
                      className="text-rose-500 hover:text-rose-700 hover:bg-rose-50 w-8 h-8 rounded-full flex items-center justify-center mx-auto transition-colors cursor-pointer"
                      onClick={() => {
                        dispatch(removeProduct(index));
                        dispatch(calculateTotal());
                      }}
                    >
                      <i className="fa-solid fa-trash-can text-xs"></i>
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
