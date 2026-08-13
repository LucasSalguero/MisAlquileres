# Rental Manager — Gestión de Alquileres Inmobiliarios

Aplicación web para que el dueño/administrador de propiedades controle **pagos, inquilinos y contratos** desde un panel central.

## Arquitectura

```
rental-manager/
├── backend/     → API REST (Node.js + Express + TypeScript + Prisma + PostgreSQL)
└── frontend/    → Panel de administrador (Next.js 15 App Router + React + TS + Tailwind)
```

- **Backend**: arquitectura en capas (Controller → Service → Repository) por módulo de negocio.
- **Frontend**: consume la API vía `src/lib/api.ts`, protegido por JWT guardado en cookie y validado en `middleware.ts`.
- **Base de datos**: PostgreSQL, modelada con Prisma (`backend/prisma/schema.prisma`).

## Módulos implementados (MVP)

| Módulo | Backend | Frontend |
|---|---|---|
| Autenticación (login/registro, JWT, rol ADMIN) | `src/modules/auth` | `/login`, `/register` |
| Propiedades (CRUD) | `src/modules/properties` | `/properties` |
| Inquilinos (CRUD, contratos) | `src/modules/tenants` | `/tenants` |
| Pagos (registro manual, estado) | `src/modules/payments` | `/payments` |
| Dashboard (ingresos, ocupación, morosos, vencimientos) | `src/modules/dashboard` | `/dashboard` |

## Requisitos previos

- Node.js 18 o superior
- PostgreSQL corriendo localmente (o accesible por conexión remota)
- npm

## 1. Backend — instalación y arranque

Abrí una terminal (Git Bash) en `backend/`:

```bash
cd backend

# Instalar dependencias
npm install

# Crear el archivo de variables de entorno
cp .env.example .env
```

Editá `.env` y colocá tu cadena de conexión real a PostgreSQL:

```
DATABASE_URL="postgresql://usuario:password@localhost:5432/rental_manager?schema=public"
JWT_SECRET="un-secreto-largo-y-aleatorio"
```

Luego generá el cliente de Prisma y aplicá las migraciones (esto crea las tablas `users`, `properties`, `tenants`, `payments`):

```bash
npx prisma generate
npx prisma migrate dev --name init
```

Iniciar el servidor en modo desarrollo (con recarga automática):

```bash
npm run dev
```

La API quedará disponible en `http://localhost:4000/api/v1`.
Podés verificar que está viva en `http://localhost:4000/health`.

Otros comandos útiles:

```bash
npx prisma studio     # Explorador visual de la base de datos
npm run build          # Compila TypeScript a /dist
npm start               # Corre la versión compilada (producción)
```

## 2. Frontend — instalación y arranque

En **otra** terminal, ubicate en `frontend/`:

```bash
cd frontend

# Instalar dependencias
npm install

# Crear el archivo de variables de entorno
cp .env.local.example .env.local
```

Verificá que `.env.local` apunte a tu backend:

```
NEXT_PUBLIC_API_URL=http://localhost:4000/api/v1
```

Iniciar en modo desarrollo:

```bash
npm run dev
```

El panel quedará disponible en `http://localhost:3000`. La ruta raíz (`/`) redirige automáticamente a `/login`.

## 3. Flujo de uso inicial

1. Entrá a `http://localhost:3000/register` y creá la cuenta del administrador (dueño).
2. Iniciá sesión en `/login`.
3. Cargá tus propiedades en el módulo **Propiedades**.
4. Asigná inquilinos a esas propiedades en **Inquilinos** (esto marca automáticamente la propiedad como "Alquilada").
5. Registrá los pagos mensuales en **Pagos**.
6. El **Dashboard** se actualiza automáticamente con ingresos del mes, % de ocupación, morosos y contratos por vencer.

## Próximos pasos sugeridos

- Integrar una pasarela de pago real (Mercado Pago / Stripe) sobre el módulo de Pagos.
- Agregar notificaciones automáticas (email/WhatsApp) para contratos por vencer y pagos atrasados.
- Subida de archivos (contrato firmado, comprobantes de pago) — se puede integrar con S3 o similar.
- Tests automatizados (Jest + Supertest en backend, Playwright en frontend).
- Dockerizar backend + PostgreSQL con `docker-compose` para facilitar el setup.
