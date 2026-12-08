// Define los niveles permitidos de criticidad para una incidencia mediante una unión de tipos literales.
// Restringir el dominio a estos valores evita cadenas arbitrarias o errores de escritura en tiempo de compilación.
export type Severity = "LOW" | "MEDIUM" | "HIGH";

// Define los estados válidos del ciclo de vida de una incidencia.
export type IncidentStatus = "OPEN" | "RESOLVED";

// Representa la estructura de datos de una incidencia tal como se intercambia entre API y cliente.
export interface Incident {
  // Identificador único de la incidencia (por ejemplo, un UUID generado en el backend).
  id: string;

  // Título breve o resumen del problema reportado.
  title: string;

  // Detalle o contexto adicional opcional; el "?" permite omitirlo o dejarlo en undefined.
  description?: string;

  // Nivel de severidad asignado, restringido al tipo Severity.
  severity: Severity;

  // Estado actual de la incidencia ("OPEN" o "RESOLVED").
  status: IncidentStatus;

  // Fecha y hora de creación serializada como string (normalmente en formato ISO 8601 vía JSON).
  createdAt: string;

  // Fecha y hora de resolución opcional; suele asignarse cuando el estado cambia a "RESOLVED".
  resolvedAt?: string;
}