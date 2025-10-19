import { formatTimeRemaining, formatTimeElapsed } from "@/lib/sla-utils";
import { Clock } from "lucide-react";

interface TimeDisplayProps {
  remainingMinutes: number;
  elapsedMinutes: number;
  isOverdue: boolean;
}

export function TimeDisplay({ remainingMinutes, elapsedMinutes, isOverdue }: TimeDisplayProps) {
  return (
    <div className="flex flex-col gap-1">
      <div className={`text-sm font-semibold flex items-center gap-2 ${isOverdue ? 'text-chart-4' : 'text-foreground'}`}>
        <Clock className="h-4 w-4" />
        <span data-testid="text-time-remaining">{formatTimeRemaining(remainingMinutes)}</span>
      </div>
      <div className="text-xs text-muted-foreground" data-testid="text-time-elapsed">
        {formatTimeElapsed(elapsedMinutes)}
      </div>
    </div>
  );
}
