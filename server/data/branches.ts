import { type BranchData } from "@shared/schema";

// Base de sucursales - Clasificación de REMSID por tipo de SLA
// Esta es una base de datos de referencia que se usa para clasificar los incidentes
// En producción, esto vendría de la BASE DE SUCURSALES Excel del usuario

export const branchesDatabase: BranchData[] = [
  // Tipo T1 - 3 horas
  { remsid: "REMSID001", tipo: "T1", description: "Sucursal Tipo 1" },
  { remsid: "REMSID002", tipo: "T1", description: "Sucursal Tipo 1" },
  
  // Tipo T2 Metro & WFH - 24 horas (puede extenderse a 48h con BUILD FACTORY)
  { remsid: "REMSID003", tipo: "T2_METRO", description: "Sucursal Metro/WFH" },
  { remsid: "REMSID004", tipo: "T2_METRO", description: "Sucursal Metro/WFH" },
  
  // Tipo T2 Interior - 24 horas (puede extenderse a 72h con BUILD FACTORY)
  { remsid: "REMSID005", tipo: "T2_INTERIOR", description: "Sucursal Interior" },
  { remsid: "REMSID006", tipo: "T2_INTERIOR", description: "Sucursal Interior" },
  
  // Tipo T3 & WFH Interior - 72 horas
  { remsid: "REMSID007", tipo: "T3", description: "Sucursal Tipo 3" },
  { remsid: "REMSID008", tipo: "T3", description: "Sucursal Tipo 3" },
];

// Función para buscar clasificación de sucursal por REMSID
export function getBranchByRemsid(remsid: string): BranchData | undefined {
  return branchesDatabase.find(branch => 
    branch.remsid.toLowerCase() === remsid.toLowerCase()
  );
}

// Función para agregar o actualizar sucursales dinámicamente
export function updateBranchDatabase(branches: BranchData[]): void {
  branchesDatabase.length = 0;
  branchesDatabase.push(...branches);
}
