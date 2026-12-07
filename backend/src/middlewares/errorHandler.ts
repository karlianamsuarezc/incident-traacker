import { Request, Response, NextFunction } from "express";
import { AppError } from "../errors/AppError";

export function notFoundHandler(req: Request, res: Response): void {
  res.status(404).json({
    error: "Not Found",
    message: `La ruta ${req.method} ${req.originalUrl} no existe.`,
  });
}

export function errorHandler(
  err: unknown,
  _req: Request,
  res: Response,
  _next: NextFunction
): void {
  if (err instanceof AppError) {
    res.status(err.statusCode).json({
      error: err.message,
      ...(err.details ? { details: err.details } : {}),
    });
    return;
  }

  // Manejo por si Express recibe un JSON malformado en el body
  if (
    typeof err === "object" &&
    err !== null &&
    "status" in err &&
    err.status === 400
  ) {
    res.status(400).json({
      error: "Invalid JSON payload",
      message: "El cuerpo de la petición no tiene un formato JSON válido.",
    });
    return;
  }

  console.error("Unhandled error:", err);

  res.status(500).json({
    error: "Internal Server Error",
    message: "Ocurrió un error inesperado en el servidor.",
  });
}