// Tipos de Express para tipar peticiones, respuestas y la función next en middlewares de error.
import { Request, Response, NextFunction } from "express";

// Clase de error de dominio personalizada que incluye código HTTP y detalles opcionales.
import { AppError } from "../errors/AppError";

// Middleware "catch-all" para rutas no registradas: se coloca después de todas las rutas válidas
// y responde con 404 en formato JSON consistente.
export function notFoundHandler(req: Request, res: Response): void {
  res.status(404).json({
    error: "Not Found",
    // Incluye el método HTTP y la URL original solicitada para facilitar el diagnóstico.
    message: `La ruta ${req.method} ${req.originalUrl} no existe.`,
  });
}

// Middleware global de manejo de errores en Express (se identifica por tener 4 parámetros: err, req, res, next).
export function errorHandler(
  // Se usa unknown en vez de any para obligar a verificar el tipo real del error antes de usarlo.
  err: unknown,
  // Prefijo "_" indica que estos parámetros son requeridos por la firma de Express pero no se usan aquí.
  _req: Request,
  res: Response,
  _next: NextFunction
): void {
  // Caso 1: Error operacional controlado lanzado explícitamente en el código con AppError.
  if (err instanceof AppError) {
    res.status(err.statusCode).json({
      error: err.message,
      // Solo adjunta la propiedad "details" si el error trae detalles definidos.
      ...(err.details ? { details: err.details } : {}),
    });
    return;
  }

  // Caso 2: JSON malformado en el cuerpo de la petición (por ejemplo, body-parser / express.json()
  // lanza un SyntaxError con status 400 cuando el cliente envía JSON roto).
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

  // Caso 3: Error inesperado / no controlado (bug, fallo interno, excepción no prevista).
  // Registra el error completo en los logs del servidor para investigación.
  console.error("Unhandled error:", err);

  // Responde con 500 genérico sin filtrar detalles internos ni stack traces sensibles al cliente.
  res.status(500).json({
    error: "Internal Server Error",
    message: "Ocurrió un error inesperado en el servidor.",
  });
}