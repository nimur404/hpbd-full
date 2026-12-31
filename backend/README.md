# HelpConnect Backend

NestJS REST API for HelpConnect, using PostgreSQL and Prisma. It provides account registration and sign-in, revocable bearer sessions, profile/dashboard APIs, organizations, paid service providers, and admin-managed service categories.

## Stack and requirements

- Node.js 20.19 or newer
- npm
- PostgreSQL
- NestJS 11, Prisma 7, TypeScript

## Configure and run

From this directory:

```powershell
npm install
Copy-Item .env.example .env
```

Set `DATABASE_URL` in `.env` to a PostgreSQL database you control. The default API port is `3001`, and the allowed browser origin defaults to `http://localhost:3000`.

For a fresh development database, create it, then apply the committed migrations and generate the client:

```bash
npx prisma migrate deploy
npx prisma generate
npm run start:dev
```

The API listens at `http://localhost:3001/api/v1`. The health endpoint is `GET /api/v1/health`.

For a new schema change, edit `prisma/schema.prisma`, create a development migration with `npx prisma migrate dev --name describe_change`, and commit the schema and migration together. Use `npx prisma migrate deploy` for an environment with committed migrations. Check `npx prisma migrate status` before deployment. Do not point development migrations at a production database.

## Authentication

Registration and login return an opaque random bearer token. The API stores only its SHA-256 hash in `auth_sessions`; passwords are hashed with bcrypt. Sessions expire after 30 days. Send the token on protected requests:

```http
Authorization: Bearer <token>
```

Registration body:

```json
{
  "name": "Amina Rahman",
  "email": "amina@example.com",
  "phone": "+8801700000000",
  "password": "a-long-password",
  "role": "USER"
}
```

Set `role` to `VOLUNTEER`, `ORGANIZATION`, or `PAID_SERVICE` to start that account's onboarding; it defaults to `USER`. Admin accounts cannot be created through public registration. Passwords must contain 10–72 characters and no more than 72 UTF-8 bytes.

### Create the first admin

Set a long, one-time `ADMIN_BOOTSTRAP_TOKEN` in the backend environment. Call `POST /api/v1/auth/bootstrap-admin` once with that value in the `x-admin-bootstrap-token` header and a JSON body containing `name`, `email`, and a 12+ character `password`. The endpoint refuses to run without the configured token and refuses to create another admin after an admin exists. Sign in normally, then open `/admin` to manage service categories.

## API routes

All successful responses use `{ "success": true, "data": ... }`. Errors use `{ "success": false, "error": ... }`. Protected routes require a valid bearer token.

| Method | Path | Auth | Purpose |
| --- | --- | --- | --- |
| GET | `/health` | No | Health check |
| POST | `/auth/register` | No | Create a USER, VOLUNTEER, ORGANIZATION, or PAID_SERVICE account and session |
| POST | `/auth/bootstrap-admin` | Bootstrap token | Create the first admin account; one-time |
| POST | `/auth/login` | No | Verify credentials and create a session |
| GET | `/auth/me` | Yes | Return the signed-in account |
| POST | `/auth/logout` | Yes | Revoke the current session |
| POST | `/auth/change-password` | Yes | Change password and revoke all account sessions |
| GET | `/users/me` | Yes | Get the caller's profile |
| PATCH | `/users/me` | Yes | Update own name, email, or phone |
| GET | `/dashboard` | Yes | Get account, volunteer profile, and onboarding status |
| GET | `/volunteers` | No | Browse profiles; optional `location` and `available=true/false` filters |
| GET | `/volunteers/me` | Volunteer | Get the caller's volunteer profile |
| PUT | `/volunteers/me/profile` | Volunteer | Create or update the caller's volunteer profile |
| GET | `/service-categories` | No | Browse active service categories |
| GET | `/service-categories/admin` | Admin | Browse active and archived categories |
| POST | `/service-categories` | Admin | Add a service category |
| PATCH | `/service-categories/:id` | Admin | Edit or activate a category |
| DELETE | `/service-categories/:id` | Admin | Archive a category |
| GET | `/paid-services?category=:slug` | No | Browse paid service providers by category or location |
| GET | `/paid-services/me` | Paid service | Get own provider profile |
| PUT | `/paid-services/me/profile` | Paid service | Save a profile with multiple category slugs |

The volunteer profile accepts `phone`, `location`, `bio`, `skills` (string array), `availability`, `radiusKm` (1–100), and optional `isAvailable`. Public listings include volunteer name and contact details so people can follow up. Only information volunteers choose to provide should be entered.

## Frontend connection

The frontend uses `NEXT_PUBLIC_API_URL` as the API origin. For local development, set it to `http://localhost:3001` in `Front-end/.env`. The frontend stores its bearer token in the existing persisted Redux auth state and also sets an HttpOnly `session` cookie through its Next.js route so dashboard navigation can be protected.

## Current scope

Email verification and email-based password recovery are not enabled because this project has no email delivery provider configured. Password changes are available to authenticated users through the API.
