# incident-traacker
challenge

# Incident Tracker

Aplicación full-stack contenerizada para gestionar y resolver incidencias técnicas, construida con **Express + TypeScript** en el backend y **Next.js (App Router) + Tailwind CSS** en el frontend, orquestada con **Docker Compose** y diseñada para desplegarse en **AWS**.

---

## Arquitectura en AWS

![Arquitectura en AWS](./architecture.png)

```mermaid
flowchart TB
    User["Usuario / Navegador"] --> DNS["Route 53 + ACM (HTTPS)"]
    DNS --> ALB["Application Load Balancer"]

    subgraph VPC["Amazon VPC"]
        subgraph PubSub["Subredes Públicas"]
            ALB
            NAT["NAT Gateway"]
        end

        subgraph PrivSub["Subredes Privadas"]
            FE["ECS Fargate · Frontend<br/>Next.js App Router (:3000)"]
            BE["ECS Fargate · Backend<br/>Express + TypeScript (:4000)"]
            DB[("Amazon RDS<br/>PostgreSQL Multi-AZ")]
        end
    end

    ECR["Amazon ECR<br/>Imágenes Docker"] -.-> FE
    ECR -.-> BE
    SM["Secrets Manager &<br/>CloudWatch"] -.-> BE

    ALB -->|"/*"| FE
    ALB -->|"/api/*"| BE
    BE --> DB
    FE -.->|"SSR / API"| BE
```

### Componentes clave
* **Amazon VPC:** Separa tráfico público (ALB y NAT Gateway) de cargas privadas (ECS Fargate y RDS).
* **Amazon ECS (Fargate):** Ejecuta los contenedores de frontend y backend sin administrar servidores EC2, con *health checks* sobre `/health`.
* **Application Load Balancer + ACM + Route 53:** Terminación HTTPS y enrutamiento de rutas hacia frontend (`/*`) y backend (`/api/*`).
* **Amazon RDS (PostgreSQL):** Persistencia relacional en subred privada con respaldo y alta disponibilidad Multi-AZ.
* **Amazon ECR, Secrets Manager y CloudWatch:** Registro de imágenes Docker, gestión segura de secretos/variables y centralización de logs y métricas.

---

## Estructura del Proyecto

```text
incident-tracker/
├── backend/              # API REST con Express y TypeScript
├── frontend/             # Interfaz con Next.js (App Router) y Tailwind CSS
└── docker-compose.yml    # Orquestación local de servicios y red compartida
```

---

## Ejecución con Docker Compose

Desde la raíz del proyecto:

```bash
docker compose up --build
```

* **Frontend:** `http://localhost:3000`
* **Backend API:** `http://localhost:4000`
* **Healthcheck:** `http://localhost:4000/health`

Para detener y limpiar los contenedores:

```bash
docker compose down
```

---

## Ejecución Local (sin Docker)

1. **Backend:**
   ```bash
   cd backend
   npm install
   npm run dev
   ```
2. **Frontend:**
   ```bash
   cd frontend
   npm install
   npm run dev
   ```