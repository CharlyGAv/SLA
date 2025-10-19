import { type SLAType, type SLAHealthStatus, type EnhancedIncident } from "@shared/schema";

// Resolver groups that count towards SLA time
export const RESOLVER_GROUPS = [
  'PBWM LATAM BMX FS EDIF_METEPEC ME SUPPORT',
  'PBWM LATAM BMX FS EDIF_REVOLUCION MF SUPPORT',
  'PBWM LATAM BMX FS METRO _EDIFICIOS MF SUPPORT',
  'PBWM LATAM BMX FS EDIF_SANTA_FE MF SUPPORT',
  'PBWM LATAM BNMX FS METRO_SUCURSALES MF SUPPORT',
  'PBWM LATAM BMX FS BAJIO MF SUPPORT',
  'PBWM LATAM BMX FS NORESTE MF SUPPORT',
  'PBWM LATAM BMX FS NOROESTE MF SUPPORT',
  'PBWM LATAM BMX FS NORTE MF SUPPORT',
  'PBWM LATAM BMX FS CENTRO MF SUPPORT',
  'PBWM LATAM BMX FS OCCIDENTE MF SUPPORT',
  'PBWM LATAM BMX FS PENINSULAR MF SUPPORT',
  'PBWM LATAM BMX FS SUR MF SUPPORT',
];

// BUILD FACTORY groups that extend SLA time
export const BUILD_FACTORY_GROUPS = [
  'PBWM LATAM BNMX FS BUILD FACTORY METEPEC MF SUPPORT',
];

// SLA time limits in hours
export const SLA_HOURS: Record<SLAType, number> = {
  T1: 3,
  T2_METRO: 24,
  T2_INTERIOR: 24,
  T3: 72,
};

// Extended SLA hours when BUILD FACTORY is involved
export const SLA_HOURS_EXTENDED: Record<SLAType, number> = {
  T1: 3, // No extension for T1
  T2_METRO: 48, // Extended to 48 hours
  T2_INTERIOR: 72, // Extended to 72 hours
  T3: 72, // Already 72 hours
};

export function getSLAHours(slaType: SLAType, hasBuildFactory: boolean): number {
  return hasBuildFactory ? SLA_HOURS_EXTENDED[slaType] : SLA_HOURS[slaType];
}

export function getSLAHealthStatus(percentageConsumed: number): SLAHealthStatus {
  if (percentageConsumed >= 100) return 'OVERDUE';
  if (percentageConsumed >= 80) return 'AT_RISK';
  return 'ON_TRACK';
}

export function getSLAStatusColor(status: SLAHealthStatus): string {
  switch (status) {
    case 'ON_TRACK':
      return 'text-chart-1';
    case 'AT_RISK':
      return 'text-chart-3';
    case 'OVERDUE':
      return 'text-chart-4';
  }
}

export function getSLAStatusBgColor(status: SLAHealthStatus): string {
  switch (status) {
    case 'ON_TRACK':
      return 'bg-chart-1';
    case 'AT_RISK':
      return 'bg-chart-3';
    case 'OVERDUE':
      return 'bg-chart-4';
  }
}

export function getSLAStatusLabel(status: SLAHealthStatus): string {
  switch (status) {
    case 'ON_TRACK':
      return 'En Tiempo';
    case 'AT_RISK':
      return 'En Riesgo';
    case 'OVERDUE':
      return 'Vencido';
  }
}

export function getSLATypeLabel(type: SLAType): string {
  switch (type) {
    case 'T1':
      return 'T1';
    case 'T2_METRO':
      return 'T2 Metro & WFH';
    case 'T2_INTERIOR':
      return 'T2 Interior';
    case 'T3':
      return 'T3 & WFH Interior';
  }
}

export function formatTimeRemaining(minutes: number): string {
  if (minutes < 0) {
    const absMinutes = Math.abs(minutes);
    const hours = Math.floor(absMinutes / 60);
    const mins = absMinutes % 60;
    if (hours > 0) {
      return mins > 0 ? `${hours}h ${mins}m vencido` : `${hours}h vencido`;
    }
    return `${mins}m vencido`;
  }
  
  const hours = Math.floor(minutes / 60);
  const mins = minutes % 60;
  
  if (hours > 0) {
    return mins > 0 ? `${hours}h ${mins}m restante` : `${hours}h restante`;
  }
  return `${mins}m restante`;
}

export function formatTimeElapsed(minutes: number): string {
  const hours = Math.floor(minutes / 60);
  const mins = minutes % 60;
  
  if (hours > 0) {
    return mins > 0 ? `${hours}h ${mins}m transcurrido` : `${hours}h transcurrido`;
  }
  return `${mins}m transcurrido`;
}

// Calculate time remaining for real-time updates
export function calculateTimeRemaining(incident: EnhancedIncident): number {
  const slaMinutes = incident.slaHours * 60;
  return slaMinutes - incident.timeConsumedMinutes;
}

// Calculate percentage consumed for real-time updates
export function calculatePercentageConsumed(incident: EnhancedIncident): number {
  const slaMinutes = incident.slaHours * 60;
  if (slaMinutes === 0) return 0;
  return Math.min(100, (incident.timeConsumedMinutes / slaMinutes) * 100);
}
