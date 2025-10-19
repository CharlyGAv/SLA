import { type SLAType, type SLAHealthStatus, type HistoryEvent } from "@shared/schema";

// Grupos BUILD FACTORY que extienden el SLA
const BUILD_FACTORY_GROUPS = [
  'PBWM LATAM BNMX FS BUILD FACTORY METEPEC MF SUPPORT',
  'BUILD FACTORY',
];

// Horas SLA base
const SLA_HOURS: Record<SLAType, number> = {
  T1: 3,
  T2_METRO: 24,
  T2_INTERIOR: 24,
  T3: 72,
};

// Horas SLA extendidas con BUILD FACTORY
const SLA_HOURS_EXTENDED: Record<SLAType, number> = {
  T1: 3, // No hay extensión para T1
  T2_METRO: 48, // Extendido de 24 a 48 horas
  T2_INTERIOR: 72, // Extendido de 24 a 72 horas
  T3: 72, // Ya son 72 horas
};

export function detectBuildFactory(history: HistoryEvent[]): boolean {
  return history.some(event => 
    BUILD_FACTORY_GROUPS.some(group => 
      event.group.toUpperCase().includes(group.toUpperCase())
    )
  );
}

export function calculateSLAHours(slaType: SLAType, hasBuildFactory: boolean): number {
  return hasBuildFactory ? SLA_HOURS_EXTENDED[slaType] : SLA_HOURS[slaType];
}

// Calcular tiempo consumido en minutos (considerando solo días laborales para tipos que no sean T1)
export function calculateTimeConsumed(
  startTime: Date, 
  currentTime: Date,
  slaType: SLAType
): number {
  // Para T1, calcular tiempo directo (3 horas desde asignación)
  if (slaType === 'T1') {
    return calculateT1TimeConsumed(startTime, currentTime);
  }
  
  // Para T2 y T3, considerar solo días laborales
  return calculateBusinessHoursConsumed(startTime, currentTime);
}

// Cálculo para T1: 3 horas en horario laboral
function calculateT1TimeConsumed(startTime: Date, currentTime: Date): number {
  const start = new Date(startTime);
  const current = new Date(currentTime);
  
  // Si fue asignado entre 9am-3pm, cuenta 3 horas directas
  const startHour = start.getHours();
  
  if (startHour >= 9 && startHour < 15) {
    // Asignado en horario laboral
    const diffMs = current.getTime() - start.getTime();
    return Math.floor(diffMs / (1000 * 60));
  } else {
    // Asignado fuera de horario: comienza a contar desde las 9am del siguiente día hábil
    const nextBusinessDay = getNextBusinessDay(start);
    nextBusinessDay.setHours(9, 0, 0, 0);
    
    if (current < nextBusinessDay) {
      return 0; // Aún no ha empezado a contar
    }
    
    const diffMs = current.getTime() - nextBusinessDay.getTime();
    return Math.floor(diffMs / (1000 * 60));
  }
}

// Cálculo para T2 y T3: solo días laborales
function calculateBusinessHoursConsumed(startTime: Date, currentTime: Date): number {
  const start = new Date(startTime);
  const current = new Date(currentTime);
  
  let minutesConsumed = 0;
  let cursor = new Date(start);
  
  while (cursor < current) {
    // Solo contar si es día laboral (lunes a viernes)
    if (isBusinessDay(cursor)) {
      const dayStart = new Date(cursor);
      dayStart.setHours(9, 0, 0, 0);
      
      const dayEnd = new Date(cursor);
      dayEnd.setHours(18, 0, 0, 0);
      
      const effectiveStart = cursor < dayStart ? dayStart : cursor;
      const effectiveEnd = current < dayEnd ? current : dayEnd;
      
      if (effectiveStart < effectiveEnd) {
        const diffMs = effectiveEnd.getTime() - effectiveStart.getTime();
        minutesConsumed += Math.floor(diffMs / (1000 * 60));
      }
    }
    
    // Avanzar al siguiente día
    cursor.setDate(cursor.getDate() + 1);
    cursor.setHours(9, 0, 0, 0);
  }
  
  return minutesConsumed;
}

function isBusinessDay(date: Date): boolean {
  const day = date.getDay();
  return day >= 1 && day <= 5; // Lunes (1) a Viernes (5)
}

function getNextBusinessDay(date: Date): Date {
  const next = new Date(date);
  next.setDate(next.getDate() + 1);
  
  while (!isBusinessDay(next)) {
    next.setDate(next.getDate() + 1);
  }
  
  return next;
}

export function calculatePercentageConsumed(
  timeConsumedMinutes: number, 
  slaHours: number
): number {
  const slaMinutes = slaHours * 60;
  if (slaMinutes === 0) return 0;
  return Math.min(100, (timeConsumedMinutes / slaMinutes) * 100);
}

export function getSLAHealthStatus(percentageConsumed: number): SLAHealthStatus {
  if (percentageConsumed >= 100) return 'OVERDUE';
  if (percentageConsumed >= 80) return 'AT_RISK';
  return 'ON_TRACK';
}
