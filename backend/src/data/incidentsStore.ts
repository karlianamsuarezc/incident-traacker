import crypto from "crypto";
import { Incident, IncidentStatus, Severity } from "../types/incident";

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

export function listIncidents(statusFilter?: string): Incident[] {
  if (statusFilter === "OPEN" || statusFilter === "RESOLVED") {
    return incidents.filter((item) => item.status === statusFilter);
  }
  return incidents;
}

export function createIncident(input: {
  title: string;
  description?: string;
  severity: Severity;
}): Incident {
  const newIncident: Incident = {
    id: crypto.randomUUID(),
    title: input.title.trim(),
    description: input.description?.trim() || undefined,
    severity: input.severity,
    status: "OPEN",
    createdAt: new Date().toISOString(),
  };
  incidents.unshift(newIncident);
  return newIncident;
}

export function resolveIncident(id: string): Incident | null {
  const incident = incidents.find((item) => item.id === id);
  if (!incident) return null;

  incident.status = "RESOLVED";
  if (!incident.resolvedAt) {
    incident.resolvedAt = new Date().toISOString();
  }
  return incident;
}