import { sql } from "drizzle-orm";
import { pgTable, text, varchar, timestamp, integer, real } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// SLA Types based on branch classification
export const slaTypes = ['T1', 'T2_METRO', 'T2_INTERIOR', 'T3'] as const;
export type SLAType = typeof slaTypes[number];

// Incident status
export const incidentStatuses = ['OPEN', 'IN_PROGRESS', 'RESOLVED', 'CLOSED'] as const;
export type IncidentStatus = typeof incidentStatuses[number];

// SLA health status for traffic light system
export const slaHealthStatuses = ['ON_TRACK', 'AT_RISK', 'OVERDUE'] as const;
export type SLAHealthStatus = typeof slaHealthStatuses[number];

// Branch data from BASE DE SUCURSALES
export interface BranchData {
  remsid: string;
  tipo: SLAType;
  description?: string;
}

// History event in incident timeline
export interface HistoryEvent {
  timestamp: string;
  group: string;
  action: string;
  details: string;
}

// Main incident schema
export const incidents = pgTable("incidents", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  incidentNumber: text("incident_number").notNull().unique(),
  remsid: text("remsid").notNull(),
  slaType: text("sla_type").notNull(), // T1, T2_METRO, T2_INTERIOR, T3
  slaHours: integer("sla_hours").notNull(), // 3, 24, 48, 72
  status: text("status").notNull(), // OPEN, IN_PROGRESS, RESOLVED, CLOSED
  startTime: timestamp("start_time").notNull(),
  resolverGroup: text("resolver_group").notNull().default(''),
  hasBuildFactory: integer("has_build_factory").notNull().default(0),
  timeConsumedMinutes: integer("time_consumed_minutes").notNull().default(0),
  percentageConsumed: real("percentage_consumed").notNull().default(0),
  slaHealthStatus: text("sla_health_status").notNull(), // ON_TRACK, AT_RISK, OVERDUE
  history: text("history"), // JSON stringified HistoryEvent[]
  uploadedAt: timestamp("uploaded_at").notNull().default(sql`now()`),
});

export const insertIncidentSchema = createInsertSchema(incidents).omit({
  id: true,
  uploadedAt: true,
});

export type InsertIncident = z.infer<typeof insertIncidentSchema>;
export type Incident = typeof incidents.$inferSelect;

// Enhanced incident with computed fields
export interface EnhancedIncident extends Incident {
  timeRemainingMinutes: number;
  historyParsed: HistoryEvent[];
}

// Upload statistics
export interface UploadStats {
  totalIncidents: number;
  onTrack: number;
  atRisk: number;
  overdue: number;
  byType: Record<SLAType, number>;
}

// Filter options
export interface IncidentFilters {
  status?: IncidentStatus[];
  slaType?: SLAType[];
  slaHealthStatus?: SLAHealthStatus[];
  resolverGroup?: string[];
  searchQuery?: string;
}

// Excel upload response
export interface ExcelUploadResponse {
  success: boolean;
  incidents: EnhancedIncident[];
  stats: UploadStats;
  errors?: string[];
}
