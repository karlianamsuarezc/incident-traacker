// Módulo nativo de Node.js para generar identificadores únicos seguros (UUID v4).
import crypto from "crypto";

// Tipos de dominio compartidos en el backend para mantener consistencia 
// en el modelo de datos.
import { Incident, IncidentStatus, Severity } from "../types/incident";

// Almacenamiento en memoria (MVP): arreglo inicial de incidencias precargado 
// con un ejemplo
// para que la interfaz tenga datos visibles al arrancar sin requerir base de datos aún.
const incidents: Incident[] = [
  {
    id: "inc-1",
    title: "Error de conexión en pasarela de pagos",
    description: "Timeout intermitente en horario pico",
    severity: "HIGH",
    status: "OPEN",
    createdAt: new Date().toISOString(),
  },
];

// Lista las incidencias; si se pasa un statusFilter válido ("OPEN" o "RESOLVED"), 
// filtra por estado.
export function listIncidents(statusFilter?: string): Incident[] {
  // Valida explícitamente que el filtro sea uno de los estados permitidos 
  // antes de filtrar.
  if (statusFilter === "OPEN" || statusFilter === "RESOLVED") {
    return incidents.filter((item) => item.status === statusFilter);
  }
  // Si no hay filtro o es "ALL"/indefinido, devuelve todas las incidencias.
  return incidents;
}

// Crea y registra una nueva incidencia a partir de los datos validados de entrada.
export function createIncident(input: {
  title: string;
  description?: string;
  severity: Severity;
}): Incident {
  // Construye el objeto completo asignando UUID, estado inicial "OPEN" y 
  // fecha ISO actual.
  const newIncident: Incident = {
    id: crypto.randomUUID(),
    title: input.title.trim(),
    // Limpia espacios en la descripción; si queda vacía tras trim(), 
    // se guarda como undefined.
    description: input.description?.trim() || undefined,
    severity: input.severity,
    status: "OPEN",
    createdAt: new Date().toISOString(),
  };

  // Inserta al principio del arreglo para que las incidencias más recientes 
  // aparezcan primero.
  incidents.unshift(newIncident);

  // Retorna la incidencia recién creada.
  return newIncident;
}

// Marca una incidencia existente como "RESOLVED" y registra la fecha de resolución.
export function resolveIncident(id: string): Incident | null {
  // Busca la incidencia por su identificador; si no existe, retorna null para 
  // que la ruta responda 404.
  const incident = incidents.find((item) => item.id === id);
  if (!incident) return null;

  // Actualiza el estado a resuelta.
  incident.status = "RESOLVED";

  // Solo asigna resolvedAt si aún no tenía una fecha de resolución previa 
  // (idempotencia en timestamp).
  if (!incident.resolvedAt) {
    incident.resolvedAt = new Date().toISOString();
  }

  // Retorna la incidencia actualizada.
  return incident;
}