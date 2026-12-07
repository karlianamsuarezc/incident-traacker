import { Incident, IncidentStatus } from "@/types/incident";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000";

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