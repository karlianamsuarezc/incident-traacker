// Define una clase de error personalizada que hereda de la clase nativa Error de JavaScript/TypeScript,
// permitiendo adjuntar códigos HTTP y detalles estructurados para respuestas de API consistentes.
export class AppError extends Error {
  // Código de estado HTTP asociado al error (ej. 400, 404, 500); readonly evita mutarlo por accidente.
  public readonly statusCode: number;

  // Lista opcional de mensajes adicionales (útil, por ejemplo, para errores de validación de campos).
  public readonly details?: string[];

  // Constructor que inicializa el error con mensaje, código HTTP por defecto (500) y detalles opcionales.
  constructor(message: string, statusCode = 500, details?: string[]) {
    // Llama al constructor de Error para configurar el mensaje y la cadena de prototipos base.
    super(message);

    // Sobrescribe el nombre del error (por defecto es "Error") para identificarlo fácilmente en logs.
    this.name = "AppError";

    // Asigna el código de estado HTTP y los detalles opcionales a la instancia.
    this.statusCode = statusCode;
    this.details = details;

    // Captura el stack trace omitiendo frames internos del constructor para que apunte al punto
    // real donde se lanzó el error (característico de entornos V8 como Node.js).
    Error.captureStackTrace(this, this.constructor);
  }
}