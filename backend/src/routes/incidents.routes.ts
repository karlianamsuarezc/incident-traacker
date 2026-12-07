import { Router, Request, Response } from "express";
import {
  createIncident,
  listIncidents,
  resolveIncident,
} from "../data/incidentsStore";
import { Severity } from "../types/incident";

const router = Router();
const ALLOWED_SEVERITIES: Severity[] = ["LOW", "MEDIUM", "HIGH"];

// GET /api/incidents?status=OPEN|RESOLVED
router.get("/", (req: Request, res: Response) => {
  const rawStatus = req.query.status;

  if (rawStatus !== undefined) {
    if (typeof rawStatus !== "string") {
      res.status(400).json({
        error: "Validation failed",
        details: ["El parámetro 'status' debe ser un texto."],
      });
      return;
    }

    const normalized = rawStatus.toUpperCase();
    if (normalized !== "OPEN" && normalized !== "RESOLVED") {
      res.status(400).json({
        error: "Validation failed",
        details: ["El parámetro 'status' solo puede ser OPEN o RESOLVED."],
      });
      return;
    }

    res.status(200).json(listIncidents(normalized));
    return;
  }

  res.status(200).json(listIncidents());
});

// POST /api/incidents
router.post("/", (req: Request, res: Response) => {
  const { title, description, severity } = req.body ?? {};
  const errors: string[] = [];

  if (typeof title !== "string" || title.trim().length < 5) {
    errors.push("El campo 'title' es obligatorio y debe tener al menos 5 caracteres.");
  }

  if (typeof severity !== "string" || !ALLOWED_SEVERITIES.includes(severity as Severity)) {
    errors.push("El campo 'severity' debe ser LOW, MEDIUM o HIGH.");
  }

  if (description !== undefined && typeof description !== "string") {
    errors.push("El campo 'description' debe ser un texto.");
  }

  if (errors.length > 0) {
    res.status(400).json({
      error: "Validation failed",
      details: errors,
    });
    return;
  }

  const created = createIncident({
    title,
    description,
    severity: severity as Severity,
  });

  res.status(201).json(created);
});

// PATCH /api/incidents/:id/resolve
router.patch("/:id/resolve", (req: Request, res: Response) => {
  const rawId = req.params.id;
  const id = Array.isArray(rawId) ? rawId[0] : rawId;

  if (!id || typeof id !== "string") {
    res.status(400).json({
      error: "Invalid id",
      message: "El identificador de la incidencia no es válido.",
    });
    return;
  }

  const updated = resolveIncident(id);

  if (!updated) {
    res.status(404).json({
      error: "Incident not found",
      message: `No se encontró una incidencia con id '${id}'.`,
    });
    return;
  }

  res.status(200).json(updated);
});

export default router;