import { type Incident, type InsertIncident, type EnhancedIncident, type UploadStats, type SLAType } from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  // Incidents
  getIncidents(): Promise<EnhancedIncident[]>;
  getIncident(id: string): Promise<EnhancedIncident | undefined>;
  createIncident(incident: InsertIncident): Promise<Incident>;
  updateIncident(id: string, incident: Partial<InsertIncident>): Promise<Incident | undefined>;
  clearIncidents(): Promise<void>;
  
  // Stats
  getStats(): Promise<UploadStats>;
}

export class MemStorage implements IStorage {
  private incidents: Map<string, Incident>;

  constructor() {
    this.incidents = new Map();
  }

  async getIncidents(): Promise<EnhancedIncident[]> {
    const incidents = Array.from(this.incidents.values());
    
    return incidents.map(incident => {
      const historyParsed = incident.history 
        ? JSON.parse(incident.history) 
        : [];
      
      const slaMinutes = incident.slaHours * 60;
      const timeRemainingMinutes = slaMinutes - incident.timeConsumedMinutes;
      
      return {
        ...incident,
        historyParsed,
        timeRemainingMinutes,
      };
    });
  }

  async getIncident(id: string): Promise<EnhancedIncident | undefined> {
    const incident = this.incidents.get(id);
    if (!incident) return undefined;
    
    const historyParsed = incident.history 
      ? JSON.parse(incident.history) 
      : [];
    
    const slaMinutes = incident.slaHours * 60;
    const timeRemainingMinutes = slaMinutes - incident.timeConsumedMinutes;
    
    return {
      ...incident,
      historyParsed,
      timeRemainingMinutes,
    };
  }

  async createIncident(insertIncident: InsertIncident): Promise<Incident> {
    const id = randomUUID();
    const incident: Incident = { 
      incidentNumber: insertIncident.incidentNumber,
      remsid: insertIncident.remsid,
      slaType: insertIncident.slaType,
      slaHours: insertIncident.slaHours,
      status: insertIncident.status,
      startTime: insertIncident.startTime,
      resolverGroup: insertIncident.resolverGroup || '',
      hasBuildFactory: insertIncident.hasBuildFactory ?? 0,
      timeConsumedMinutes: insertIncident.timeConsumedMinutes ?? 0,
      percentageConsumed: insertIncident.percentageConsumed ?? 0,
      slaHealthStatus: insertIncident.slaHealthStatus,
      history: insertIncident.history ?? null,
      id,
      uploadedAt: new Date(),
    };
    this.incidents.set(id, incident);
    return incident;
  }

  async updateIncident(id: string, updates: Partial<InsertIncident>): Promise<Incident | undefined> {
    const incident = this.incidents.get(id);
    if (!incident) return undefined;
    
    const updated = { ...incident, ...updates };
    this.incidents.set(id, updated);
    return updated;
  }

  async clearIncidents(): Promise<void> {
    this.incidents.clear();
  }

  async getStats(): Promise<UploadStats> {
    const incidents = Array.from(this.incidents.values());
    
    const stats: UploadStats = {
      totalIncidents: incidents.length,
      onTrack: 0,
      atRisk: 0,
      overdue: 0,
      byType: {
        T1: 0,
        T2_METRO: 0,
        T2_INTERIOR: 0,
        T3: 0,
      },
    };
    
    for (const incident of incidents) {
      // Count by health status
      if (incident.slaHealthStatus === 'ON_TRACK') stats.onTrack++;
      else if (incident.slaHealthStatus === 'AT_RISK') stats.atRisk++;
      else if (incident.slaHealthStatus === 'OVERDUE') stats.overdue++;
      
      // Count by type
      if (incident.slaType in stats.byType) {
        stats.byType[incident.slaType as SLAType]++;
      }
    }
    
    return stats;
  }
}

export const storage = new MemStorage();
