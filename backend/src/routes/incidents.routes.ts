// Importa Router y los tipos de petición/respuesta de Express para definir endpoints REST tipados.
import { Router, Request, Response } from "express";

// Funciones de acceso/lógica del almacén de incidencias en el backend.
import {
  createIncident,
  listIncidents,
  resolveIncident,
} from "../data/incidentsStore";

// Tipo de severidad permitido para validar entradas.
import { Severity } from "../types/incident";

// Crea una instancia modular de enrutador de Express para agrupar las rutas de incidencias.
const router = Router();

// Lista blanca de severidades válidas para validar el cuerpo de las peticiones POST.
const ALLOWED_SEVERITIES: Severity[] = ["LOW", "MEDIUM", "HIGH"];

// Endpoint GET /api/incidents?status=OPEN|RESOLVED
// Lista todas las incidencias o las filtra por estado si se envía el query param 'status'.
router.get("/", (req: Request, res: Response) => {
  // Lee el parámetro de consulta 'status' desde la URL.
  const rawStatus = req.query.status;

  // Solo valida y filtra si el parámetro 'status' fue enviado explícitamente.
  if (rawStatus !== undefined) {
    // En Express, query params pueden venir como string, arreglo o undefined; exigimos un string.
    if (typeof rawStatus !== "string") {
      res.status(400).json({
        error: "Validation failed",
        details: ["El parámetro 'status' debe ser un texto."],
      });
      return;
    }

    // Normaliza a mayúsculas para aceptar por ejemplo "open" o "OPEN" de forma consistente.
    const normalized = rawStatus.toUpperCase();
    if (normalized !== "OPEN" && normalized !== "RESOLVED") {
      res.status(400).json({
        error: "Validation failed",
        details: ["El parámetro 'status' solo puede ser OPEN o RESOLVED."],
      });
      return;
    }

    // Retorna el listado filtrado con código 200 OK.
    res.status(200).json(listIncidents(normalized));
    return;
  }

  // Si no se envió 'status', devuelve todas las incidencias.
  res.status(200).json(listIncidents());
});

// Endpoint POST /api/incidents
// Crea una nueva incidencia tras validar title, severity y description.
router.post("/", (req: Request, res: Response) => {
  // Desestructura el cuerpo de forma segura (si req.body es undefined/null, usa un objeto vacío).
  const { title, description, severity } = req.body ?? {};

  // Acumula todos los errores de validación para devolverlos juntos en una sola respuesta 400.
  const errors: string[] = [];

  // Valida que 'title' sea texto y tenga al menos 5 caracteres útiles (sin espacios extremos).
  if (typeof title !== "string" || title.trim().length < 5) {
    errors.push(
      "El campo 'title' es obligatorio y debe tener al menos 5 caracteres."
    );
  }

  // Valida que 'severity' sea un string dentro de ALLOWED_SEVERITIES ("LOW", "MEDIUM", "HIGH").
  if (
    typeof severity !== "string" ||
    !ALLOWED_SEVERITIES.includes(severity as Severity)
  ) {
    errors.push("El campo 'severity' debe ser LOW, MEDIUM o HIGH.");
  }

  // Si se envía 'description', debe ser un string (si es undefined, es opcional y válido).
  if (description !== undefined && typeof description !== "string") {
    errors.push("El campo 'description' debe ser un texto.");
  }

  // Si hubo algún error de validación, responde 400 con el detalle de campos inválidos.
  if (errors.length > 0) {
    res.status(400).json({
      error: "Validation failed",
      details: errors,
    });
    return;
  }

  // Crea la incidencia en el store con los datos validados.
  const created = createIncident({
    title,
    description,
    severity: severity as Severity,
  });

  // Responde 201 Created con el recurso recién creado.
  res.status(201).json(created);
});

// Endpoint PATCH /api/incidents/:id/resolve
// Marca una incidencia existente como resuelta a partir de su :id en la ruta.
router.patch("/:id/resolve", (req: Request, res: Response) => {
  // Extrae req.params.id y lo normaliza a string (evitando TS2345 si llega como string | string[]).
  const rawId = req.params.id;
  const id = Array.isArray(rawId) ? rawId[0] : rawId;

  // Verifica que exista un identificador válido antes de buscarlo.
  if (!id || typeof id !== "string") {
    res.status(400).json({
      error: "Invalid id",
      message: "El identificador de la incidencia no es válido.",
    });
    return;
  }

  // Intenta resolver la incidencia; retorna null si no existe ningún registro con ese id.
  const updated = resolveIncident(id);

  // Si no se encontró la incidencia, responde 404 Not Found.
  if (!updated) {
    res.status(404).json({
      error: "Incident not found",
      message: `No se encontró una incidencia con id '${id}'.`,
    });
    return;
  }

  // Responde 200 OK con la incidencia actualizada (incluyendo status: "RESOLVED" y resolvedAt).
  res.status(200).json(updated);
});

// Exporta el router para montarlo en la aplicación principal de Express (ej. /api/incidents).
export default router;