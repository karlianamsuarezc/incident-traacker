# --- Etapa 1: Build (instalar dependencias y compilar TypeScript) ---
FROM node:20-alpine AS builder

WORKDIR /app

COPY package*.json ./
RUN npm ci

COPY tsconfig.json ./
COPY src ./src

RUN npm run build

# --- Etapa 2: Producción (imagen ligera con solo lo necesario) ---
FROM node:20-alpine AS runner

WORKDIR /app

ENV NODE_ENV=production
ENV PORT=4000

COPY package*.json ./
RUN npm ci --omit=dev

COPY --from=builder /app/dist ./dist

# Usuario no-root por buena práctica de seguridad
USER node

EXPOSE 4000

CMD ["node", "dist/index.js"]