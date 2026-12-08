// Importa los tipos del dominio de incidencias para tipar entradas, respuestas y filtros.
import { Incident, IncidentStatus, Severity } from "@/types/incident";

// Determina la URL base de la API según dónde se ejecute este código:
// - En el servidor (typeof window === "undefined", p. ej. SSR / Server Components):
//   prioriza NEXT_PUBLIC_API_URL_SERVER (ej. http://backend:4000 en Docker Compose),
//   luego NEXT_PUBLIC_API_URL y finalmente localhost:4000.
// - En el navegador (cliente): usa NEXT_PUBLIC_API_URL o localhost:4000 como respaldo.
const API_URL =
  typeof window === "undefined"
    ? process.env.NEXT_PUBLIC_API_URL_SERVER ||
      process.env.NEXT_PUBLIC_API_URL ||
      "http://localhost:4000"
    : process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000";

// Define la estructura esperada al enviar una nueva incidencia al backend.
export interface CreateIncidentInput {
  title: string;
  description?: string; // Opcional: solo se envía si hay contenido útil.
  severity: Severity;
}

// Obtiene el listado de incidencias, opcionalmente filtrado por estado 
// ("OPEN" o "RESOLVED").
export async function fetchIncidents(
  status?: IncidentStatus
): Promise<Incident[]> {
  // Construye el query string de forma segura si se pasa un estado de filtro.
  const query = status ? `?status=${encodeURIComponent(status)}` : "";

  // Realiza el GET desactivando la caché ("no-store") para traer siempre datos frescos.
  const response = await fetch(`${API_URL}/api/incidents${query}`, {
    cache: "no-store",
  });

  // Lanza un error legible si la respuesta HTTP no está en el rango 200-299.
  if (!response.ok) {
    throw new Error("No se pudieron obtener las incidencias desde la API.");
  }

  // Parsea y retorna el arreglo de incidencias en formato JSON.
  return response.json();
}

// Crea una nueva incidencia mediante una petición POST con cuerpo JSON.
export async function createIncidentApi(
  payload: CreateIncidentInput
): Promise<Incident> {
  const response = await fetch(`${API_URL}/api/incidents`, {
    method: "POST",
    headers: { "Content-Type": "application/json" }, // Indica que el cuerpo va en JSON.
    body: JSON.stringify(payload),
  });

  // Intenta leer el cuerpo JSON incluso si la petición falló; si no es JSON válido, queda en null.
  const data = await response.json().catch(() => null);

  if (!response.ok) {
    // Prioriza un detalle específico de validación del backend, luego message, o un mensaje por defecto.
    const message =
      data?.details?.[0] ||
      data?.message ||
      "No se pudo crear la incidencia.";
    throw new Error(message);
  }

  // Retorna la incidencia creada por el backend.
  return data;
}

// Marca una incidencia existente como resuelta mediante una petición PATCH sobre su ID.
export async function resolveIncidentApi(id: string): Promise<Incident> {
  const response = await fetch(`${API_URL}/api/incidents/${id}/resolve`, {
    method: "PATCH",
  });

  // Lee el cuerpo de respuesta de forma segura para extraer mensajes de error si aplica.
  const data = await response.json().catch(() => null);

  if (!response.ok) {
    throw new Error(data?.message || "No se pudo resolver la incidencia.");
  }

  // Retorna la incidencia actualizada.
  return data;
}