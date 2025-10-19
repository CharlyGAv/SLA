import { Card, CardContent } from "@/components/ui/card";
import { LucideIcon } from "lucide-react";

interface StatsCardProps {
  title: string;
  value: number | string;
  icon: LucideIcon;
  trend?: number;
  color?: string;
  testId?: string;
}

export function StatsCard({ title, value, icon: Icon, trend, color = 'text-primary', testId }: StatsCardProps) {
  return (
    <Card className="border-card-border" data-testid={testId}>
      <CardContent className="p-6">
        <div className="flex items-center justify-between">
          <div className="flex-1">
            <p className="text-sm font-medium text-muted-foreground mb-2">{title}</p>
            <p className={`text-3xl font-bold ${color}`} data-testid={`${testId}-value`}>{value}</p>
            {trend !== undefined && (
              <p className={`text-xs mt-2 ${trend > 0 ? 'text-chart-4' : 'text-chart-1'}`}>
                {trend > 0 ? '↑' : '↓'} {Math.abs(trend)}% vs anterior
              </p>
            )}
          </div>
          <div className={`p-3 rounded-lg bg-card-border/50 ${color}`}>
            <Icon className="h-6 w-6" />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
