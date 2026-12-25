import React from "react";
import { StorageService } from "../../services/storage";

export default function HTMLTemplate({ invoice }) {
  if (!invoice) return null;

  const settings = StorageService.getSettings();
  const currency = settings.currency || "$";

  const invoiceNum = invoice.invoiceNumber || "INV-DRAFT";
  const invoiceDate = invoice.date
    ? invoice.date.split("T")[0]
    : new Date().toISOString().split("T")[0];
  const dueDate = invoice.dueDate ? invoice.dueDate.split("T")[0] : "Upon Receipt";
  const clientName = invoice.clientName || "Valued Client";
  const clientStreet = invoice.clientAddress?.street || "";
  const clientCity = invoice.clientAddress?.city || "";
  const clientCountry = invoice.clientAddress?.country || "";
  const clientPhone = invoice.clientPhone || "";
  const products = invoice.products || [];

  const subtotal = products.reduce(
    (sum, item) => sum + Number(item.product_total_price || 0),
    0
  );
  const taxRate = Number(invoice.taxRate) || 0;
  const taxAmount = Math.round(subtotal * (taxRate / 100) * 100) / 100;
  const totalPrice =
    invoice.total_price !== undefined ? Number(invoice.total_price) : subtotal + taxAmount;
  const status = invoice.status || (invoice.draft ? "draft" : "pending");
  const displayNotes = invoice.notes?.trim() || settings.notes || "Thank you for your business!";

  return (
    <div className="invoice-print-container">
      <style>{`
        @page {
          size: A4;
          margin: 15mm;
        }

        @media print {
          body {
            background: #fff !important;
            margin: 0 !important;
            padding: 0 !important;
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
          }
          .invoice-print-container {
            box-shadow: none !important;
            border: none !important;
            margin: 0 !important;
            width: 100% !important;
            max-width: 100% !important;
            padding: 0 !important;
          }
          .no-print {
            display: none !important;
          }
        }

        .invoice-print-container {
          max-width: 820px;
          margin: 0 auto;
          background: #ffffff;
          padding: 40px;
          border-radius: 10px;
          box-shadow: 0 4px 24px rgba(15, 23, 42, 0.08);
          border: 1px solid #e2e8f0;
          font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Arial, sans-serif;
          color: #2d3748;
          line-height: 1.5;
        }

        .inv-header {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          gap: 20px;
          border-bottom: 2px solid #0891b2;
          padding-bottom: 24px;
          margin-bottom: 28px;
        }

        .inv-brand-title {
          font-size: 24px;
          font-weight: 800;
          color: #0891b2;
          letter-spacing: -0.4px;
          margin: 0 0 6px 0;
        }

        .inv-brand-sub {
          font-size: 13px;
          color: #64748b;
          margin: 2px 0;
        }

        .inv-meta-right {
          text-align: right;
        }

        .inv-badge-title {
          font-size: 28px;
          font-weight: 800;
          color: #0f172a;
          margin: 0 0 8px 0;
          text-transform: uppercase;
          letter-spacing: 1px;
        }

        .inv-meta-line {
          font-size: 13px;
          color: #475569;
          margin: 2px 0;
        }

        .inv-parties {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 24px;
          margin-bottom: 30px;
        }

        .inv-party-card {
          background: #f8fafc;
          padding: 16px 20px;
          border-radius: 6px;
          border-left: 4px solid #0891b2;
        }

        .inv-party-title {
          font-size: 11px;
          text-transform: uppercase;
          font-weight: 700;
          color: #64748b;
          letter-spacing: 0.5px;
          margin-bottom: 8px;
        }

        .inv-party-name {
          font-size: 16px;
          font-weight: 700;
          color: #0f172a;
          margin: 0 0 4px 0;
        }

        .inv-party-desc {
          font-size: 13px;
          color: #475569;
          margin: 2px 0;
        }

        .inv-table {
          width: 100%;
          border-collapse: collapse;
          margin-bottom: 24px;
        }

        .inv-table th {
          background: #0f172a;
          color: #ffffff;
          font-size: 12px;
          font-weight: 600;
          text-transform: uppercase;
          letter-spacing: 0.5px;
          padding: 12px 14px;
          text-align: left;
        }

        .inv-table td {
          padding: 12px 14px;
          border-bottom: 1px solid #e2e8f0;
          font-size: 13px;
          color: #334155;
        }

        .inv-table tbody tr:nth-child(even) {
          background: #f8fafc;
        }

        .inv-summary-wrap {
          display: flex;
          justify-content: flex-end;
          margin-top: 12px;
          margin-bottom: 32px;
        }

        .inv-summary-table {
          width: 290px;
          border-collapse: collapse;
        }

        .inv-summary-table td {
          padding: 8px 12px;
          font-size: 13px;
        }

        .inv-total-row {
          background: #0891b2;
          color: #ffffff;
          font-weight: 700;
          font-size: 16px !important;
        }

        .inv-total-row td {
          color: #ffffff;
          padding: 12px;
        }

        .inv-footer {
          border-top: 1px dashed #cbd5e1;
          padding-top: 18px;
          text-align: center;
          font-size: 12px;
          color: #64748b;
        }

        @media (max-width: 640px) {
          .invoice-print-container {
            padding: 16px;
            border-radius: 8px;
          }
          .inv-header {
            flex-direction: column;
            gap: 14px;
            padding-bottom: 16px;
            margin-bottom: 18px;
          }
          .inv-brand-title {
            font-size: 20px;
          }
          .inv-badge-title {
            font-size: 22px;
          }
          .inv-meta-right {
            text-align: left;
          }
          .inv-parties {
            grid-template-columns: 1fr;
            gap: 12px;
            margin-bottom: 20px;
          }
          .inv-table th,
          .inv-table td {
            padding: 8px 6px;
            font-size: 12px;
          }
          .inv-summary-table {
            width: 100%;
          }
        }
      `}</style>

      <div className="inv-header">
        <div>
          <h1 className="inv-brand-title">
            {settings.companyName || "Viteruca Solutions Ltd."}
          </h1>
          <p className="inv-brand-sub">
            {settings.tagline || "Professional Invoicing & Tech Services"}
          </p>
          <p className="inv-brand-sub">
            {[settings.street, settings.city, settings.country].filter(Boolean).join(", ")}
          </p>
          <p className="inv-brand-sub">
            Email: {settings.email} | Tel: {settings.phone}
          </p>
        </div>

        <div className="inv-meta-right">
          <h2 className="inv-badge-title">INVOICE</h2>
          <p className="inv-meta-line">
            <strong>Invoice No:</strong> {invoiceNum}
          </p>
          <p className="inv-meta-line">
            <strong>Issue Date:</strong> {invoiceDate}
          </p>
          <p className="inv-meta-line">
            <strong>Due Date:</strong> {dueDate}
          </p>
          <p className="inv-meta-line">
            <strong>Status:</strong>{" "}
            <span
              style={{
                textTransform: "uppercase",
                fontWeight: 700,
                color:
                  status === "paid"
                    ? "#059669"
                    : status === "overdue"
                    ? "#dc2626"
                    : status === "draft"
                    ? "#64748b"
                    : "#d97706"
              }}
            >
              {status}
            </span>
          </p>
        </div>
      </div>

      <div className="inv-parties">
        <div className="inv-party-card">
          <div className="inv-party-title">Billed To</div>
          <div className="inv-party-name">{clientName}</div>
          {clientStreet && <div className="inv-party-desc">{clientStreet}</div>}
          {(clientCity || clientCountry) && (
            <div className="inv-party-desc">
              {[clientCity, clientCountry].filter(Boolean).join(", ")}
            </div>
          )}
          {clientPhone && <div className="inv-party-desc">Phone: {clientPhone}</div>}
        </div>

        <div className="inv-party-card">
          <div className="inv-party-title">Payment Instructions</div>
          <div className="inv-party-desc">
            <strong>Tax / VAT ID:</strong> {settings.taxNumber || "N/A"}
          </div>
          <div className="inv-party-desc">
            <strong>Terms:</strong> Payment due within {settings.defaultDueDays || 14} days
          </div>
          <div className="inv-party-desc">
            <strong>Accepted Methods:</strong> Bank Wire, Stripe, Credit Card
          </div>
        </div>
      </div>

      <div style={{ overflowX: "auto" }}>
        <table className="inv-table">
          <thead>
            <tr>
              <th style={{ width: "45%" }}>Description</th>
              <th style={{ textAlign: "center" }}>Qty</th>
              <th style={{ textAlign: "right" }}>Unit Price</th>
              <th style={{ textAlign: "center" }}>Discount</th>
              <th style={{ textAlign: "right" }}>Total</th>
            </tr>
          </thead>
          <tbody>
            {products.map((item, index) => (
              <tr key={index}>
                <td>
                  <strong>{item.product_name || "Item / Service"}</strong>
                </td>
                <td style={{ textAlign: "center" }}>{item.count}</td>
                <td style={{ textAlign: "right" }}>
                  {currency}
                  {Number(item.product_price || 0).toFixed(2)}
                </td>
                <td style={{ textAlign: "center" }}>
                  {item.descount || item.discount ? `${item.descount || item.discount}%` : "—"}
                </td>
                <td style={{ textAlign: "right", fontWeight: 600 }}>
                  {currency}
                  {Number(item.product_total_price || 0).toFixed(2)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="inv-summary-wrap">
        <table className="inv-summary-table">
          <tbody>
            <tr>
              <td style={{ color: "#64748b" }}>Subtotal:</td>
              <td style={{ textAlign: "right", fontWeight: 600 }}>
                {currency}
                {subtotal.toFixed(2)}
              </td>
            </tr>
            <tr>
              <td style={{ color: "#64748b" }}>Tax / VAT ({taxRate}%):</td>
              <td style={{ textAlign: "right", fontWeight: 600 }}>
                {currency}
                {taxAmount.toFixed(2)}
              </td>
            </tr>
            <tr className="inv-total-row">
              <td>Total Due:</td>
              <td style={{ textAlign: "right" }}>
                {currency}
                {totalPrice.toFixed(2)}
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <div className="inv-footer">
        <p style={{ margin: "0 0 6px 0", fontWeight: 600, color: "#334155" }}>
          {displayNotes}
        </p>
        <p style={{ margin: 0 }}>
          Generated by {settings.companyName || "Viteruca Solutions"} Invoice System &bull; All
          rights reserved.
        </p>
      </div>
    </div>
  );
}
