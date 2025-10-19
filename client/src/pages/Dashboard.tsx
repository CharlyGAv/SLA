import { useState, useMemo, useEffect } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { type EnhancedIncident, type IncidentFilters, type ExcelUploadResponse, type UploadStats, type SLAHealthStatus } from "@shared/schema";
import { StatsCard } from "@/components/StatsCard";
import { FileUploadZone } from "@/components/FileUploadZone";
import { IncidentsTable } from "@/components/IncidentsTable";
import { FilterPanel } from "@/components/FilterPanel";
import { IncidentDetailsModal } from "@/components/IncidentDetailsModal";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { 
  calculateTimeRemaining, 
  calculatePercentageConsumed, 
  getSLAHealthStatus 
} from "@/lib/sla-utils";
import { 
  AlertCircle, 
  CheckCircle, 
  Clock, 
  FileSpreadsheet, 
  Download,
  RefreshCw 
} from "lucide-react";

export default function Dashboard() {
  const [selectedIncident, setSelectedIncident] = useState<EnhancedIncident | null>(null);
  const [liveIncidents, setLiveIncidents] = useState<EnhancedIncident[]>([]);
  const [filters, setFilters] = useState<IncidentFilters>({
    status: [],
    slaType: [],
    slaHealthStatus: [],
    resolverGroup: [],
    searchQuery: '',
  });
  const { toast } = useToast();

  // Fetch incidents
  const { data: response, isLoading } = useQuery<ExcelUploadResponse>({
    queryKey: ['/api/incidents'],
    enabled: true,
  });

  // Initialize live incidents when data loads
  useEffect(() => {
    if (response?.incidents) {
      setLiveIncidents(response.incidents);
    }
  }, [response]);

  // Real-time updates: recalculate SLA status every minute
  useEffect(() => {
    if (!liveIncidents.length) return;

    const interval = setInterval(() => {
      setLiveIncidents(prev => 
        prev.map(incident => {
          const now = new Date();
          const startTime = new Date(incident.startTime);
          const elapsedMinutes = Math.floor((now.getTime() - startTime.getTime()) / (1000 * 60));
          
          const updatedIncident = {
            ...incident,
            timeConsumedMinutes: elapsedMinutes,
          };
          
          const remaining = calculateTimeRemaining(updatedIncident);
          const percentage = calculatePercentageConsumed(updatedIncident);
          const healthStatus = getSLAHealthStatus(percentage);
          
          return {
            ...updatedIncident,
            timeRemainingMinutes: remaining,
            percentageConsumed: percentage,
            slaHealthStatus: healthStatus,
          };
        })
      );
    }, 60000); // Update every minute

    return () => clearInterval(interval);
  }, [liveIncidents.length]);

  // Upload mutation
  const uploadMutation = useMutation({
    mutationFn: async (file: File) => {
      const formData = new FormData();
      formData.append('file', file);
      
      const response = await fetch('/api/upload', {
        method: 'POST',
        body: formData,
      });
      
      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'Error al procesar el archivo');
      }
      
      return response.json();
    },
    onSuccess: (data: ExcelUploadResponse) => {
      queryClient.setQueryData(['/api/incidents'], data);
      setLiveIncidents(data.incidents);
      toast({
        title: "Archivo procesado exitosamente",
        description: `Se cargaron ${data.incidents.length} incidentes`,
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Error al cargar archivo",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const handleFileSelect = (file: File) => {
    uploadMutation.mutate(file);
  };

  // Calculate live stats from current incidents
  const liveStats = useMemo((): UploadStats => {
    const stats: UploadStats = {
      totalIncidents: liveIncidents.length,
      onTrack: 0,
      atRisk: 0,
      overdue: 0,
      byType: {
        T1: 0,
        T2_METRO: 0,
        T2_INTERIOR: 0,
        T3: 0,
      },
    };
    
    for (const incident of liveIncidents) {
      // Count by health status (using live values)
      if (incident.slaHealthStatus === 'ON_TRACK') stats.onTrack++;
      else if (incident.slaHealthStatus === 'AT_RISK') stats.atRisk++;
      else if (incident.slaHealthStatus === 'OVERDUE') stats.overdue++;
      
      // Count by type
      const slaType = incident.slaType as keyof typeof stats.byType;
      if (slaType in stats.byType) {
        stats.byType[slaType]++;
      }
    }
    
    return stats;
  }, [liveIncidents]);

  // Filter incidents using live data
  const filteredIncidents = useMemo(() => {
    return liveIncidents.filter(incident => {
      // Status filter
      if (filters.status && filters.status.length > 0) {
        if (!filters.status.includes(incident.status as any)) return false;
      }
      
      // SLA Type filter
      if (filters.slaType && filters.slaType.length > 0) {
        if (!filters.slaType.includes(incident.slaType as any)) return false;
      }
      
      // SLA Health Status filter (using live health status)
      if (filters.slaHealthStatus && filters.slaHealthStatus.length > 0) {
        if (!filters.slaHealthStatus.includes(incident.slaHealthStatus as any)) return false;
      }
      
      // Resolver Group filter
      if (filters.resolverGroup && filters.resolverGroup.length > 0) {
        if (!incident.resolverGroup || !filters.resolverGroup.includes(incident.resolverGroup)) return false;
      }
      
      // Search query
      if (filters.searchQuery && filters.searchQuery.trim() !== '') {
        const query = filters.searchQuery.toLowerCase();
        const matchesNumber = incident.incidentNumber.toLowerCase().includes(query);
        const matchesRemsid = incident.remsid.toLowerCase().includes(query);
        if (!matchesNumber && !matchesRemsid) return false;
      }
      
      return true;
    });
  }, [liveIncidents, filters]);

  // Get unique resolver groups from live data
  const resolverGroups = useMemo(() => {
    const groups = new Set<string>();
    liveIncidents.forEach(inc => {
      if (inc.resolverGroup) groups.add(inc.resolverGroup);
    });
    return Array.from(groups).sort();
  }, [liveIncidents]);

  const handleRefresh = () => {
    queryClient.invalidateQueries({ queryKey: ['/api/incidents'] });
  };

  // Update selected incident if it's being viewed (to show live data in modal)
  useEffect(() => {
    if (selectedIncident) {
      const updated = liveIncidents.find(inc => inc.id === selectedIncident.id);
      if (updated) {
        setSelectedIncident(updated);
      }
    }
  }, [liveIncidents, selectedIncident?.id]);

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="sticky top-0 z-50 border-b border-border bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-primary/10">
              <Clock className="h-6 w-6 text-primary" />
            </div>
            <div>
              <h1 className="text-2xl font-semibold">Monitor SLA</h1>
              <p className="text-sm text-muted-foreground">Seguimiento en Tiempo Real</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Button
              variant="ghost"
              size="icon"
              onClick={handleRefresh}
              disabled={isLoading}
              data-testid="button-refresh"
            >
              <RefreshCw className={`h-4 w-4 ${isLoading ? 'animate-spin' : ''}`} />
            </Button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container max-w-7xl mx-auto px-4 py-8">
        <div className="space-y-8">
          {/* Stats Cards - using live stats */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <StatsCard
              title="Total Incidentes"
              value={liveStats.totalIncidents}
              icon={FileSpreadsheet}
              color="text-primary"
              testId="card-total"
            />
            <StatsCard
              title="En Tiempo"
              value={liveStats.onTrack}
              icon={CheckCircle}
              color="text-chart-1"
              testId="card-on-track"
            />
            <StatsCard
              title="En Riesgo"
              value={liveStats.atRisk}
              icon={AlertCircle}
              color="text-chart-3"
              testId="card-at-risk"
            />
            <StatsCard
              title="Vencidos"
              value={liveStats.overdue}
              icon={AlertCircle}
              color="text-chart-4"
              testId="card-overdue"
            />
          </div>

          {/* Upload Zone */}
          <FileUploadZone
            onFileSelect={handleFileSelect}
            isLoading={uploadMutation.isPending}
          />

          {/* Filters and Table */}
          {liveIncidents.length > 0 && (
            <div className="grid grid-cols-1 lg:grid-cols-[280px_1fr] gap-6">
              {/* Filters Sidebar */}
              <aside>
                <FilterPanel
                  filters={filters}
                  onFiltersChange={setFilters}
                  resolverGroups={resolverGroups}
                />
              </aside>

              {/* Incidents Table */}
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h2 className="text-lg font-medium">
                      Incidentes ({filteredIncidents.length})
                    </h2>
                    <p className="text-sm text-muted-foreground">
                      Monitoreo en tiempo real del estado de SLA
                    </p>
                  </div>
                </div>
                <IncidentsTable
                  incidents={filteredIncidents}
                  onIncidentClick={setSelectedIncident}
                />
              </div>
            </div>
          )}

          {/* Empty State - No data loaded */}
          {liveIncidents.length === 0 && !isLoading && (
            <div className="text-center py-12">
              <div className="inline-flex items-center justify-center p-4 rounded-full bg-muted/50 mb-4">
                <FileSpreadsheet className="h-12 w-12 text-muted-foreground" />
              </div>
              <h3 className="text-lg font-semibold mb-2">Bienvenido al Monitor SLA</h3>
              <p className="text-sm text-muted-foreground max-w-md mx-auto">
                Carga un archivo Excel con los incidentes para comenzar a monitorear 
                el cumplimiento de SLA en tiempo real con indicadores visuales claros.
              </p>
            </div>
          )}
        </div>
      </main>

      {/* Incident Details Modal */}
      <IncidentDetailsModal
        incident={selectedIncident}
        open={!!selectedIncident}
        onOpenChange={(open) => !open && setSelectedIncident(null)}
      />
    </div>
  );
}
