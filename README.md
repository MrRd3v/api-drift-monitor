# ⚙️ Drift Monitor - Backend API

<div align="center">

[![Node.js](https://img.shields.io/badge/Node.js-20.x%2B-339933?style=flat-square&logo=node.js&logoColor=white)](https://nodejs.org/)
[![Express](https://img.shields.io/badge/Express-5.2-000000?style=flat-square&logo=express&logoColor=white)](https://expressjs.com/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.9-blue?style=flat-square&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Prisma](https://img.shields.io/badge/Prisma-5.22-2D3748?style=flat-square&logo=prisma&logoColor=white)](https://www.prisma.io/)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL%2FNeon-Database-336791?style=flat-square&logo=postgresql&logoColor=white)](https://neon.tech/)
[![Gemini AI](https://img.shields.io/badge/Gemini_AI-Generative_AI-8E75B2?style=flat-square&logo=google&logoColor=white)](https://ai.google.dev/)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg?style=flat-square)](./LICENSE)

Motor backend robusto para la detección automatizada de desviaciones (drifts) en APIs, análisis de severidad con Inteligencia Artificial y gestión de esquemas con Prisma y PostgreSQL.

</div>

> [!NOTE]
> Este repositorio corresponde al motor backend del ecosistema. Puedes consultar la interfaz web en [MrRd3v/frontend-drift-monitor](https://github.com/MrRd3v/frontend-drift-monitor).
> 🚀 **Demo en vivo:** [Próximamente en Vercel](https://vercel.com)

---

## 🏗️ Diagrama de Arquitectura

El ecosistema conecta de forma segura el panel frontend con el motor backend y la base de datos:

```mermaid
flowchart LR
    subgraph "Frontend Ecosystem"
        A["Usuario / Navegador"] -->|"Petición HTTP SSR"| B["frontend-drift-monitor\n(Next.js App Router)"]
    end

    subgraph "Backend API & Engine"
        B -->|"Fetch con x-api-key"| C["api-drift-monitor\n(Express Server)"]
        C -->|"Persistencia Prisma"| D["Neon PostgreSQL\n(User, Endpoint, SchemaSnapshot)"]
        C -->|"Análisis de Cambios"| E["Gemini AI\n(Generative AI Analysis)"]
    end
```

---

## ✨ Características Principales

- **Detección de Drift por Hash:** Comparación estructurada de payloads y esquemas JSON para identificar campos agregados, modificados o eliminados.
- **Análisis Inteligente con IA:** Integración nativa con Google Gemini AI para evaluar el impacto y severidad de los cambios en los contratos de API.
- **Persistencia Robusta con Prisma:** Gestión eficiente de entidades relacionales (`User`, `Endpoint`, `SchemaSnapshot`) conectadas a PostgreSQL (Neon).
- **Seguridad por Autenticación de API Key:** Middleware dedicado que valida rigurosamente las peticiones entrantes mediante la cabecera `x-api-key`.

---

## 🔐 Variables de Entorno

Copia el archivo `.env.example` como `.env` y configura los siguientes parámetros:

| Variable | Descripción | Obligatoria | Valor de Ejemplo |
| :--- | :--- | :---: | :--- |
| `PORT` | Puerto en el que se ejecuta el servidor Express. | **Sí** | `3000` |
| `API_KEY_SECRET` | Clave secreta requerida en la cabecera `x-api-key` para autenticar peticiones. | **Sí** | `your_backend_api_key_secret_here` |
| `DATABASE_URL` | URL de conexión a la base de datos PostgreSQL (Prisma). | **Sí** | `postgresql://user:password@localhost:5432/drift_monitor?sslmode=prefer` |
| `REDIS_URL` | URL de conexión a Redis (para colas de trabajo BullMQ). | **No** | `redis://default:password@localhost:6379` |
| `GEMINI_API_KEY` | Clave de API para Google Generative AI (análisis de drifts). | **No** | `your_gemini_api_key_here` |
| `STRIPE_SECRET_KEY` | Clave secreta de Stripe para webhooks de facturación/suscripción. | **No** | `sk_test_placeholder_key_here` |
| `STRIPE_WEBHOOK_SECRET` | Secreto de webhooks de Stripe. | **No** | `whsec_placeholder_secret_here` |

---

## 🌐 Referencia de Endpoints

| Método HTTP | Ruta | Cabeceras Requeridas | Descripción |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/drifts` | `x-api-key: <API_KEY_SECRET>` | Retorna la lista completa de snapshots e historial de drifts registrados. |
| `GET` | `/api/endpoints` | `x-api-key: <API_KEY_SECRET>` | Retorna el listado de endpoints activos monitoreados en el sistema. |

---

## 🚀 Instalación y Ejecución Local

Sigue estos pasos para clonar y levantar el backend en tu entorno local:

1. **Clona el repositorio:**
   ```bash
   git clone https://github.com/MrRd3v/api-drift-monitor.git
   cd api-drift-monitor
   ```

2. **Instala las dependencias:**
   ```bash
   npm install
   ```

3. **Configura las variables de entorno:**
   Copia el archivo de ejemplo a `.env`:
   ```bash
   cp .env.example .env
   ```
   Edita `.env` con tus credenciales reales (Neon DB, Redis, Gemini, etc.).

4. **Genera el cliente de Prisma:**
   ```bash
   npx prisma generate
   ```

5. **Inicia el servidor de desarrollo:**
   ```bash
   npm run start
   ```
   El servidor API se ejecutará en [http://localhost:3000](http://localhost:3000).

---

## 📄 Licencia

Este proyecto está bajo los términos de la [Licencia MIT](./LICENSE).
