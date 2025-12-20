"use client";

import React, { useRef } from "react";
import { useReactToPrint } from "react-to-print";
import { Button } from "@/components/ui/button";
import { Download } from "lucide-react";

interface PDFReportProps {
  title: string;
  children: React.ReactNode;
  fileName?: string;
  reportCode?: string;
}

export function PDFReport({ title, children, fileName = "report.pdf", reportCode }: PDFReportProps) {
  const contentRef = useRef<HTMLDivElement>(null);

  // Generate report code if not provided (e.g., AR-2025/12/20)
  const getReportCode = () => {
    if (reportCode) return reportCode;

    const today = new Date();
    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, '0');
    const day = String(today.getDate()).padStart(2, '0');

    // Extract prefix from title (first letters of each word)
    const prefix = title
      .split(' ')
      .map(word => word[0])
      .join('')
      .toUpperCase();

    return `${prefix}-${year}/${month}/${day}`;
  };

  const handlePrint = useReactToPrint({
    contentRef,
    documentTitle: "",
    pageStyle: `
      @page {
        margin: 1.5cm;
        size: A4;
      }
      @media print {
        html, body {
          height: 100%;
          margin: 0 !important;
          padding: 0 !important;
        }
      }
    `,
  });

  return (
    <div>
      <Button onClick={handlePrint} className="mb-4">
        <Download className="mr-2 h-4 w-4" />
        Export as PDF
      </Button>

      <div ref={contentRef} className="print-content bg-white">
        {/* Print-only styles */}
        <style jsx global>{`
          @media print {
            * {
              -webkit-print-color-adjust: exact !important;
              print-color-adjust: exact !important;
            }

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
              background: white;
              padding: 20px;
            }

            @page {
              margin: 1.5cm;
              size: A4;
            }

            /* Improve table printing */
            table {
              width: 100%;
              border-collapse: collapse;
              page-break-inside: auto;
              font-size: 11px;
            }

            tr {
              page-break-inside: avoid;
              page-break-after: auto;
            }

            thead {
              display: table-header-group;
            }

            tfoot {
              display: table-footer-group;
            }

            /* Better table borders for print */
            table, th, td {
              border: 1px solid #ddd !important;
            }

            th {
              background-color: #f3f4f6 !important;
              font-weight: bold;
              padding: 8px !important;
            }

            td {
              padding: 6px 8px !important;
            }

            /* Hide unnecessary elements */
            button {
              display: none !important;
            }

            /* Better heading styles */
            h1 {
              font-size: 24px;
              margin-bottom: 8px;
            }

            h2 {
              font-size: 18px;
              margin-top: 20px;
              margin-bottom: 12px;
              color: #1f2937;
            }

            /* Badge styles for print */
            .badge-present {
              background-color: #10b981 !important;
              color: white !important;
              padding: 2px 8px;
              border-radius: 4px;
              font-size: 10px;
            }

            .badge-absent {
              background-color: #ef4444 !important;
              color: white !important;
              padding: 2px 8px;
              border-radius: 4px;
              font-size: 10px;
            }

            .badge-late {
              background-color: #f59e0b !important;
              color: white !important;
              padding: 2px 8px;
              border-radius: 4px;
              font-size: 10px;
            }

            .badge-delivered {
              background-color: #3b82f6 !important;
              color: white !important;
              padding: 2px 8px;
              border-radius: 4px;
              font-size: 10px;
            }

            .badge-confirmed {
              background-color: #6b7280 !important;
              color: white !important;
              padding: 2px 8px;
              border-radius: 4px;
              font-size: 10px;
            }

            .badge-pending {
              background-color: #9ca3af !important;
              color: white !important;
              padding: 2px 8px;
              border-radius: 4px;
              font-size: 10px;
            }

            .badge-completed {
              background-color: #10b981 !important;
              color: white !important;
              padding: 2px 8px;
              border-radius: 4px;
              font-size: 10px;
            }

            .badge-in-progress {
              background-color: #3b82f6 !important;
              color: white !important;
              padding: 2px 8px;
              border-radius: 4px;
              font-size: 10px;
            }

            .badge-low-stock {
              background-color: #ef4444 !important;
              color: white !important;
              padding: 2px 8px;
              border-radius: 4px;
              font-size: 10px;
            }

            .badge-ok {
              background-color: #10b981 !important;
              color: white !important;
              padding: 2px 8px;
              border-radius: 4px;
              font-size: 10px;
            }
          }
        `}</style>

        {/* Report Header */}
        <div className="mb-8">
          {/* Company Letterhead */}
          <div className="bg-gradient-to-r from-blue-600 to-blue-500 text-white px-8 py-6 rounded-t-lg">
            <div className="flex justify-between items-center">
              <div>
                <h2 className="text-2xl font-bold">Animal Feed Production System</h2>
              </div>
              <div className="text-right">
                <p className="text-sm">Report Code</p>
                <p className="text-xl font-bold tracking-wide">{getReportCode()}</p>
              </div>
            </div>
          </div>

          {/* Report Title Section */}
          <div className="bg-gray-50 px-8 py-6 border-x border-b border-gray-300 rounded-b-lg">
            <div className="flex justify-between items-center">
              <h1 className="text-3xl font-bold text-gray-900">{title}</h1>
              <p className="text-sm text-gray-600">
                <span className="font-semibold">Status:</span> Official Document
              </p>
            </div>
          </div>
        </div>

        {/* Report Content */}
        <div className="report-body space-y-8">{children}</div>

        {/* Report Footer */}
        <div className="border-t-4 border-blue-600 pt-6 mt-12">
          <div className="text-center font-mono">
            <p className="text-lg font-bold text-gray-900 mb-2">Powered by Chacha Technologies</p>
            <p className="text-gray-700">
              For support: Email <span className="font-semibold">info@chach-a.com</span> |
              Call: <span className="font-semibold">+254796280700</span>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
