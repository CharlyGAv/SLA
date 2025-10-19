import { type IncidentFilters, slaTypes, slaHealthStatuses, incidentStatuses } from "@shared/schema";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Search, X } from "lucide-react";
import { getSLATypeLabel, getSLAStatusLabel } from "@/lib/sla-utils";

interface FilterPanelProps {
  filters: IncidentFilters;
  onFiltersChange: (filters: IncidentFilters) => void;
  resolverGroups: string[];
}

export function FilterPanel({ filters, onFiltersChange, resolverGroups }: FilterPanelProps) {
  const handleStatusToggle = (status: string, checked: boolean) => {
    const current = filters.slaHealthStatus || [];
    const updated = checked 
      ? [...current, status as any]
      : current.filter(s => s !== status);
    onFiltersChange({ ...filters, slaHealthStatus: updated });
  };

  const handleTypeToggle = (type: string, checked: boolean) => {
    const current = filters.slaType || [];
    const updated = checked 
      ? [...current, type as any]
      : current.filter(t => t !== type);
    onFiltersChange({ ...filters, slaType: updated });
  };

  const handleIncidentStatusToggle = (status: string, checked: boolean) => {
    const current = filters.status || [];
    const updated = checked 
      ? [...current, status as any]
      : current.filter(s => s !== status);
    onFiltersChange({ ...filters, status: updated });
  };

  const handleGroupToggle = (group: string, checked: boolean) => {
    const current = filters.resolverGroup || [];
    const updated = checked 
      ? [...current, group]
      : current.filter(g => g !== group);
    onFiltersChange({ ...filters, resolverGroup: updated });
  };

  const handleClearFilters = () => {
    onFiltersChange({
      status: [],
      slaType: [],
      slaHealthStatus: [],
      resolverGroup: [],
      searchQuery: '',
    });
  };

  const hasActiveFilters = 
    (filters.status?.length || 0) > 0 ||
    (filters.slaType?.length || 0) > 0 ||
    (filters.slaHealthStatus?.length || 0) > 0 ||
    (filters.resolverGroup?.length || 0) > 0 ||
    (filters.searchQuery?.length || 0) > 0;

  return (
    <Card className="border-card-border" data-testid="filter-panel">
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-4">
        <CardTitle className="text-lg font-medium">Filtros</CardTitle>
        {hasActiveFilters && (
          <Button
            variant="ghost"
            size="sm"
            onClick={handleClearFilters}
            className="text-xs"
            data-testid="button-clear-filters"
          >
            <X className="h-3 w-3 mr-1" />
            Limpiar
          </Button>
        )}
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Search */}
        <div className="space-y-2">
          <Label className="text-xs font-semibold uppercase tracking-wide">Buscar</Label>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Número o REMSID..."
              value={filters.searchQuery || ''}
              onChange={(e) => onFiltersChange({ ...filters, searchQuery: e.target.value })}
              className="pl-9"
              data-testid="input-search"
            />
          </div>
        </div>

        {/* SLA Health Status */}
        <div className="space-y-3">
          <Label className="text-xs font-semibold uppercase tracking-wide">Estado SLA</Label>
          <div className="space-y-2">
            {slaHealthStatuses.map((status) => (
              <div key={status} className="flex items-center space-x-2">
                <Checkbox
                  id={`status-${status}`}
                  checked={filters.slaHealthStatus?.includes(status) || false}
                  onCheckedChange={(checked) => handleStatusToggle(status, checked as boolean)}
                  data-testid={`checkbox-status-${status.toLowerCase()}`}
                />
                <Label
                  htmlFor={`status-${status}`}
                  className="text-sm font-normal cursor-pointer"
                >
                  {getSLAStatusLabel(status)}
                </Label>
              </div>
            ))}
          </div>
        </div>

        {/* SLA Type */}
        <div className="space-y-3">
          <Label className="text-xs font-semibold uppercase tracking-wide">Tipo SLA</Label>
          <div className="space-y-2">
            {slaTypes.map((type) => (
              <div key={type} className="flex items-center space-x-2">
                <Checkbox
                  id={`type-${type}`}
                  checked={filters.slaType?.includes(type) || false}
                  onCheckedChange={(checked) => handleTypeToggle(type, checked as boolean)}
                  data-testid={`checkbox-type-${type.toLowerCase()}`}
                />
                <Label
                  htmlFor={`type-${type}`}
                  className="text-sm font-normal cursor-pointer"
                >
                  {getSLATypeLabel(type)}
                </Label>
              </div>
            ))}
          </div>
        </div>

        {/* Incident Status */}
        <div className="space-y-3">
          <Label className="text-xs font-semibold uppercase tracking-wide">Status Incidente</Label>
          <div className="space-y-2">
            {incidentStatuses.map((status) => (
              <div key={status} className="flex items-center space-x-2">
                <Checkbox
                  id={`inc-status-${status}`}
                  checked={filters.status?.includes(status) || false}
                  onCheckedChange={(checked) => handleIncidentStatusToggle(status, checked as boolean)}
                  data-testid={`checkbox-incident-status-${status.toLowerCase()}`}
                />
                <Label
                  htmlFor={`inc-status-${status}`}
                  className="text-sm font-normal cursor-pointer"
                >
                  {status}
                </Label>
              </div>
            ))}
          </div>
        </div>

        {/* Resolver Groups */}
        {resolverGroups.length > 0 && (
          <div className="space-y-3">
            <Label className="text-xs font-semibold uppercase tracking-wide">Grupo Resolutor</Label>
            <div className="space-y-2 max-h-[200px] overflow-y-auto">
              {resolverGroups.map((group) => (
                <div key={group} className="flex items-center space-x-2">
                  <Checkbox
                    id={`group-${group}`}
                    checked={filters.resolverGroup?.includes(group) || false}
                    onCheckedChange={(checked) => handleGroupToggle(group, checked as boolean)}
                    data-testid={`checkbox-group-${group}`}
                  />
                  <Label
                    htmlFor={`group-${group}`}
                    className="text-xs font-normal cursor-pointer truncate"
                    title={group}
                  >
                    {group}
                  </Label>
                </div>
              ))}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
