import * as XLSX from 'xlsx';
import { type HistoryEvent } from "@shared/schema";

export interface ParsedIncident {
  incidentNumber: string;
  remsid: string;
  status: string;
  history: HistoryEvent[];
  startTime: Date;
  resolverGroup?: string;
}

// Resolver groups que cuentan para SLA
const RESOLVER_GROUPS = [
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

export function parseExcelFile(buffer: Buffer): ParsedIncident[] {
  const workbook = XLSX.read(buffer, { type: 'buffer' });
  const sheetName = workbook.SheetNames[0];
  const sheet = workbook.Sheets[sheetName];
  
  // Convertir a JSON
  const data: any[] = XLSX.utils.sheet_to_json(sheet);
  
  const incidents: ParsedIncident[] = [];
  const incidentMap = new Map<string, ParsedIncident>();
  
  // Procesar cada fila del Excel
  for (const row of data) {
    // Extraer número de incidente (buscar columnas comunes)
    const incidentNumber = extractIncidentNumber(row);
    if (!incidentNumber) continue;
    
    // Extraer o crear incidente
    let incident = incidentMap.get(incidentNumber);
    
    if (!incident) {
      incident = {
        incidentNumber,
        remsid: extractRemsid(row),
        status: extractStatus(row),
        history: [],
        startTime: new Date(),
        resolverGroup: undefined,
      };
      incidentMap.set(incidentNumber, incident);
    }
    
    // Agregar evento al historial
    const historyEvent = extractHistoryEvent(row);
    if (historyEvent) {
      incident.history.push(historyEvent);
      
      // Actualizar startTime con el evento más antiguo
      const eventTime = new Date(historyEvent.timestamp);
      if (eventTime < incident.startTime) {
        incident.startTime = eventTime;
      }
      
      // Detectar grupo resolutor
      if (RESOLVER_GROUPS.some(group => historyEvent.group.includes(group))) {
        incident.resolverGroup = historyEvent.group;
      }
    }
  }
  
  // Convertir mapa a array y ordenar historial
  const incidentsList = Array.from(incidentMap.values());
  for (const incident of incidentsList) {
    incident.history.sort((a: HistoryEvent, b: HistoryEvent) => 
      new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime()
    );
    incidents.push(incident);
  }
  
  return incidents;
}

function extractIncidentNumber(row: any): string | null {
  // Buscar en columnas comunes de número de incidente
  const possibleKeys = [
    'incident_number', 'incidentNumber', 'numero', 'number', 
    'incident', 'inc_number', 'ticket', 'ticket_number'
  ];
  
  for (const key of possibleKeys) {
    const value = row[key] || row[key.toLowerCase()] || row[key.toUpperCase()];
    if (value) return String(value).trim();
  }
  
  // Si no encuentra, buscar el primer valor que parezca un número de incidente
  for (const [key, value] of Object.entries(row)) {
    if (String(value).match(/^INC\d+/i)) {
      return String(value).trim();
    }
  }
  
  return null;
}

function extractRemsid(row: any): string {
  const possibleKeys = ['remsid', 'REMSID', 'rem_sid', 'remSid'];
  
  for (const key of possibleKeys) {
    const value = row[key];
    if (value) return String(value).trim();
  }
  
  // Default si no se encuentra
  return 'REMSID001';
}

function extractStatus(row: any): string {
  const possibleKeys = ['status', 'estado', 'state', 'Status', 'Estado'];
  
  for (const key of possibleKeys) {
    const value = row[key];
    if (value) {
      const status = String(value).trim().toUpperCase();
      // Mapear a estados conocidos
      if (status.includes('OPEN') || status.includes('ABIERTO')) return 'OPEN';
      if (status.includes('PROGRESS') || status.includes('PROGRESO')) return 'IN_PROGRESS';
      if (status.includes('RESOLVED') || status.includes('RESUELTO')) return 'RESOLVED';
      if (status.includes('CLOSED') || status.includes('CERRADO')) return 'CLOSED';
      return status;
    }
  }
  
  return 'OPEN';
}

function extractHistoryEvent(row: any): HistoryEvent | null {
  // Buscar timestamp
  const timestamp = extractTimestamp(row);
  if (!timestamp) return null;
  
  // Buscar grupo
  const group = extractGroup(row);
  
  // Buscar acción
  const action = extractAction(row);
  
  // Buscar detalles
  const details = extractDetails(row);
  
  return {
    timestamp: timestamp.toISOString(),
    group,
    action,
    details,
  };
}

function extractTimestamp(row: any): Date | null {
  const possibleKeys = [
    'timestamp', 'fecha', 'date', 'time', 'datetime', 
    'fecha_hora', 'created', 'updated'
  ];
  
  for (const key of possibleKeys) {
    const value = row[key];
    if (value) {
      const date = new Date(value);
      if (!isNaN(date.getTime())) return date;
    }
  }
  
  // Si no encuentra timestamp, usar fecha actual
  return new Date();
}

function extractGroup(row: any): string {
  const possibleKeys = [
    'group', 'grupo', 'assignment_group', 'assigned_to',
    'resolver_group', 'support_group'
  ];
  
  for (const key of possibleKeys) {
    const value = row[key];
    if (value) return String(value).trim();
  }
  
  return 'Unknown Group';
}

function extractAction(row: any): string {
  const possibleKeys = [
    'action', 'accion', 'activity', 'event', 'tipo'
  ];
  
  for (const key of possibleKeys) {
    const value = row[key];
    if (value) return String(value).trim();
  }
  
  return 'Activity';
}

function extractDetails(row: any): string {
  const possibleKeys = [
    'details', 'detalles', 'description', 'comments', 
    'notes', 'work_notes'
  ];
  
  for (const key of possibleKeys) {
    const value = row[key];
    if (value) return String(value).trim();
  }
  
  return '';
}
