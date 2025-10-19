import { type EnhancedIncident, type SLAHealthStatus } from "@shared/schema";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { StatusBadge } from "./StatusBadge";
import { ProgressBar } from "./ProgressBar";
import { TimeDisplay } from "./TimeDisplay";
import { getSLATypeLabel } from "@/lib/sla-utils";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";

interface IncidentsTableProps {
  incidents: EnhancedIncident[];
  onIncidentClick?: (incident: EnhancedIncident) => void;
}

export function IncidentsTable({ incidents, onIncidentClick }: IncidentsTableProps) {
  if (incidents.length === 0) {
    return (
      <Card className="border-card-border" data-testid="empty-state">
        <div className="p-12 text-center">
          <div className="p-4 rounded-full bg-muted/50 w-16 h-16 mx-auto mb-4 flex items-center justify-center">
            <svg className="h-8 w-8 text-muted-foreground" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
          </div>
          <h3 className="text-lg font-semibold mb-2">No hay incidentes</h3>
          <p className="text-sm text-muted-foreground">
            {incidents.length === 0 ? 'Los filtros aplicados no muestran ningún incidente' : 'Carga un archivo Excel para comenzar a monitorear los SLA'}
          </p>
        </div>
      </Card>
    );
  }

  return (
    <Card className="border-card-border" data-testid="table-incidents">
      <div className="overflow-x-auto">
        <Table>
          <TableHeader>
            <TableRow className="bg-card hover:bg-card border-b border-card-border">
              <TableHead className="text-xs font-semibold uppercase tracking-wide">Estado</TableHead>
              <TableHead className="text-xs font-semibold uppercase tracking-wide">Número</TableHead>
              <TableHead className="text-xs font-semibold uppercase tracking-wide">REMSID</TableHead>
              <TableHead className="text-xs font-semibold uppercase tracking-wide">Tipo SLA</TableHead>
              <TableHead className="text-xs font-semibold uppercase tracking-wide">Progreso</TableHead>
              <TableHead className="text-xs font-semibold uppercase tracking-wide">Tiempo</TableHead>
              <TableHead className="text-xs font-semibold uppercase tracking-wide">Grupo</TableHead>
              <TableHead className="text-xs font-semibold uppercase tracking-wide">Status</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {incidents.map((incident) => (
              <TableRow
                key={incident.id}
                className="hover-elevate cursor-pointer transition-colors border-b border-border/50"
                onClick={() => onIncidentClick?.(incident)}
                data-testid={`row-incident-${incident.id}`}
              >
                <TableCell>
                  <StatusBadge status={incident.slaHealthStatus as SLAHealthStatus} showLabel={false} />
                </TableCell>
                <TableCell className="font-mono text-sm font-medium" data-testid={`text-incident-number-${incident.id}`}>
                  {incident.incidentNumber}
                </TableCell>
                <TableCell className="text-sm text-muted-foreground">
                  {incident.remsid}
                </TableCell>
                <TableCell>
                  <Badge variant="secondary" className="text-xs">
                    {getSLATypeLabel(incident.slaType as any)}
                    {incident.hasBuildFactory && <span className="ml-1">+BF</span>}
                  </Badge>
                </TableCell>
                <TableCell className="min-w-[200px]">
                  <ProgressBar 
                    percentage={incident.percentageConsumed} 
                    status={incident.slaHealthStatus as SLAHealthStatus}
                  />
                </TableCell>
                <TableCell className="min-w-[180px]">
                  <TimeDisplay
                    remainingMinutes={incident.timeRemainingMinutes}
                    elapsedMinutes={incident.timeConsumedMinutes}
                    isOverdue={incident.slaHealthStatus === 'OVERDUE'}
                  />
                </TableCell>
                <TableCell className="text-xs text-muted-foreground max-w-[200px] truncate" title={incident.resolverGroup || ''}>
                  {incident.resolverGroup || '-'}
                </TableCell>
                <TableCell>
                  <Badge variant="outline" className="text-xs">
                    {incident.status}
                  </Badge>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </Card>
  );
}
