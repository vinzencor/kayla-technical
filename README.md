# B2B Healthcare API

Multi-tenant healthcare backend built with NestJS, TypeORM, PostgreSQL, JWT auth, and RBAC.

## Features

- Schema-based multi-tenancy (`tenant_<slug>` schemas in one PostgreSQL database)
- Platform admin login and tenant onboarding flow
- Tenant user management and role assignment
- Patient record APIs protected with RBAC permissions
- Global response envelope and request validation
- Seed script for platform admin and sample tenant data

## Tech Stack

- NestJS 11
- TypeORM
- PostgreSQL
- JWT (`jsonwebtoken`)
- Password hashing (`bcryptjs`)

## Prerequisites

- Node.js 20+
- npm 10+
- PostgreSQL 14+

## Environment Variables

Create a `.env` file in project root.

```bash
PORT=3000

DB_HOST=localhost
DB_PORT=5432
DB_USER=postgres
DB_PASSWORD=postgres
DB_NAME=b2b_healthcare

JWT_SECRET=machine_test_secret
JWT_EXPIRES_IN_SECONDS=28800
```

## Run Locally

1. Install dependencies:

```bash
npm install
```

2. Start API in watch mode:

```bash
npm run start:dev
```

3. Seed initial data (in a second terminal):

```bash
npm run seed
```

4. Verify service:

```bash
curl -X GET http://localhost:3000/health
```

## Docker Setup

This repository includes:

- `Dockerfile` for the NestJS app
- `docker-compose.yml` for app + PostgreSQL
- `.dockerignore` for smaller/faster builds

### Run with Docker Compose

```bash
docker compose up --build -d
```

Check logs:

```bash
docker compose logs -f api
```

Run seed inside the API container:

```bash
docker compose exec api npm run seed
```

Stop services:

```bash
docker compose down
```

Stop and remove DB data volume:

```bash
docker compose down -v
```

## Default Platform Admin

The seed script creates or updates this platform admin user:

- Email: `rahul@gmail.com`
- Password: `123456789`

## Useful Scripts

```bash
npm run build
npm run start:dev
npm run start:prod
npm run seed
npm run test
npm run test:e2e
```

## API Flow (High Level)

1. `POST /auth/platform/login`
2. `POST /tenants`
3. `POST /tenants/:tenantSlug/admins`
4. `POST /auth/tenant/login`
5. `POST /users`
6. `PATCH /users/:id/role`
7. `GET/POST/PATCH /patients`

For full endpoint details and payloads, see `endoponts-and-designs.md`.

Import this collection into Postman:

- `postman/b2b-healthcare.postman_collection.json`
