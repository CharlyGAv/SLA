import { type SLAHealthStatus } from "@shared/schema";
import { getSLAStatusColor, getSLAStatusBgColor, getSLAStatusLabel } from "@/lib/sla-utils";
import { Badge } from "@/components/ui/badge";

interface StatusBadgeProps {
  status: SLAHealthStatus;
  showLabel?: boolean;
  size?: 'sm' | 'md';
}

export function StatusBadge({ status, showLabel = true, size = 'md' }: StatusBadgeProps) {
  const label = getSLAStatusLabel(status);
  const bgColor = getSLAStatusBgColor(status);
  
  if (!showLabel) {
    return (
      <div className="flex items-center gap-2">
        <div className={`h-3 w-3 rounded-full ${bgColor}`} aria-label={label} />
      </div>
    );
  }
  
  return (
    <Badge 
      variant="outline" 
      className={`${getSLAStatusColor(status)} border-current gap-2 ${size === 'sm' ? 'text-xs' : 'text-sm'}`}
      data-testid={`badge-status-${status.toLowerCase()}`}
    >
      <div className={`h-2 w-2 rounded-full ${bgColor}`} />
      {label}
    </Badge>
  );
}
