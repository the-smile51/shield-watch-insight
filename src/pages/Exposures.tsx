import { useEffect, useState } from "react";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { supabase } from "@/integrations/supabase/client";
import { Database, Search, Filter, Download, AlertTriangle, Shield, Mail, User, Phone, RefreshCw, Loader2, Eye } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { format } from "date-fns";
import { ExportDialog } from "@/components/export/ExportDialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

type RiskLevel = "low" | "medium" | "high" | "critical";
type ExposureType = "email" | "username" | "phone" | "password_hash" | "ip_address" | "financial" | "personal_info";

interface Exposure {
  id: string;
  identifier_hash: string;
  identifier_masked: string;
  identifier_type: ExposureType;
  breach_source_id: string | null;
  risk_level: RiskLevel;
  has_password_hash: boolean;
  hash_type: string | null;
  breach_date: string | null;
  discovered_at: string;
  metadata: Record<string, unknown>;
  created_at: string;
  breach_sources?: {
    name: string;
  } | null;
}

export default function Exposures() {
  const [exposures, setExposures] = useState<Exposure[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [riskFilter, setRiskFilter] = useState<string>("all");
  const [typeFilter, setTypeFilter] = useState<string>("all");
  const [selectedExposure, setSelectedExposure] = useState<Exposure | null>(null);
  const [detailsOpen, setDetailsOpen] = useState(false);

  const fetchExposures = async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from("exposures")
      .select(`
        *,
        breach_sources (name)
      `)
      .order("discovered_at", { ascending: false })
      .limit(500);

    if (!error && data) {
      setExposures(data as Exposure[]);
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchExposures();
    
    // Subscribe to realtime updates
    const channel = supabase
      .channel('exposures-changes')
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'exposures'
        },
        (payload) => {
          // Add new exposure to the list
          setExposures(prev => [payload.new as Exposure, ...prev]);
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  const filteredExposures = exposures.filter(exp => {
    const matchesSearch = 
      exp.identifier_masked.toLowerCase().includes(searchTerm.toLowerCase()) ||
      exp.identifier_type.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesRisk = riskFilter === "all" || exp.risk_level === riskFilter;
    const matchesType = typeFilter === "all" || exp.identifier_type === typeFilter;
    
    return matchesSearch && matchesRisk && matchesType;
  });

  const getRiskBadge = (level: RiskLevel) => {
    const styles: Record<RiskLevel, string> = {
      critical: "bg-risk-critical/20 text-risk-critical border-risk-critical/30",
      high: "bg-risk-high/20 text-risk-high border-risk-high/30",
      medium: "bg-risk-medium/20 text-risk-medium border-risk-medium/30",
      low: "bg-risk-low/20 text-risk-low border-risk-low/30",
    };
    return styles[level];
  };

  const getTypeIcon = (type: ExposureType) => {
    const icons: Record<ExposureType, React.ReactNode> = {
      email: <Mail className="h-4 w-4" />,
      username: <User className="h-4 w-4" />,
      phone: <Phone className="h-4 w-4" />,
      password_hash: <Shield className="h-4 w-4" />,
      ip_address: <Database className="h-4 w-4" />,
      financial: <AlertTriangle className="h-4 w-4" />,
      personal_info: <User className="h-4 w-4" />,
    };
    return icons[type];
  };

  const exportColumns = [
    "id", "identifier_masked", "identifier_type", "risk_level", 
    "has_password_hash", "hash_type", "breach_date", "discovered_at"
  ];

  const exportData = filteredExposures.map(exp => ({
    id: exp.id,
    identifier_masked: exp.identifier_masked,
    identifier_type: exp.identifier_type,
    risk_level: exp.risk_level,
    has_password_hash: exp.has_password_hash ? "نعم" : "لا",
    hash_type: exp.hash_type || "N/A",
    breach_date: exp.breach_date || "N/A",
    discovered_at: exp.discovered_at,
    source: exp.breach_sources?.name || "غير معروف",
  }));

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-semibold text-foreground">التسريبات</h1>
            <p className="text-sm text-muted-foreground mt-1">
              التسريبات المكتشفة من المصادر المراقبة
            </p>
          </div>
          <div className="flex items-center gap-3">
            <Button variant="outline" size="sm" onClick={fetchExposures} disabled={loading}>
              <RefreshCw className={`h-4 w-4 mr-2 ${loading ? "animate-spin" : ""}`} />
              تحديث
            </Button>
            <ExportDialog
              data={exportData}
              columns={[...exportColumns, "source"]}
              defaultTitle="تقرير التسريبات"
              trigger={
                <Button variant="outline" size="sm">
                  <Download className="h-4 w-4 mr-2" />
                  تصدير
                </Button>
              }
            />
          </div>
        </div>

        {/* Filters */}
        <div className="glass-panel p-4 rounded-xl">
          <div className="flex items-center gap-4 flex-wrap">
            <div className="relative flex-1 min-w-[200px] max-w-md">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="بحث في التسريبات..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10 bg-background/50"
              />
            </div>
            <Select value={riskFilter} onValueChange={setRiskFilter}>
              <SelectTrigger className="w-40 bg-background/50">
                <SelectValue placeholder="مستوى الخطر" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">جميع المستويات</SelectItem>
                <SelectItem value="critical">حرج</SelectItem>
                <SelectItem value="high">عالي</SelectItem>
                <SelectItem value="medium">متوسط</SelectItem>
                <SelectItem value="low">منخفض</SelectItem>
              </SelectContent>
            </Select>
            <Select value={typeFilter} onValueChange={setTypeFilter}>
              <SelectTrigger className="w-40 bg-background/50">
                <SelectValue placeholder="نوع البيانات" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">جميع الأنواع</SelectItem>
                <SelectItem value="email">بريد إلكتروني</SelectItem>
                <SelectItem value="username">اسم مستخدم</SelectItem>
                <SelectItem value="phone">هاتف</SelectItem>
                <SelectItem value="password_hash">كلمة مرور</SelectItem>
                <SelectItem value="ip_address">عنوان IP</SelectItem>
                <SelectItem value="financial">مالي</SelectItem>
                <SelectItem value="personal_info">معلومات شخصية</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-4 gap-4">
          {(["critical", "high", "medium", "low"] as const).map((level) => {
            const count = exposures.filter(e => e.risk_level === level).length;
            const filteredCount = filteredExposures.filter(e => e.risk_level === level).length;
            const labels: Record<RiskLevel, string> = {
              critical: "حرج",
              high: "عالي",
              medium: "متوسط",
              low: "منخفض"
            };
            return (
              <div key={level} className="glass-panel p-4 rounded-xl hover:border-primary/30 transition-colors cursor-pointer" onClick={() => setRiskFilter(riskFilter === level ? "all" : level)}>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">{labels[level]}</span>
                  <Badge className={getRiskBadge(level)}>
                    {riskFilter === "all" ? count : filteredCount}
                  </Badge>
                </div>
              </div>
            );
          })}
        </div>

        {/* Results summary */}
        <div className="text-sm text-muted-foreground">
          عرض <span className="text-foreground font-medium">{filteredExposures.length}</span> من أصل <span className="text-foreground font-medium">{exposures.length}</span> تسريب
        </div>

        {/* Exposures List */}
        <div className="glass-panel rounded-xl overflow-hidden">
          {loading ? (
            <div className="p-8 text-center text-muted-foreground flex items-center justify-center gap-2">
              <Loader2 className="h-5 w-5 animate-spin" />
              جاري تحميل التسريبات...
            </div>
          ) : filteredExposures.length === 0 ? (
            <div className="p-8 text-center">
              <Database className="h-12 w-12 text-muted-foreground/50 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-foreground mb-1">لا توجد تسريبات</h3>
              <p className="text-sm text-muted-foreground">
                ستظهر التسريبات هنا عند اكتشافها من المصادر المراقبة
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-border/50 bg-muted/30">
                    <th className="text-right p-4 text-xs font-medium text-muted-foreground uppercase">النوع</th>
                    <th className="text-right p-4 text-xs font-medium text-muted-foreground uppercase">المعرف</th>
                    <th className="text-right p-4 text-xs font-medium text-muted-foreground uppercase">المصدر</th>
                    <th className="text-right p-4 text-xs font-medium text-muted-foreground uppercase">الخطورة</th>
                    <th className="text-right p-4 text-xs font-medium text-muted-foreground uppercase">كلمة مرور</th>
                    <th className="text-right p-4 text-xs font-medium text-muted-foreground uppercase">تاريخ الاكتشاف</th>
                    <th className="text-right p-4 text-xs font-medium text-muted-foreground uppercase">إجراءات</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredExposures.map((exposure) => (
                    <tr key={exposure.id} className="border-b border-border/30 hover:bg-muted/20 transition-colors">
                      <td className="p-4">
                        <div className="flex items-center gap-2">
                          <div className="h-8 w-8 rounded-lg bg-primary/10 flex items-center justify-center text-primary">
                            {getTypeIcon(exposure.identifier_type)}
                          </div>
                          <span className="text-sm text-foreground capitalize">
                            {exposure.identifier_type.replace("_", " ")}
                          </span>
                        </div>
                      </td>
                      <td className="p-4">
                        <code className="text-sm font-mono text-foreground/80">
                          {exposure.identifier_masked}
                        </code>
                      </td>
                      <td className="p-4 text-sm text-muted-foreground">
                        {exposure.breach_sources?.name || "غير معروف"}
                      </td>
                      <td className="p-4">
                        <Badge className={getRiskBadge(exposure.risk_level)}>
                          {exposure.risk_level}
                        </Badge>
                      </td>
                      <td className="p-4">
                        {exposure.has_password_hash ? (
                          <span className="text-xs px-2 py-1 rounded bg-risk-high/10 text-risk-high">
                            {exposure.hash_type || "مكتشف"}
                          </span>
                        ) : (
                          <span className="text-xs text-muted-foreground">لا</span>
                        )}
                      </td>
                      <td className="p-4 text-sm text-muted-foreground">
                        {format(new Date(exposure.discovered_at), "yyyy/MM/dd")}
                      </td>
                      <td className="p-4">
                        <Button 
                          variant="ghost" 
                          size="icon" 
                          className="h-8 w-8"
                          onClick={() => {
                            setSelectedExposure(exposure);
                            setDetailsOpen(true);
                          }}
                        >
                          <Eye className="h-4 w-4" />
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {/* Details Dialog */}
      <Dialog open={detailsOpen} onOpenChange={setDetailsOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>تفاصيل التسريب</DialogTitle>
            <DialogDescription>
              معلومات تفصيلية عن التسريب المكتشف
            </DialogDescription>
          </DialogHeader>
          
          {selectedExposure && (
            <div className="space-y-4 py-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <span className="text-xs text-muted-foreground">النوع</span>
                  <p className="text-sm font-medium capitalize">{selectedExposure.identifier_type.replace("_", " ")}</p>
                </div>
                <div className="space-y-1">
                  <span className="text-xs text-muted-foreground">مستوى الخطورة</span>
                  <Badge className={getRiskBadge(selectedExposure.risk_level)}>
                    {selectedExposure.risk_level}
                  </Badge>
                </div>
                <div className="space-y-1">
                  <span className="text-xs text-muted-foreground">المعرف</span>
                  <code className="text-sm font-mono block">{selectedExposure.identifier_masked}</code>
                </div>
                <div className="space-y-1">
                  <span className="text-xs text-muted-foreground">المصدر</span>
                  <p className="text-sm">{selectedExposure.breach_sources?.name || "غير معروف"}</p>
                </div>
                <div className="space-y-1">
                  <span className="text-xs text-muted-foreground">تاريخ الاكتشاف</span>
                  <p className="text-sm">{format(new Date(selectedExposure.discovered_at), "yyyy/MM/dd HH:mm")}</p>
                </div>
                <div className="space-y-1">
                  <span className="text-xs text-muted-foreground">تاريخ التسريب</span>
                  <p className="text-sm">{selectedExposure.breach_date ? format(new Date(selectedExposure.breach_date), "yyyy/MM/dd") : "غير معروف"}</p>
                </div>
              </div>
              
              {selectedExposure.has_password_hash && (
                <div className="p-3 bg-risk-high/10 rounded-lg">
                  <div className="flex items-center gap-2 text-risk-high">
                    <Shield className="h-4 w-4" />
                    <span className="text-sm font-medium">تحذير: تم اكتشاف كلمة مرور مسربة</span>
                  </div>
                  {selectedExposure.hash_type && (
                    <p className="text-xs text-muted-foreground mt-1">
                      نوع التشفير: {selectedExposure.hash_type}
                    </p>
                  )}
                </div>
              )}
              
              {selectedExposure.metadata && Object.keys(selectedExposure.metadata).length > 0 && (
                <div className="space-y-2">
                  <span className="text-xs text-muted-foreground">بيانات إضافية</span>
                  <pre className="text-xs bg-muted/50 p-3 rounded-lg overflow-auto max-h-32">
                    {JSON.stringify(selectedExposure.metadata, null, 2)}
                  </pre>
                </div>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>
    </DashboardLayout>
  );
}
