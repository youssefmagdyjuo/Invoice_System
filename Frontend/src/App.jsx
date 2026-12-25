import "./App.css";
import { HashRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import Layout from "./pages/Layout";
import Home from "./pages/Home";
import Invoices from "./pages/Invoices";
import CreateInvoice from "./pages/CreateInvoice";
import DetailsInvoice from "./pages/DetailsInvoice";
import InvoicePreview from "./pages/InvoicePreview";
import Clients from "./pages/Clients";
import ClientDetails from "./pages/ClientDetails";
import Settings from "./pages/Settings";
import { ToastProvider } from "./context/ToastContext";

function App() {
  return (
    <ToastProvider>
      <Router>
        <Routes>
          <Route element={<Layout />}>
            <Route path="/" element={<Home />} />
            <Route path="/createInvoice" element={<CreateInvoice />} />
            <Route path="/invoices" element={<Invoices />} />
            <Route path="/invoices/invoiceDetails/:id" element={<DetailsInvoice />} />
            <Route path="/invoices/preview/:id" element={<InvoicePreview />} />
            <Route path="/html-templete" element={<InvoicePreview />} />
            <Route path="/clients" element={<Clients />} />
            <Route path="/clients/clientDetails/:id" element={<ClientDetails />} />
            <Route path="/settings" element={<Settings />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Route>
        </Routes>
      </Router>
    </ToastProvider>
  );
}

export default App;
