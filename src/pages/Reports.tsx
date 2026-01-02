import { useEffect, useState } from "react";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { FileText, Download, Calendar, Filter, Loader2, Trash2, Eye, Clock, FileJson, FileSpreadsheet } from "lucide-react";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { useExportData, type ExportFormat } from "@/hooks/useExportData";
import { format, formatDistanceToNow } from "date-fns";
import { ar } from "date-fns/locale";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Label } from "@/components/ui/label";

interface ExportHistory {
  id: string;
  export_type: string;
  file_name: string;
  file_size: number | null;
  record_count: number | null;
  status: string;
  download_url: string | null;
  created_at: string;
  expires_at: string | null;
}

interface ReportType {
  title: string;
  titleAr: string;
  description: string;
  format: ExportFormat;
  icon: React.ElementType;
  dataSource: "exposures" | "risk_assessments" | "breach_sources" | "activity_logs";
}

const reportTypes: ReportType[] = [
  {
    title: "Executive Summary",
    titleAr: "ملخص تنفيذي",
    description: "نظرة عامة على المخاطر والاتجاهات",
    format: "pdf",
    icon: FileText,
    dataSource: "risk_assessments",
  },
  {
    title: "Detailed Exposure Report",
    titleAr: "تقرير التسريبات المفصل",
    description: "قائمة شاملة بجميع التسريبات المكتشفة",
    format: "csv",
    icon: FileSpreadsheet,
    dataSource: "exposures",
  },
  {
    title: "Breach Sources Report",
    titleAr: "تقرير مصادر التسريب",
    description: "تحليل مصادر التسريبات المختلفة",
    format: "json",
    icon: FileJson,
    dataSource: "breach_sources",
  },
  {
    title: "Activity Audit Log",
    titleAr: "سجل التدقيق",
    description: "سجل الأنشطة والتغييرات في النظام",
    format: "csv",
    icon: Clock,
    dataSource: "activity_logs",
  },
];

export default function Reports() {
  const { user } = useAuth();
  const { toast } = useToast();
  const { exportData, isExporting } = useExportData();
  const [exportHistory, setExportHistory] = useState<ExportHistory[]>([]);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState<string | null>(null);
  const [previewDialog, setPreviewDialog] = useState(false);
  const [selectedReport, setSelectedReport] = useState<ReportType | null>(null);
  const [dateRange, setDateRange] = useState("all");

  const fetchExportHistory = async () => {
    if (!user?.id) return;
    
    setLoading(true);
    const { data, error } = await supabase
      .from("export_history")
      .select("*")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false })
      .limit(20);

    if (!error && data) {
      setExportHistory(data as ExportHistory[]);
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchExportHistory();
  }, [user?.id]);

  const generateReport = async (report: ReportType) => {
    setGenerating(report.title);
    
    try {
      let query = supabase.from(report.dataSource).select("*");
      
      // Apply date filter if selected
      if (dateRange !== "all") {
        const now = new Date();
        let startDate: Date;
        
        switch (dateRange) {
          case "7d":
            startDate = new Date(now.setDate(now.getDate() - 7));
            break;
          case "30d":
            startDate = new Date(now.setDate(now.getDate() - 30));
            break;
          case "90d":
            startDate = new Date(now.setDate(now.getDate() - 90));
            break;
          default:
            startDate = new Date(0);
        }
        
        query = query.gte("created_at", startDate.toISOString());
      }
      
      const { data, error } = await query.limit(1000);
      
      if (error) throw error;
      
      if (!data || data.length === 0) {
        toast({
          title: "لا توجد بيانات",
          description: "لا توجد بيانات لتصديرها في هذا النطاق الزمني",
          variant: "destructive",
        });
        return;
      }
      
      // Get columns from data
      const columns = Object.keys(data[0]);
      
      await exportData(data, {
        format: report.format,
        columns,
        title: report.titleAr,
      });
      
      // Refresh history
      fetchExportHistory();
      
    } catch (error) {
      console.error("Error generating report:", error);
      toast({
        title: "خطأ",
        description: "فشل في إنشاء التقرير",
        variant: "destructive",
      });
    } finally {
      setGenerating(null);
    }
  };

  const deleteExport = async (id: string) => {
    // Note: RLS prevents deletion, this is just UI cleanup
    toast({
      title: "غير متاح",
      description: "لا يمكن حذف سجلات التصدير",
    });
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "completed":
        return <Badge className="bg-success/20 text-success border-success/30">مكتمل</Badge>;
      case "pending":
        return <Badge className="bg-warning/20 text-warning border-warning/30">قيد المعالجة</Badge>;
      case "failed":
        return <Badge className="bg-destructive/20 text-destructive border-destructive/30">فشل</Badge>;
      default:
        return <Badge variant="outline">{status}</Badge>;
    }
  };

  const getFormatIcon = (format: string) => {
    switch (format) {
      case "csv":
        return <FileSpreadsheet className="h-4 w-4" />;
      case "json":
        return <FileJson className="h-4 w-4" />;
      case "pdf":
        return <FileText className="h-4 w-4" />;
      default:
        return <FileText className="h-4 w-4" />;
    }
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-semibold text-foreground">التقارير</h1>
            <p className="text-sm text-muted-foreground mt-1">
              إنشاء وتصدير تقارير جاهزة للامتثال
            </p>
          </div>
          <div className="flex items-center gap-3">
            <Select value={dateRange} onValueChange={setDateRange}>
              <SelectTrigger className="w-40">
                <Calendar className="h-4 w-4 mr-2" />
                <SelectValue placeholder="النطاق الزمني" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">كل الوقت</SelectItem>
                <SelectItem value="7d">آخر 7 أيام</SelectItem>
                <SelectItem value="30d">آخر 30 يوم</SelectItem>
                <SelectItem value="90d">آخر 90 يوم</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* Report Types */}
        <div className="grid grid-cols-2 gap-4">
          {reportTypes.map((report) => {
            const Icon = report.icon;
            const isGenerating = generating === report.title;
            
            return (
              <div key={report.title} className="glass-panel p-6 rounded-xl hover:border-primary/30 transition-colors">
                <div className="flex items-start justify-between">
                  <div className="flex items-start gap-4">
                    <div className="h-12 w-12 rounded-xl bg-primary/10 flex items-center justify-center">
                      <Icon className="h-6 w-6 text-primary" />
                    </div>
                    <div>
                      <h3 className="text-lg font-semibold text-foreground">{report.titleAr}</h3>
                      <p className="text-sm text-muted-foreground mt-1">{report.description}</p>
                      <div className="flex items-center gap-2 mt-2">
                        <Badge variant="outline" className="text-xs uppercase">
                          {report.format}
                        </Badge>
                        <span className="text-xs text-muted-foreground">
                          من: {report.dataSource.replace("_", " ")}
                        </span>
                      </div>
                    </div>
                  </div>
                  <Button 
                    variant="outline" 
                    size="sm"
                    onClick={() => generateReport(report)}
                    disabled={isGenerating || isExporting}
                  >
                    {isGenerating ? (
                      <>
                        <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                        جاري...
                      </>
                    ) : (
                      <>
                        <Download className="h-4 w-4 mr-2" />
                        إنشاء
                      </>
                    )}
                  </Button>
                </div>
              </div>
            );
          })}
        </div>

        {/* Export History */}
        <div className="glass-panel rounded-xl overflow-hidden">
          <div className="p-4 border-b border-border/50 flex items-center justify-between">
            <h3 className="text-lg font-semibold text-foreground">سجل التصدير</h3>
            <Button variant="ghost" size="sm" onClick={fetchExportHistory}>
              <Loader2 className={`h-4 w-4 mr-2 ${loading ? "animate-spin" : ""}`} />
              تحديث
            </Button>
          </div>
          
          {loading ? (
            <div className="p-8 text-center text-muted-foreground flex items-center justify-center gap-2">
              <Loader2 className="h-5 w-5 animate-spin" />
              جاري التحميل...
            </div>
          ) : exportHistory.length === 0 ? (
            <div className="p-8 text-center">
              <FileText className="h-12 w-12 text-muted-foreground/50 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-foreground mb-1">لا توجد تقارير بعد</h3>
              <p className="text-sm text-muted-foreground">
                أنشئ تقريراً من الأعلى ليظهر هنا
              </p>
            </div>
          ) : (
            <div className="divide-y divide-border/50">
              {exportHistory.map((item) => (
                <div key={item.id} className="p-4 hover:bg-muted/30 transition-colors">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                      <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center text-primary">
                        {getFormatIcon(item.export_type)}
                      </div>
                      <div>
                        <h4 className="text-sm font-medium text-foreground">{item.file_name}</h4>
                        <div className="flex items-center gap-3 mt-1 text-xs text-muted-foreground">
                          <span>{item.record_count || 0} سجل</span>
                          <span>•</span>
                          <span>{item.file_size ? `${(item.file_size / 1024).toFixed(1)} KB` : "N/A"}</span>
                          <span>•</span>
                          <span>
                            {formatDistanceToNow(new Date(item.created_at), { addSuffix: true, locale: ar })}
                          </span>
                        </div>
                      </div>
                    </div>
                    
                    <div className="flex items-center gap-3">
                      {getStatusBadge(item.status)}
                      {item.download_url && (
                        <Button variant="ghost" size="icon" className="h-8 w-8" asChild>
                          <a href={item.download_url} download>
                            <Download className="h-4 w-4" />
                          </a>
                        </Button>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
}
