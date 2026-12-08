// Importa Express y sus tipos Request/Response para construir el servidor HTTP y definir rutas.
import express, { Request, Response } from "express";

// Carga variables de entorno desde un archivo .env hacia process.env en desarrollo local.
import dotenv from "dotenv";

// Enrutador modular con los endpoints de incidencias (/api/incidents).
import incidentsRouter from "./routes/incidents.routes";

// Middlewares globales para rutas inexistentes (404) y manejo centralizado de errores.
import { errorHandler, notFoundHandler } from "./middlewares/errorHandler";

// Inicializa dotenv lo antes posible para que las variables estén disponibles al configurar la app.
dotenv.config();

// Crea la instancia principal de la aplicación Express.
const app = express();

// Toma el puerto desde entorno (útil en Docker o AWS) y usa 4000 como valor por defecto.
const PORT = Number(process.env.PORT) || 4000;

// Middleware incorporado para parsear cuerpos de petición en formato JSON y poblar req.body.
app.use(express.json());

// Middleware de CORS colocado antes de las rutas para que todas las respuestas (y preflight) lo incluyan.
app.use((req, res, next) => {
  // Permite el origen configurado en CORS_ORIGIN o "*" en entornos abiertos/locales.
  res.header("Access-Control-Allow-Origin", process.env.CORS_ORIGIN || "*");

  // Declara explícitamente los métodos HTTP usados por el cliente (incluyendo PATCH para resolver).
  res.header("Access-Control-Allow-Methods", "GET,POST,PATCH,OPTIONS");

  // Permite el encabezado Content-Type requerido en peticiones JSON.
  res.header("Access-Control-Allow-Headers", "Content-Type");

  // Responde de inmediato a las peticiones preflight OPTIONS con 204 No Content sin pasar a rutas.
  if (req.method === "OPTIONS") {
    res.sendStatus(204);
    return;
  }

  // Continúa hacia el siguiente middleware o ruta.
  next();
});

// Endpoint de health check para Docker healthcheck, balanceadores (ALB) o monitoreo de disponibilidad.
app.get("/health", (_req: Request, res: Response) => {
  res.status(200).json({
    status: "ok",
    // Tiempo en segundos que lleva activo el proceso Node.js actual.
    uptime: process.uptime(),
  });
});

// Monta el router de incidencias bajo el prefijo /api/incidents.
app.use("/api/incidents", incidentsRouter);

// Si ninguna ruta previa coincidió, captura la petición y responde 404 JSON.
app.use(notFoundHandler);

// Captura errores lanzados en rutas o middlewares previos y formatea la respuesta de error.
app.use(errorHandler);

// Inicia el servidor HTTP escuchando en el puerto configurado.
app.listen(PORT, () => {
  console.log(`Backend running on http://localhost:${PORT}`);
});