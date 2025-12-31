import { useState } from "react";
import { Download, FileText, FileJson, FileSpreadsheet, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { useExportData, type ExportFormat } from "@/hooks/useExportData";

interface ExportDialogProps {
  data: Record<string, unknown>[];
  columns: string[];
  defaultTitle?: string;
  trigger?: React.ReactNode;
}

const formatOptions = [
  {
    value: "csv" as ExportFormat,
    label: "CSV",
    description: "ملف جداول بيانات قابل للفتح في Excel",
    icon: FileSpreadsheet,
  },
  {
    value: "json" as ExportFormat,
    label: "JSON",
    description: "تنسيق بيانات للمطورين",
    icon: FileJson,
  },
  {
    value: "pdf" as ExportFormat,
    label: "PDF / HTML",
    description: "تقرير جاهز للطباعة",
    icon: FileText,
  },
];

export function ExportDialog({
  data,
  columns,
  defaultTitle = "تقرير",
  trigger,
}: ExportDialogProps) {
  const { exportData, isExporting } = useExportData();
  const [open, setOpen] = useState(false);
  const [format, setFormat] = useState<ExportFormat>("csv");
  const [selectedColumns, setSelectedColumns] = useState<string[]>(columns);
  const [title, setTitle] = useState(defaultTitle);

  const handleExport = async () => {
    await exportData(data, {
      format,
      columns: selectedColumns,
      title,
    });
    setOpen(false);
  };

  const toggleColumn = (column: string) => {
    setSelectedColumns((prev) =>
      prev.includes(column)
        ? prev.filter((c) => c !== column)
        : [...prev, column]
    );
  };

  const toggleAllColumns = () => {
    if (selectedColumns.length === columns.length) {
      setSelectedColumns([]);
    } else {
      setSelectedColumns(columns);
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        {trigger || (
          <Button variant="outline" size="sm">
            <Download className="h-4 w-4 mr-2" />
            تصدير
          </Button>
        )}
      </DialogTrigger>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>تصدير البيانات</DialogTitle>
          <DialogDescription>
            اختر صيغة التصدير والأعمدة المراد تضمينها في التقرير
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6 py-4">
          {/* Title */}
          <div className="space-y-2">
            <Label htmlFor="title">عنوان التقرير</Label>
            <Input
              id="title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="أدخل عنوان التقرير"
            />
          </div>

          {/* Format Selection */}
          <div className="space-y-3">
            <Label>صيغة التصدير</Label>
            <RadioGroup
              value={format}
              onValueChange={(v) => setFormat(v as ExportFormat)}
              className="grid grid-cols-3 gap-3"
            >
              {formatOptions.map((option) => (
                <div key={option.value}>
                  <RadioGroupItem
                    value={option.value}
                    id={option.value}
                    className="peer sr-only"
                  />
                  <Label
                    htmlFor={option.value}
                    className="flex flex-col items-center justify-center rounded-lg border-2 border-border bg-card p-4 hover:bg-accent hover:text-accent-foreground peer-data-[state=checked]:border-primary [&:has([data-state=checked])]:border-primary cursor-pointer transition-colors"
                  >
                    <option.icon className="h-6 w-6 mb-2" />
                    <span className="text-sm font-medium">{option.label}</span>
                  </Label>
                </div>
              ))}
            </RadioGroup>
            <p className="text-xs text-muted-foreground">
              {formatOptions.find((f) => f.value === format)?.description}
            </p>
          </div>

          {/* Column Selection */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <Label>الأعمدة المضمنة</Label>
              <Button
                variant="ghost"
                size="sm"
                className="text-xs"
                onClick={toggleAllColumns}
              >
                {selectedColumns.length === columns.length
                  ? "إلغاء تحديد الكل"
                  : "تحديد الكل"}
              </Button>
            </div>
            <div className="grid grid-cols-2 gap-2 max-h-40 overflow-y-auto p-2 border rounded-lg">
              {columns.map((column) => (
                <div key={column} className="flex items-center space-x-2 space-x-reverse">
                  <Checkbox
                    id={`col-${column}`}
                    checked={selectedColumns.includes(column)}
                    onCheckedChange={() => toggleColumn(column)}
                  />
                  <Label
                    htmlFor={`col-${column}`}
                    className="text-sm font-normal cursor-pointer"
                  >
                    {column}
                  </Label>
                </div>
              ))}
            </div>
          </div>

          {/* Summary */}
          <div className="flex items-center justify-between p-3 bg-muted/30 rounded-lg">
            <span className="text-sm text-muted-foreground">
              إجمالي السجلات للتصدير
            </span>
            <span className="text-sm font-semibold text-foreground">
              {data.length} سجل
            </span>
          </div>
        </div>

        <div className="flex justify-end gap-3">
          <Button variant="outline" onClick={() => setOpen(false)}>
            إلغاء
          </Button>
          <Button
            onClick={handleExport}
            disabled={isExporting || selectedColumns.length === 0}
            className="btn-primary-glow"
          >
            {isExporting ? (
              <>
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                جاري التصدير...
              </>
            ) : (
              <>
                <Download className="h-4 w-4 mr-2" />
                تصدير
              </>
            )}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
