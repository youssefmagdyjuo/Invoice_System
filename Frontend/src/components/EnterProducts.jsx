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

  return (
    <div className="space-y-2.5">
      <div className="flex justify-between items-center">
        <h3 className="font-semibold text-slate-700 text-sm flex items-center gap-2">
          <i className="fa-solid fa-list-check text-cyan-600"></i> Line Items & Services
        </h3>
        <button
          type="button"
          className="flex items-center gap-2 bg-slate-700 hover:bg-cyan-600 text-white px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all shadow-sm cursor-pointer"
          onClick={() => dispatch(addProduct())}
        >
          <i className="fa-solid fa-plus text-xs"></i> Add Item
        </button>
      </div>

      <div className="scrollable_container border border-slate-200 rounded-xl">
        <table className="w-full border-collapse min-w-[640px]">
          <thead>
            <tr className="bg-slate-100 text-slate-700 text-xs uppercase tracking-wider">
              <th className="p-2.5 text-left">Item Description *</th>
              <th className="p-2.5 text-center w-24">Qty</th>
              <th className="p-2.5 text-center w-32">Price ({currency}) *</th>
              <th className="p-2.5 text-center w-28">Discount (%)</th>
              <th className="p-2.5 text-center w-36">Total ({currency})</th>
              <th className="p-2.5 text-center w-12"></th>
            </tr>
          </thead>
          <tbody>
            {products.map((product, index) => (
              <tr key={index} className="border-t border-slate-100">
                <td className="p-2">
                  <Input
                    placeholder="e.g. Web Development or UI Design"
                    value={product.product_name || ""}
                    fun={(e) => {
                      dispatch(
                        updateProduct({
                          index,
                          field: "product_name",
                          value: e.target.value
                        })
                      );
                      dispatch(calculateTotal());
                    }}
                  />
                </td>
                <td className="p-2">
                  <Input
                    type="number"
                    min="1"
                    placeholder="1"
                    value={product.count ?? 1}
                    fun={(e) => {
                      const val = Math.max(1, Number(e.target.value) || 1);
                      dispatch(
                        updateProduct({
                          index,
                          field: "count",
                          value: val
                        })
                      );
                      dispatch(calculateTotal());
                    }}
                  />
                </td>
                <td className="p-2">
                  <Input
                    type="number"
                    min="0"
                    step="any"
                    placeholder="0.00"
                    value={product.product_price ?? 0}
                    fun={(e) => {
                      const val = Math.max(0, Number(e.target.value) || 0);
                      dispatch(
                        updateProduct({
                          index,
                          field: "product_price",
                          value: val
                        })
                      );
                      dispatch(calculateTotal());
                    }}
                  />
                </td>
                <td className="p-2">
                  <Input
                    type="number"
                    min="0"
                    max="100"
                    placeholder="0"
                    value={product.descount ?? 0}
                    fun={(e) => {
                      const val = Math.min(100, Math.max(0, Number(e.target.value) || 0));
                      dispatch(
                        updateProduct({
                          index,
                          field: "descount",
                          value: val
                        })
                      );
                      dispatch(calculateTotal());
                    }}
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
