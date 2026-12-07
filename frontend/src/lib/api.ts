import { Incident, IncidentStatus, Severity } from "@/types/incident";

const API_URL =
  typeof window === "undefined"
    ? process.env.NEXT_PUBLIC_API_URL_SERVER ||
      process.env.NEXT_PUBLIC_API_URL ||
      "http://localhost:4000"
    : process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000";

export interface CreateIncidentInput {
  title: string;
  description?: string;
  severity: Severity;
}

export async function fetchIncidents(
  status?: IncidentStatus
): Promise<Incident[]> {
  const query = status ? `?status=${encodeURIComponent(status)}` : "";
  const response = await fetch(`${API_URL}/api/incidents${query}`, {
    cache: "no-store",
  });

  if (!response.ok) {
    throw new Error("No se pudieron obtener las incidencias desde la API.");
  }

  return response.json();
}

export async function createIncidentApi(
  payload: CreateIncidentInput
): Promise<Incident> {
  const response = await fetch(`${API_URL}/api/incidents`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });

  const data = await response.json().catch(() => null);

  if (!response.ok) {
    const message =
      data?.details?.[0] ||
      data?.message ||
      "No se pudo crear la incidencia.";
    throw new Error(message);
  }

  return data;
}

export async function resolveIncidentApi(id: string): Promise<Incident> {
  const response = await fetch(`${API_URL}/api/incidents/${id}/resolve`, {
    method: "PATCH",
  });

  const data = await response.json().catch(() => null);

  if (!response.ok) {
    throw new Error(data?.message || "No se pudo resolver la incidencia.");
  }

  return data;
}