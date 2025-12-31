import { useState, useCallback } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";

export type ExportFormat = "csv" | "json" | "pdf";

interface ExportOptions {
  format: ExportFormat;
  filters?: Record<string, unknown>;
  columns?: string[];
  title?: string;
}

interface ExportResult {
  success: boolean;
  fileName?: string;
  error?: string;
}

export function useExportData() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [isExporting, setIsExporting] = useState(false);

  const exportToCSV = useCallback((data: Record<string, unknown>[], columns?: string[]): string => {
    if (data.length === 0) return "";

    const headers = columns || Object.keys(data[0]);
    const csvRows = [
      headers.join(","),
      ...data.map((row) =>
        headers
          .map((header) => {
            const value = row[header];
            const stringValue = value === null || value === undefined ? "" : String(value);
            // Escape quotes and wrap in quotes if contains comma or quote
            if (stringValue.includes(",") || stringValue.includes('"') || stringValue.includes("\n")) {
              return `"${stringValue.replace(/"/g, '""')}"`;
            }
            return stringValue;
          })
          .join(",")
      ),
    ];

    return csvRows.join("\n");
  }, []);

  const exportToJSON = useCallback((data: Record<string, unknown>[]): string => {
    return JSON.stringify(data, null, 2);
  }, []);

  const exportToPDF = useCallback(async (data: Record<string, unknown>[], title: string): Promise<Blob> => {
    // Create a simple HTML-based PDF content
    const headers = Object.keys(data[0] || {});
    
    const htmlContent = `
      <!DOCTYPE html>
      <html>
        <head>
          <meta charset="utf-8">
          <title>${title}</title>
          <style>
            body { font-family: Arial, sans-serif; padding: 20px; direction: rtl; }
            h1 { color: #10b981; text-align: center; margin-bottom: 20px; }
            table { width: 100%; border-collapse: collapse; margin-top: 20px; }
            th { background-color: #1f2937; color: white; padding: 12px; text-align: right; }
            td { border: 1px solid #374151; padding: 10px; text-align: right; }
            tr:nth-child(even) { background-color: #f9fafb; }
            .meta { color: #6b7280; font-size: 12px; margin-bottom: 20px; text-align: center; }
            .footer { margin-top: 30px; text-align: center; color: #6b7280; font-size: 11px; }
          </style>
        </head>
        <body>
          <h1>${title}</h1>
          <div class="meta">تاريخ التصدير: ${new Date().toLocaleString("ar-SA")} | إجمالي السجلات: ${data.length}</div>
          <table>
            <thead>
              <tr>${headers.map((h) => `<th>${h}</th>`).join("")}</tr>
            </thead>
            <tbody>
              ${data
                .map(
                  (row) =>
                    `<tr>${headers.map((h) => `<td>${row[h] ?? ""}</td>`).join("")}</tr>`
                )
                .join("")}
            </tbody>
          </table>
          <div class="footer">تم إنشاء هذا التقرير بواسطة منصة DeepLeak</div>
        </body>
      </html>
    `;

    // For now, return as HTML blob (PDF generation would need a library like jsPDF)
    return new Blob([htmlContent], { type: "text/html" });
  }, []);

  const downloadBlob = useCallback((blob: Blob, fileName: string) => {
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = fileName;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }, []);

  const exportData = useCallback(
    async (
      data: Record<string, unknown>[],
      options: ExportOptions
    ): Promise<ExportResult> => {
      if (!user?.id) {
        return { success: false, error: "يجب تسجيل الدخول للتصدير" };
      }

      if (data.length === 0) {
        return { success: false, error: "لا توجد بيانات للتصدير" };
      }

      setIsExporting(true);

      try {
        const timestamp = new Date().toISOString().split("T")[0];
        let blob: Blob;
        let fileName: string;
        let mimeType: string;

        switch (options.format) {
          case "csv": {
            const csvContent = exportToCSV(data, options.columns);
            blob = new Blob(["\ufeff" + csvContent], { type: "text/csv;charset=utf-8" });
            fileName = `${options.title || "export"}_${timestamp}.csv`;
            mimeType = "text/csv";
            break;
          }
          case "json": {
            const jsonContent = exportToJSON(data);
            blob = new Blob([jsonContent], { type: "application/json" });
            fileName = `${options.title || "export"}_${timestamp}.json`;
            mimeType = "application/json";
            break;
          }
          case "pdf": {
            blob = await exportToPDF(data, options.title || "تقرير");
            fileName = `${options.title || "report"}_${timestamp}.html`;
            mimeType = "text/html";
            break;
          }
          default:
            return { success: false, error: "صيغة غير مدعومة" };
        }

        // Download the file
        downloadBlob(blob, fileName);

        // Save export history
        await supabase.from("export_history").insert([{
          user_id: user.id,
          export_type: options.format,
          file_name: fileName,
          file_size: blob.size,
          record_count: data.length,
          filters: JSON.parse(JSON.stringify(options.filters || {})),
          status: "completed",
        }]);

        toast({
          title: "تم التصدير بنجاح",
          description: `تم تصدير ${data.length} سجل إلى ${fileName}`,
        });

        return { success: true, fileName };
      } catch (error) {
        console.error("Export error:", error);
        const errorMessage = error instanceof Error ? error.message : "فشل التصدير";
        
        toast({
          title: "فشل التصدير",
          description: errorMessage,
          variant: "destructive",
        });

        return { success: false, error: errorMessage };
      } finally {
        setIsExporting(false);
      }
    },
    [user?.id, exportToCSV, exportToJSON, exportToPDF, downloadBlob, toast]
  );

  return {
    exportData,
    isExporting,
  };
}
