import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { FileText, Download, Calendar, Filter } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function Reports() {
  const reportTypes = [
    {
      title: "Executive Summary",
      description: "High-level overview of exposure risks and trends",
      format: "PDF",
    },
    {
      title: "Detailed Exposure Report",
      description: "Comprehensive list of all detected exposures",
      format: "CSV",
    },
    {
      title: "Compliance Audit",
      description: "GDPR, ISO 27001, SOC 2 compliance status",
      format: "PDF",
    },
    {
      title: "Risk Assessment",
      description: "Domain-by-domain risk analysis",
      format: "PDF",
    },
  ];

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-semibold text-foreground">Reports</h1>
            <p className="text-sm text-muted-foreground mt-1">
              Generate and export compliance-ready reports
            </p>
          </div>
          <div className="flex items-center gap-3">
            <Button variant="outline" size="sm">
              <Calendar className="h-4 w-4 mr-2" />
              Schedule
            </Button>
            <Button variant="outline" size="sm">
              <Filter className="h-4 w-4 mr-2" />
              Filters
            </Button>
          </div>
        </div>

        {/* Report Types */}
        <div className="grid grid-cols-2 gap-4">
          {reportTypes.map((report) => (
            <div key={report.title} className="glass-panel p-6 rounded-xl">
              <div className="flex items-start justify-between">
                <div className="flex items-start gap-4">
                  <div className="h-12 w-12 rounded-xl bg-primary/10 flex items-center justify-center">
                    <FileText className="h-6 w-6 text-primary" />
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold text-foreground">{report.title}</h3>
                    <p className="text-sm text-muted-foreground mt-1">{report.description}</p>
                    <span className="inline-block mt-2 text-xs px-2 py-1 rounded bg-muted text-muted-foreground">
                      {report.format}
                    </span>
                  </div>
                </div>
                <Button variant="outline" size="sm">
                  <Download className="h-4 w-4 mr-2" />
                  Generate
                </Button>
              </div>
            </div>
          ))}
        </div>

        {/* Recent Reports */}
        <div className="glass-panel rounded-xl">
          <div className="p-4 border-b border-border/50">
            <h3 className="text-lg font-semibold text-foreground">Recent Reports</h3>
          </div>
          <div className="p-8 text-center">
            <FileText className="h-12 w-12 text-muted-foreground/50 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-foreground mb-1">No reports generated yet</h3>
            <p className="text-sm text-muted-foreground">
              Generate a report above to see it listed here
            </p>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
