import { type EnhancedIncident, type SLAHealthStatus } from "@shared/schema";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { StatusBadge } from "./StatusBadge";
import { ProgressBar } from "./ProgressBar";
import { TimeDisplay } from "./TimeDisplay";
import { Badge } from "@/components/ui/badge";
import { getSLATypeLabel } from "@/lib/sla-utils";
import { Calendar, Users, Clock, FileText } from "lucide-react";
import { format } from "date-fns";
import { es } from "date-fns/locale";

interface IncidentDetailsModalProps {
  incident: EnhancedIncident | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function IncidentDetailsModal({ incident, open, onOpenChange }: IncidentDetailsModalProps) {
  if (!incident) return null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto" data-testid="modal-incident-details">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-3 text-2xl">
            <span className="font-mono">{incident.incidentNumber}</span>
            <StatusBadge status={incident.slaHealthStatus as SLAHealthStatus} />
          </DialogTitle>
          <DialogDescription>
            Detalles completos del incidente y estado del SLA
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6 mt-4">
          {/* SLA Progress */}
          <div className="space-y-3">
            <h3 className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">
              Progreso SLA
            </h3>
            <ProgressBar 
              percentage={incident.percentageConsumed} 
              status={incident.slaHealthStatus as SLAHealthStatus}
            />
            <div className="grid grid-cols-2 gap-4 mt-4">
              <TimeDisplay
                remainingMinutes={incident.timeRemainingMinutes}
                elapsedMinutes={incident.timeConsumedMinutes}
                isOverdue={incident.slaHealthStatus === 'OVERDUE'}
              />
              <div className="flex flex-col gap-1">
                <div className="text-sm font-semibold flex items-center gap-2">
                  <FileText className="h-4 w-4" />
                  <span>Tipo SLA</span>
                </div>
                <div className="text-xs text-muted-foreground">
                  {getSLATypeLabel(incident.slaType as any)} - {incident.slaHours} horas
                  {incident.hasBuildFactory && <span className="ml-2 text-chart-3">(+BUILD FACTORY)</span>}
                </div>
              </div>
            </div>
          </div>

          {/* Basic Info */}
          <div className="space-y-3">
            <h3 className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">
              Información General
            </h3>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-xs text-muted-foreground mb-1">REMSID</p>
                <p className="text-sm font-medium">{incident.remsid}</p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground mb-1">Status</p>
                <Badge variant="outline" className="text-xs">{incident.status}</Badge>
              </div>
              <div>
                <p className="text-xs text-muted-foreground mb-1 flex items-center gap-1">
                  <Calendar className="h-3 w-3" />
                  Fecha Inicio
                </p>
                <p className="text-sm font-medium">
                  {format(new Date(incident.startTime), "PPpp", { locale: es })}
                </p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground mb-1 flex items-center gap-1">
                  <Users className="h-3 w-3" />
                  Grupo Resolutor
                </p>
                <p className="text-xs font-medium truncate" title={incident.resolverGroup || '-'}>
                  {incident.resolverGroup || '-'}
                </p>
              </div>
            </div>
          </div>

          {/* History Timeline */}
          {incident.historyParsed && incident.historyParsed.length > 0 && (
            <div className="space-y-3">
              <h3 className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">
                Histórico de Eventos
              </h3>
              <div className="space-y-2 max-h-[300px] overflow-y-auto pr-2">
                {incident.historyParsed.map((event, idx) => (
                  <div 
                    key={idx} 
                    className="flex gap-3 p-3 rounded-md bg-card border border-card-border hover-elevate"
                    data-testid={`history-event-${idx}`}
                  >
                    <div className="flex-shrink-0">
                      <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center">
                        <Clock className="h-4 w-4 text-primary" />
                      </div>
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2">
                        <p className="text-xs font-medium">{event.action}</p>
                        <p className="text-xs text-muted-foreground flex-shrink-0">
                          {format(new Date(event.timestamp), "dd/MM/yy HH:mm")}
                        </p>
                      </div>
                      <p className="text-xs text-muted-foreground mt-1 truncate" title={event.group}>
                        {event.group}
                      </p>
                      {event.details && (
                        <p className="text-xs text-muted-foreground mt-1">{event.details}</p>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
