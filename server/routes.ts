import type { Express, Request, Response } from "express";
import { createServer, type Server } from "http";
import multer from "multer";
import { storage } from "./storage";
import { parseExcelFile } from "./lib/excel-parser";
import { getBranchByRemsid } from "./data/branches";
import { 
  detectBuildFactory, 
  calculateSLAHours, 
  calculateTimeConsumed,
  calculatePercentageConsumed,
  getSLAHealthStatus 
} from "./lib/sla-calculator";
import { type InsertIncident, type ExcelUploadResponse, type SLAType } from "@shared/schema";

// Configurar multer para manejar archivos
const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 10 * 1024 * 1024, // 10MB
  },
  fileFilter: (_req, file, cb) => {
    const allowedMimes = [
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      'application/vnd.ms-excel',
    ];
    
    if (allowedMimes.includes(file.mimetype) || 
        file.originalname.endsWith('.xlsx') || 
        file.originalname.endsWith('.xls')) {
      cb(null, true);
    } else {
      cb(new Error('Solo se permiten archivos Excel (.xlsx, .xls)'));
    }
  },
});

export async function registerRoutes(app: Express): Promise<Server> {
  
  // GET /api/incidents - Obtener todos los incidentes
  app.get("/api/incidents", async (_req: Request, res: Response) => {
    try {
      const incidents = await storage.getIncidents();
      const stats = await storage.getStats();
      
      const response: ExcelUploadResponse = {
        success: true,
        incidents,
        stats,
      };
      
      res.json(response);
    } catch (error: any) {
      res.status(500).json({
        success: false,
        message: error.message || 'Error al obtener incidentes',
      });
    }
  });

  // POST /api/upload - Cargar archivo Excel
  app.post("/api/upload", upload.single('file'), async (req: Request, res: Response) => {
    try {
      if (!req.file) {
        return res.status(400).json({
          success: false,
          message: 'No se proporcionó ningún archivo',
        });
      }

      // Parsear el archivo Excel
      const parsedIncidents = parseExcelFile(req.file.buffer);
      
      if (parsedIncidents.length === 0) {
        return res.status(400).json({
          success: false,
          message: 'No se encontraron incidentes en el archivo',
        });
      }

      // Limpiar incidentes anteriores
      await storage.clearIncidents();

      const errors: string[] = [];
      const currentTime = new Date();

      // Procesar cada incidente
      for (const parsed of parsedIncidents) {
        try {
          // Buscar clasificación de sucursal por REMSID
          const branch = getBranchByRemsid(parsed.remsid);
          
          if (!branch) {
            errors.push(`REMSID ${parsed.remsid} no encontrado en base de sucursales`);
            continue;
          }

          // Detectar si tiene BUILD FACTORY
          const hasBuildFactory = detectBuildFactory(parsed.history);

          // Calcular horas SLA
          const slaHours = calculateSLAHours(branch.tipo, hasBuildFactory);

          // Calcular tiempo consumido
          const timeConsumedMinutes = calculateTimeConsumed(
            parsed.startTime,
            currentTime,
            branch.tipo
          );

          // Calcular porcentaje consumido
          const percentageConsumed = calculatePercentageConsumed(
            timeConsumedMinutes,
            slaHours
          );

          // Determinar estado de salud del SLA
          const slaHealthStatus = getSLAHealthStatus(percentageConsumed);

          // Crear incidente
          const incident: InsertIncident = {
            incidentNumber: parsed.incidentNumber,
            remsid: parsed.remsid,
            slaType: branch.tipo,
            slaHours,
            status: parsed.status,
            startTime: parsed.startTime,
            resolverGroup: parsed.resolverGroup || '',
            hasBuildFactory: hasBuildFactory ? 1 : 0,
            timeConsumedMinutes,
            percentageConsumed,
            slaHealthStatus,
            history: JSON.stringify(parsed.history),
          };

          await storage.createIncident(incident);
        } catch (error: any) {
          errors.push(`Error procesando incidente ${parsed.incidentNumber}: ${error.message}`);
        }
      }

      // Obtener incidentes creados
      const incidents = await storage.getIncidents();
      const stats = await storage.getStats();

      const response: ExcelUploadResponse = {
        success: true,
        incidents,
        stats,
        errors: errors.length > 0 ? errors : undefined,
      };

      res.json(response);
    } catch (error: any) {
      console.error('Error processing Excel:', error);
      res.status(500).json({
        success: false,
        message: error.message || 'Error al procesar el archivo Excel',
      });
    }
  });

  // DELETE /api/incidents - Limpiar todos los incidentes
  app.delete("/api/incidents", async (_req: Request, res: Response) => {
    try {
      await storage.clearIncidents();
      res.json({ success: true, message: 'Incidentes eliminados' });
    } catch (error: any) {
      res.status(500).json({
        success: false,
        message: error.message || 'Error al eliminar incidentes',
      });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
