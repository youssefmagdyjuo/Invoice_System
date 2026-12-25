import React from "react";
import { generatePDF } from "../../utilities/generatePDF";
import Button from "../Button";

export default function GeneratePDF({ invoice, className = "" }) {
  return (
    <Button
      type="button"
      icon={<i className="fa-solid fa-download"></i>}
      text="Download PDF"
      fun={() => generatePDF(invoice)}
      style="btn_secondry"
      className={className}
    />
  );
}
