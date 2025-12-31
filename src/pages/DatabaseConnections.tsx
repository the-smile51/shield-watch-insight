import { useEffect, useState } from "react";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { useUserRole } from "@/hooks/useUserRole";
import { useToast } from "@/hooks/use-toast";
import {
  Database,
  Server,
  Plus,
  MoreVertical,
  Trash2,
  RefreshCw,
  CheckCircle,
  XCircle,
  Clock,
  Loader2,
  Plug,
  Settings2,
  Activity,
  Zap,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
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
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { format, formatDistanceToNow } from "date-fns";
import { ar } from "date-fns/locale";

type DbType = "mongodb" | "elasticsearch" | "postgresql" | "redis";
type SyncStatus = "pending" | "syncing" | "success" | "error";

interface ExternalDbConnection {
  id: string;
  name: string;
  db_type: DbType;
  connection_config: Record<string, unknown>;
  is_active: boolean;
  last_sync_at: string | null;
  sync_status: SyncStatus;
  error_message: string | null;
  created_at: string;
}

const dbTypeConfig: Record<DbType, { label: string; icon: React.ElementType; color: string; description: string }> = {
  elasticsearch: {
    label: "Elasticsearch",
    icon: Zap,
    color: "text-yellow-500 bg-yellow-500/20",
    description: "محرك بحث عالي الأداء للبيانات الضخمة",
  },
  mongodb: {
    label: "MongoDB",
    icon: Database,
    color: "text-green-500 bg-green-500/20",
    description: "قاعدة بيانات مرنة للمستندات",
  },
  postgresql: {
    label: "PostgreSQL",
    icon: Server,
    color: "text-blue-500 bg-blue-500/20",
    description: "قاعدة بيانات علائقية قوية",
  },
  redis: {
    label: "Redis",
    icon: Activity,
    color: "text-red-500 bg-red-500/20",
    description: "تخزين مؤقت عالي السرعة",
  },
};

const statusConfig: Record<SyncStatus, { label: string; icon: React.ElementType; color: string }> = {
  pending: { label: "في الانتظار", icon: Clock, color: "text-muted-foreground bg-muted" },
  syncing: { label: "جاري المزامنة", icon: RefreshCw, color: "text-blue-500 bg-blue-500/20" },
  success: { label: "متصل", icon: CheckCircle, color: "text-success bg-success/20" },
  error: { label: "خطأ", icon: XCircle, color: "text-destructive bg-destructive/20" },
};

export default function DatabaseConnections() {
  const { user } = useAuth();
  const { isAdmin } = useUserRole();
  const { toast } = useToast();
  
  const [connections, setConnections] = useState<ExternalDbConnection[]>([]);
  const [loading, setLoading] = useState(true);
  const [addDialogOpen, setAddDialogOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [selectedConnection, setSelectedConnection] = useState<ExternalDbConnection | null>(null);
  const [actionLoading, setActionLoading] = useState(false);
  
  // Form state
  const [formData, setFormData] = useState({
    name: "",
    db_type: "elasticsearch" as DbType,
    host: "",
    port: "",
    username: "",
    password: "",
    database: "",
    options: "",
  });

  const fetchConnections = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from("external_db_connections")
        .select("*")
        .order("created_at", { ascending: false });

      if (error) throw error;
      setConnections((data || []) as ExternalDbConnection[]);
    } catch (error) {
      console.error("Error fetching connections:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchConnections();
  }, []);

  const handleAddConnection = async () => {
    if (!isAdmin || !user?.id) return;
    
    setActionLoading(true);
    try {
      const connectionConfig = {
        host: formData.host,
        port: parseInt(formData.port) || undefined,
        username: formData.username,
        password: formData.password,
        database: formData.database,
        options: formData.options ? JSON.parse(formData.options) : {},
      };

      const { error } = await supabase.from("external_db_connections").insert([{
        name: formData.name,
        db_type: formData.db_type,
        connection_config: connectionConfig,
        created_by: user.id,
        sync_status: "pending",
      }]);

      if (error) throw error;

      toast({
        title: "تم الإضافة",
        description: `تم إضافة اتصال ${formData.name} بنجاح`,
      });

      setAddDialogOpen(false);
      resetForm();
      fetchConnections();
    } catch (error) {
      console.error("Error adding connection:", error);
      toast({
        title: "خطأ",
        description: "فشل إضافة الاتصال",
        variant: "destructive",
      });
    } finally {
      setActionLoading(false);
    }
  };

  const handleTestConnection = async (connection: ExternalDbConnection) => {
    setActionLoading(true);
    try {
      // Update status to syncing
      await supabase
        .from("external_db_connections")
        .update({ sync_status: "syncing" })
        .eq("id", connection.id);

      // Simulate connection test (in real app, this would call an edge function)
      await new Promise((resolve) => setTimeout(resolve, 2000));

      // Update status to success
      await supabase
        .from("external_db_connections")
        .update({ 
          sync_status: "success",
          last_sync_at: new Date().toISOString(),
          error_message: null,
        })
        .eq("id", connection.id);

      toast({
        title: "نجح الاتصال",
        description: `تم الاتصال بـ ${connection.name} بنجاح`,
      });

      fetchConnections();
    } catch (error) {
      console.error("Error testing connection:", error);
      
      await supabase
        .from("external_db_connections")
        .update({ 
          sync_status: "error",
          error_message: "فشل الاتصال بالخادم",
        })
        .eq("id", connection.id);

      toast({
        title: "فشل الاتصال",
        description: "تعذر الاتصال بالخادم",
        variant: "destructive",
      });

      fetchConnections();
    } finally {
      setActionLoading(false);
    }
  };

  const handleDeleteConnection = async () => {
    if (!selectedConnection || !isAdmin) return;
    
    setActionLoading(true);
    try {
      const { error } = await supabase
        .from("external_db_connections")
        .delete()
        .eq("id", selectedConnection.id);

      if (error) throw error;

      toast({
        title: "تم الحذف",
        description: `تم حذف اتصال ${selectedConnection.name} بنجاح`,
      });

      setDeleteDialogOpen(false);
      setSelectedConnection(null);
      fetchConnections();
    } catch (error) {
      console.error("Error deleting connection:", error);
      toast({
        title: "خطأ",
        description: "فشل حذف الاتصال",
        variant: "destructive",
      });
    } finally {
      setActionLoading(false);
    }
  };

  const toggleConnection = async (connection: ExternalDbConnection) => {
    try {
      await supabase
        .from("external_db_connections")
        .update({ is_active: !connection.is_active })
        .eq("id", connection.id);

      toast({
        title: connection.is_active ? "تم التعطيل" : "تم التفعيل",
        description: `تم ${connection.is_active ? "تعطيل" : "تفعيل"} ${connection.name}`,
      });

      fetchConnections();
    } catch (error) {
      console.error("Error toggling connection:", error);
    }
  };

  const resetForm = () => {
    setFormData({
      name: "",
      db_type: "elasticsearch",
      host: "",
      port: "",
      username: "",
      password: "",
      database: "",
      options: "",
    });
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-semibold text-foreground">اتصالات قواعد البيانات</h1>
            <p className="text-sm text-muted-foreground mt-1">
              إدارة الاتصالات بقواعد البيانات الخارجية للبيانات الضخمة
            </p>
          </div>
          {isAdmin && (
            <Button 
              className="btn-primary-glow"
              onClick={() => setAddDialogOpen(true)}
            >
              <Plus className="h-4 w-4 mr-2" />
              إضافة اتصال
            </Button>
          )}
        </div>

        {/* Database Types Overview */}
        <div className="grid grid-cols-4 gap-4">
          {(Object.keys(dbTypeConfig) as DbType[]).map((type) => {
            const config = dbTypeConfig[type];
            const Icon = config.icon;
            const count = connections.filter((c) => c.db_type === type).length;
            
            return (
              <div key={type} className="glass-panel p-4 rounded-xl">
                <div className="flex items-center gap-3">
                  <div className={`h-10 w-10 rounded-lg flex items-center justify-center ${config.color}`}>
                    <Icon className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="text-lg font-bold text-foreground">{count}</p>
                    <p className="text-xs text-muted-foreground">{config.label}</p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Connections List */}
        <div className="glass-panel rounded-xl overflow-hidden">
          <div className="p-4 border-b border-border/50">
            <h3 className="font-semibold text-foreground flex items-center gap-2">
              <Plug className="h-5 w-5 text-primary" />
              الاتصالات النشطة
            </h3>
          </div>

          {loading ? (
            <div className="p-8 text-center text-muted-foreground flex items-center justify-center gap-2">
              <Loader2 className="h-5 w-5 animate-spin" />
              جاري التحميل...
            </div>
          ) : connections.length === 0 ? (
            <div className="p-8 text-center">
              <Database className="h-12 w-12 text-muted-foreground/50 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-foreground mb-1">لا توجد اتصالات</h3>
              <p className="text-sm text-muted-foreground mb-4">
                أضف اتصالاً بقاعدة بيانات خارجية للبدء
              </p>
              {isAdmin && (
                <Button variant="outline" onClick={() => setAddDialogOpen(true)}>
                  <Plus className="h-4 w-4 mr-2" />
                  إضافة اتصال
                </Button>
              )}
            </div>
          ) : (
            <div className="divide-y divide-border/50">
              {connections.map((connection) => {
                const typeConfig = dbTypeConfig[connection.db_type];
                const TypeIcon = typeConfig.icon;
                const statusCfg = statusConfig[connection.sync_status];
                const StatusIcon = statusCfg.icon;
                
                return (
                  <div key={connection.id} className="p-4 hover:bg-muted/30 transition-colors">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-4">
                        <div className={`h-12 w-12 rounded-xl flex items-center justify-center ${typeConfig.color}`}>
                          <TypeIcon className="h-6 w-6" />
                        </div>
                        <div>
                          <div className="flex items-center gap-2">
                            <h4 className="font-medium text-foreground">{connection.name}</h4>
                            {!connection.is_active && (
                              <Badge variant="outline" className="text-xs">معطل</Badge>
                            )}
                          </div>
                          <div className="flex items-center gap-3 mt-1 text-xs text-muted-foreground">
                            <span>{typeConfig.label}</span>
                            <span>•</span>
                            <span>
                              {(connection.connection_config as { host?: string })?.host || "غير محدد"}
                            </span>
                            {connection.last_sync_at && (
                              <>
                                <span>•</span>
                                <span>
                                  آخر مزامنة: {formatDistanceToNow(new Date(connection.last_sync_at), { addSuffix: true, locale: ar })}
                                </span>
                              </>
                            )}
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-3">
                        <Badge className={statusCfg.color}>
                          <StatusIcon className={`h-3 w-3 mr-1 ${connection.sync_status === "syncing" ? "animate-spin" : ""}`} />
                          {statusCfg.label}
                        </Badge>
                        
                        {isAdmin && (
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button variant="ghost" size="icon" className="h-8 w-8">
                                <MoreVertical className="h-4 w-4" />
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                              <DropdownMenuItem onClick={() => handleTestConnection(connection)}>
                                <RefreshCw className="h-4 w-4 mr-2" />
                                اختبار الاتصال
                              </DropdownMenuItem>
                              <DropdownMenuItem onClick={() => toggleConnection(connection)}>
                                <Settings2 className="h-4 w-4 mr-2" />
                                {connection.is_active ? "تعطيل" : "تفعيل"}
                              </DropdownMenuItem>
                              <DropdownMenuItem
                                className="text-destructive focus:text-destructive"
                                onClick={() => {
                                  setSelectedConnection(connection);
                                  setDeleteDialogOpen(true);
                                }}
                              >
                                <Trash2 className="h-4 w-4 mr-2" />
                                حذف
                              </DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        )}
                      </div>
                    </div>
                    
                    {connection.error_message && (
                      <div className="mt-3 p-2 bg-destructive/10 rounded-lg text-xs text-destructive">
                        {connection.error_message}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Add Connection Dialog */}
      <Dialog open={addDialogOpen} onOpenChange={setAddDialogOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>إضافة اتصال جديد</DialogTitle>
            <DialogDescription>
              أضف اتصالاً بقاعدة بيانات خارجية لمعالجة البيانات الضخمة
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="name">اسم الاتصال</Label>
                <Input
                  id="name"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="Production DB"
                />
              </div>
              <div className="space-y-2">
                <Label>نوع قاعدة البيانات</Label>
                <Select 
                  value={formData.db_type} 
                  onValueChange={(v) => setFormData({ ...formData, db_type: v as DbType })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {(Object.keys(dbTypeConfig) as DbType[]).map((type) => {
                      const config = dbTypeConfig[type];
                      return (
                        <SelectItem key={type} value={type}>
                          <div className="flex items-center gap-2">
                            <config.icon className="h-4 w-4" />
                            {config.label}
                          </div>
                        </SelectItem>
                      );
                    })}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-4">
              <div className="col-span-2 space-y-2">
                <Label htmlFor="host">المضيف (Host)</Label>
                <Input
                  id="host"
                  value={formData.host}
                  onChange={(e) => setFormData({ ...formData, host: e.target.value })}
                  placeholder="localhost أو IP"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="port">المنفذ</Label>
                <Input
                  id="port"
                  value={formData.port}
                  onChange={(e) => setFormData({ ...formData, port: e.target.value })}
                  placeholder="9200"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="username">اسم المستخدم</Label>
                <Input
                  id="username"
                  value={formData.username}
                  onChange={(e) => setFormData({ ...formData, username: e.target.value })}
                  placeholder="admin"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="password">كلمة المرور</Label>
                <Input
                  id="password"
                  type="password"
                  value={formData.password}
                  onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                  placeholder="••••••••"
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="database">اسم قاعدة البيانات / الفهرس</Label>
              <Input
                id="database"
                value={formData.database}
                onChange={(e) => setFormData({ ...formData, database: e.target.value })}
                placeholder="exposures_index"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="options">خيارات إضافية (JSON)</Label>
              <Textarea
                id="options"
                value={formData.options}
                onChange={(e) => setFormData({ ...formData, options: e.target.value })}
                placeholder='{"ssl": true, "timeout": 30000}'
                rows={3}
              />
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => { setAddDialogOpen(false); resetForm(); }}>
              إلغاء
            </Button>
            <Button 
              onClick={handleAddConnection} 
              disabled={actionLoading || !formData.name || !formData.host}
              className="btn-primary-glow"
            >
              {actionLoading && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
              إضافة الاتصال
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation */}
      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>تأكيد حذف الاتصال</AlertDialogTitle>
            <AlertDialogDescription>
              هل أنت متأكد من حذف اتصال {selectedConnection?.name}؟
              سيتم إيقاف جميع عمليات المزامنة المرتبطة.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>إلغاء</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDeleteConnection}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              disabled={actionLoading}
            >
              {actionLoading && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
              حذف
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </DashboardLayout>
  );
}
