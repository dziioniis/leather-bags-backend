# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

TypeScript/Express.js REST API backend for "Funt Coffee" — an e-commerce platform (coffee, accessories, merch) with payment processing, shipping, and admin features. Targets Node 18.

## Commands

- **Dev server**: `npm run dev` (nodemon, port 3001)
- **Build**: `npm run build` (esbuild bundle)
- **Start**: `npm start` (compiles with etsc, runs dist/bin/server.js)
- **No test suite** is configured.

## Architecture

**Layered pattern**: Routes → Controllers → Services → Repositories → Database (Drizzle ORM + PostgreSQL).

- `src/routes/` — Express route definitions (10 files: auth, clients, orders, products, contents, etc.)
- `src/controllers/` — Request handlers grouped by domain (clients/, contents/, information/, orders/, products/, promotions/)
- `src/service/` — Business logic and external integrations (Mono bank payments, Novaposhta shipping, Google Merchant, email via nodemailer, TurboSMS, Telegram bot)
- `src/data/repositories/` — Data access layer (21 repositories using Drizzle ORM)
- `src/data/tables/` — Drizzle schema definitions for all tables
- `src/models/` — Joi validation schemas
- `src/middlewares/` — Auth (JWT), validation, error handling
- `src/interfaces/` — TypeScript interfaces
- `src/cronJobs/` — Scheduled tasks (reminder emails every 2 months, daily Google feed update)

## Database

PostgreSQL via Drizzle ORM (`postgres.js` driver). Connection configured in `src/db/connecting.ts` using `DATABASE_URL` env var. A secondary DB connection exists for data sync/duplication. No migration files — schema is defined inline in `src/data/tables/`.

Product types are enum-based: coffee, accessory, merch, black_fox — each with a separate details table (tblCoffeeDetails, tblAccessoryDetails, etc.).

## Authentication

JWT-based with access (1d) and refresh (14d) tokens. Passwords hashed with PBKDF2 (crypto module + `PASS_SALT`). Tokens stored in httpOnly cookies. Google OAuth and Facebook OAuth also supported.

## External Integrations

- **Mono Bank** (`src/service/mono/`): Payment processing with webhook callbacks
- **Novaposhta** (`src/service/novaposhta/`): Ukrainian delivery service API for shipping
- **Google Merchant** (`src/service/GoogleService.ts`): Product feed management
- **TurboSMS** (`src/service/SmsSrevice.ts`): SMS notifications
- **Telegram** (`src/service/botTelegram.ts`): Order notification bot

## Deployment

CI/CD via GitHub Actions (`.github/workflows/pipeline.yml`): push to `main` → Docker build → deploy via Dokku SSH. Two Dockerfiles exist: `Dockerfile` (Dokku) and `Dockerfile-railway` (Railway platform).

## Environment

See `.env_example` for all required variables. Key groups: database, JWT secrets, email SMTP, Google OAuth/Merchant, Mono bank token, Novaposhta API, TurboSMS.

## Code Style

Prettier configured: 2-space indent, 80-char width, single quotes, trailing commas. CORS whitelist includes specific vercel.app, funt.coffee, and localhost origins (configured in `src/app.ts`).
