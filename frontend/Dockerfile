# --- Etapa de dependencias (deps) ---
# Usa una imagen base ligera de Node.js 20 sobre Alpine Linux y la nombra "deps".
FROM node:20-alpine AS deps

# Establece /app como directorio de trabajo por defecto para las siguientes instrucciones.
WORKDIR /app

# Copia únicamente package.json y package-lock.json (si existe) para aprovechar la caché de Docker:
# si no cambian las dependencias, no se vuelve a ejecutar npm ci.
COPY package*.json ./

# Instala las dependencias exactas desde package-lock.json de forma limpia y reproducible.
RUN npm ci

# --- Etapa de build ---
# Inicia una nueva etapa limpia desde node:20-alpine nombrada "builder".
FROM node:20-alpine AS builder

WORKDIR /app

# Trae node_modules ya instalados desde la etapa "deps" sin volver a descargar paquetes.
COPY --from=deps /app/node_modules ./node_modules

# Copia todo el código fuente del frontend al directorio /app dentro de esta etapa.
COPY . .

# Argumento opcional en tiempo de build para definir la URL pública de la API (por defecto localhost:4000).
ARG NEXT_PUBLIC_API_URL=http://localhost:4000

# Expone NEXT_PUBLIC_API_URL como variable de entorno durante el build para que Next.js la embeba
# en el bundle del cliente si corresponde.
ENV NEXT_PUBLIC_API_URL=$NEXT_PUBLIC_API_URL

# Define la URL interna del backend para llamadas desde el servidor dentro de la red de Docker Compose.
ENV NEXT_PUBLIC_API_URL_SERVER=http://backend:4000

# Compila la aplicación Next.js para producción (generando .next y la salida standalone si está habilitada).
RUN npm run build

# --- Etapa de ejecución (runner) ---
# Etapa final mínima: no incluye código fuente innecesario ni herramientas de build pesadas.
FROM node:20-alpine AS runner

WORKDIR /app

# Configura el entorno de ejecución en modo producción y el puerto interno de escucha.
ENV NODE_ENV=production
ENV PORT=3000

# Copia los archivos estáticos públicos (imágenes, íconos, etc.) desde la etapa "builder".
COPY --from=builder /app/public ./public

# Copia el servidor autónomo generado por Next.js (output: "standalone") y sus dependencias mínimas.
COPY --from=builder /app/.next/standalone ./

# Copia los assets estáticos generados por Next.js (.next/static) en la ruta esperada por server.js.
COPY --from=builder /app/.next/static ./.next/static

# Cambia al usuario no-root "node" por buena práctica de seguridad (evita correr como root en el contenedor).
USER node

# Documenta que el contenedor escucha en el puerto 3000 (no publica puertos al host por sí solo).
EXPOSE 3000

# Arranca el servidor Node standalone de Next.js al iniciar el contenedor.
CMD ["node", "server.js"]