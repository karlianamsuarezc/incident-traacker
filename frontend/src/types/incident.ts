// Unión de tipos literales que restringe los niveles de severidad permitidos en toda la app
// (evita strings libres o errores tipográficos como "high" o "URGENT").
export type Severity = "LOW" | "MEDIUM" | "HIGH";

// Unión de tipos literales para el ciclo de vida del estado de una incidencia.
export type IncidentStatus = "OPEN" | "RESOLVED";

// Modelo principal que representa una incidencia tal como viaja entre backend y frontend.
export interface Incident {
  // Identificador único de la incidencia (normalmente un string / UUID / ID generado por la API).
  id: string;

  // Título breve o resumen del problema reportado.
  title: string;

  // Contexto adicional opcional; el "?" indica que puede omitirse o venir undefined.
  description?: string;

  // Nivel de criticidad de la incidencia según el tipo Severity.
  severity: Severity;

  // Estado actual de la incidencia según el tipo IncidentStatus ("OPEN" o "RESOLVED").
  status: IncidentStatus;

  // Fecha/hora de creación serializada como string (por ejemplo, ISO 8601 al viajar en JSON).
  createdAt: string;

  // Fecha/hora de resolución opcional: solo suele estar presente cuando la incidencia pasa a RESOLVED.
  resolvedAt?: string;
}