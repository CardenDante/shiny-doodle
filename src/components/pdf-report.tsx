"use client";

import React, { useRef } from "react";
import { useReactToPrint } from "react-to-print";
import { Button } from "@/components/ui/button";
import { Download } from "lucide-react";

interface PDFReportProps {
  title: string;
  children: React.ReactNode;
  fileName?: string;
}

export function PDFReport({ title, children, fileName = "report.pdf" }: PDFReportProps) {
  const contentRef = useRef<HTMLDivElement>(null);

  const handlePrint = useReactToPrint({
    contentRef,
    documentTitle: fileName.replace(".pdf", ""),
  });

  return (
    <div>
      <Button onClick={handlePrint} className="mb-4">
        <Download className="mr-2 h-4 w-4" />
        Export as PDF
      </Button>

      <div ref={contentRef} className="print-content">
        {/* Print-only styles */}
        <style jsx global>{`
          @media print {
            body * {
              visibility: hidden;
            }
            .print-content,
            .print-content * {
              visibility: visible;
            }
            .print-content {
              position: absolute;
              left: 0;
              top: 0;
              width: 100%;
            }
            @page {
              margin: 1cm;
            }
          }
        `}</style>

        {/* Report Header */}
        <div className="border-b-2 border-gray-800 pb-4 mb-6">
          <h1 className="text-3xl font-bold text-center text-gray-800">{title}</h1>
          <p className="text-center text-gray-600 mt-2">
            Generated on {new Date().toLocaleDateString("en-US", {
              year: "numeric",
              month: "long",
              day: "numeric"
            })}
          </p>
        </div>

        {/* Report Content */}
        <div className="report-body">{children}</div>

        {/* Report Footer */}
        <div className="border-t-2 border-gray-800 pt-4 mt-8">
          <div className="text-center text-sm text-gray-600">
            <p className="font-semibold mb-1">Powered by Chacha Technologies</p>
            <p>For support: Email info@chacha-a.com | Call: +254796280700</p>
          </div>
        </div>
      </div>
    </div>
  );
}
