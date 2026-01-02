import { useEffect, useState } from "react";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { supabase } from "@/integrations/supabase/client";
import { Activity as ActivityIcon, User, Search, Filter, Download, RefreshCw, Loader2, Eye, Clock, Calendar } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { format, formatDistanceToNow } from "date-fns";
import { ar } from "date-fns/locale";
import { Badge } from "@/components/ui/badge";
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

interface ActivityLog {
  id: string;
  user_id: string | null;
  action: string;
  resource_type: string | null;
  resource_id: string | null;
  ip_address: string | null;
  user_agent: string | null;
  details: Record<string, unknown>;
  created_at: string;
}

export default function Activity() {
  const [logs, setLogs] = useState<ActivityLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [actionFilter, setActionFilter] = useState("all");
  const [selectedLog, setSelectedLog] = useState<ActivityLog | null>(null);
  const [detailsOpen, setDetailsOpen] = useState(false);

  const fetchLogs = async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from("activity_logs")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(500);

    if (!error && data) {
      setLogs(data as ActivityLog[]);
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchLogs();
    
    // Subscribe to realtime updates
    const channel = supabase
      .channel('activity-logs-changes')
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'activity_logs'
        },
        (payload) => {
          setLogs(prev => [payload.new as ActivityLog, ...prev]);
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  const filteredLogs = logs.filter(log => {
    const matchesSearch = 
      log.action.toLowerCase().includes(searchTerm.toLowerCase()) ||
      log.resource_type?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      log.ip_address?.includes(searchTerm);
    
    const matchesAction = actionFilter === "all" || log.action.includes(actionFilter);
    
    return matchesSearch && matchesAction;
  });

  const getActionColor = (action: string) => {
    if (action.includes("create") || action.includes("add") || action.includes("insert")) 
      return "bg-success/20 text-success border-success/30";
    if (action.includes("delete") || action.includes("remove")) 
      return "bg-destructive/20 text-destructive border-destructive/30";
    if (action.includes("update") || action.includes("edit")) 
      return "bg-warning/20 text-warning border-warning/30";
    if (action.includes("login") || action.includes("auth") || action.includes("sign")) 
      return "bg-primary/20 text-primary border-primary/30";
    return "bg-muted text-muted-foreground border-border";
  };

  const uniqueActions = Array.from(new Set(logs.map(l => l.action)));

  const exportData = filteredLogs.map(log => ({
    id: log.id,
    action: log.action,
    resource_type: log.resource_type || "N/A",
    resource_id: log.resource_id || "N/A",
    ip_address: log.ip_address || "N/A",
    created_at: log.created_at,
  }));

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-semibold text-foreground">سجل النشاط</h1>
            <p className="text-sm text-muted-foreground mt-1">
              سجل تدقيق غير قابل للتغيير لجميع أنشطة المنصة
            </p>
          </div>
          <div className="flex items-center gap-3">
            <Button variant="outline" size="sm" onClick={fetchLogs} disabled={loading}>
              <RefreshCw className={`h-4 w-4 mr-2 ${loading ? "animate-spin" : ""}`} />
              تحديث
            </Button>
            <ExportDialog
              data={exportData}
              columns={["id", "action", "resource_type", "resource_id", "ip_address", "created_at"]}
              defaultTitle="سجل النشاط"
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
                placeholder="بحث في السجلات..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10 bg-background/50"
              />
            </div>
            <Select value={actionFilter} onValueChange={setActionFilter}>
              <SelectTrigger className="w-48 bg-background/50">
                <Filter className="h-4 w-4 mr-2" />
                <SelectValue placeholder="نوع الإجراء" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">جميع الإجراءات</SelectItem>
                <SelectItem value="create">إنشاء</SelectItem>
                <SelectItem value="update">تحديث</SelectItem>
                <SelectItem value="delete">حذف</SelectItem>
                <SelectItem value="login">تسجيل دخول</SelectItem>
                <SelectItem value="search">بحث</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* Stats */}
        <div className="flex items-center gap-4 text-sm text-muted-foreground">
          <span>
            عرض <span className="text-foreground font-medium">{filteredLogs.length}</span> من أصل <span className="text-foreground font-medium">{logs.length}</span> سجل
          </span>
        </div>

        {/* Activity List */}
        <div className="glass-panel rounded-xl overflow-hidden">
          {loading ? (
            <div className="p-8 text-center text-muted-foreground flex items-center justify-center gap-2">
              <Loader2 className="h-5 w-5 animate-spin" />
              جاري تحميل السجلات...
            </div>
          ) : filteredLogs.length === 0 ? (
            <div className="p-8 text-center">
              <ActivityIcon className="h-12 w-12 text-muted-foreground/50 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-foreground mb-1">لا توجد سجلات</h3>
              <p className="text-sm text-muted-foreground">
                ستظهر الأنشطة هنا عند تفاعل المستخدمين مع المنصة
              </p>
            </div>
          ) : (
            <div className="divide-y divide-border/50">
              {filteredLogs.map((log) => (
                <div 
                  key={log.id} 
                  className="p-4 hover:bg-muted/30 transition-colors cursor-pointer"
                  onClick={() => {
                    setSelectedLog(log);
                    setDetailsOpen(true);
                  }}
                >
                  <div className="flex items-start justify-between">
                    <div className="flex items-start gap-4">
                      <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
                        <User className="h-5 w-5 text-primary" />
                      </div>
                      <div>
                        <div className="flex items-center gap-2 flex-wrap">
                          <Badge className={getActionColor(log.action)}>
                            {log.action}
                          </Badge>
                          {log.resource_type && (
                            <span className="text-xs px-2 py-0.5 rounded-full bg-muted text-muted-foreground">
                              {log.resource_type}
                            </span>
                          )}
                        </div>
                        <div className="flex items-center gap-3 mt-2 text-xs text-muted-foreground">
                          {log.ip_address && (
                            <span className="font-mono">{log.ip_address}</span>
                          )}
                          {log.resource_id && (
                            <>
                              <span>•</span>
                              <span>ID: {log.resource_id.slice(0, 8)}...</span>
                            </>
                          )}
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 text-xs text-muted-foreground">
                      <Clock className="h-3 w-3" />
                      <span title={format(new Date(log.created_at), "yyyy/MM/dd HH:mm:ss")}>
                        {formatDistanceToNow(new Date(log.created_at), { addSuffix: true, locale: ar })}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Details Dialog */}
      <Dialog open={detailsOpen} onOpenChange={setDetailsOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>تفاصيل النشاط</DialogTitle>
            <DialogDescription>
              معلومات تفصيلية عن هذا الإجراء
            </DialogDescription>
          </DialogHeader>
          
          {selectedLog && (
            <div className="space-y-4 py-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <span className="text-xs text-muted-foreground">الإجراء</span>
                  <Badge className={getActionColor(selectedLog.action)}>
                    {selectedLog.action}
                  </Badge>
                </div>
                <div className="space-y-1">
                  <span className="text-xs text-muted-foreground">نوع المورد</span>
                  <p className="text-sm">{selectedLog.resource_type || "غير محدد"}</p>
                </div>
                <div className="space-y-1">
                  <span className="text-xs text-muted-foreground">معرف المورد</span>
                  <code className="text-xs font-mono block">{selectedLog.resource_id || "غير متوفر"}</code>
                </div>
                <div className="space-y-1">
                  <span className="text-xs text-muted-foreground">عنوان IP</span>
                  <code className="text-xs font-mono block">{selectedLog.ip_address || "غير متوفر"}</code>
                </div>
                <div className="col-span-2 space-y-1">
                  <span className="text-xs text-muted-foreground">التاريخ والوقت</span>
                  <p className="text-sm">{format(new Date(selectedLog.created_at), "yyyy/MM/dd HH:mm:ss")}</p>
                </div>
              </div>
              
              {selectedLog.user_agent && (
                <div className="space-y-1">
                  <span className="text-xs text-muted-foreground">المتصفح</span>
                  <p className="text-xs text-muted-foreground bg-muted/50 p-2 rounded">
                    {selectedLog.user_agent}
                  </p>
                </div>
              )}
              
              {selectedLog.details && Object.keys(selectedLog.details).length > 0 && (
                <div className="space-y-2">
                  <span className="text-xs text-muted-foreground">تفاصيل إضافية</span>
                  <pre className="text-xs bg-muted/50 p-3 rounded-lg overflow-auto max-h-32">
                    {JSON.stringify(selectedLog.details, null, 2)}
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
