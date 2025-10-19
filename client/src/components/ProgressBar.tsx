import { type SLAHealthStatus } from "@shared/schema";
import { Progress } from "@/components/ui/progress";
import { getSLAStatusBgColor } from "@/lib/sla-utils";

interface ProgressBarProps {
  percentage: number;
  status: SLAHealthStatus;
  showPercentage?: boolean;
}

export function ProgressBar({ percentage, status, showPercentage = true }: ProgressBarProps) {
  const bgColor = getSLAStatusBgColor(status);
  const displayPercentage = Math.min(100, Math.round(percentage));
  
  return (
    <div className="flex items-center gap-3 w-full">
      <div className="flex-1 relative">
        <Progress 
          value={displayPercentage} 
          className="h-2 bg-muted"
          data-testid="progress-sla"
        />
        <div 
          className={`absolute top-0 left-0 h-full ${bgColor} rounded-full transition-all duration-300`}
          style={{ width: `${displayPercentage}%` }}
        />
      </div>
      {showPercentage && (
        <span className="text-xs font-medium text-muted-foreground w-10 text-right" data-testid="text-percentage">
          {displayPercentage}%
        </span>
      )}
    </div>
  );
}
