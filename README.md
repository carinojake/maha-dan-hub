# Maha Dan Hub (Master Hub)

Web hub & control center for **Maha Dan Panpaph (มหาแดนพันภพ)** built with **Next.js 16**, **React 19**, **Tailwind CSS v4**, and **Prisma (PostgreSQL)**.

## Key Modules (`src/app/`)

- `/` — Master Hub landing page
- `/control-hub` — Control Hub
- `/admin` — Admin panel
- `/story` — Story & lore management
- `/character-library` — Character library
- `/arsenal` — Arsenal & equipment
- `/bestiary` — Bestiary
- `/maps` — World & scene maps
- `/act1-slice` – `/act10-slice` — Act 1 to Act 10 vertical slices
- `/api` — Backend API routes

## Getting Started

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Configure environment variables:**
   Copy `.env.example` to `.env` and fill in your local values:
   ```bash
   cp .env.example .env
   ```

3. **Database setup (Prisma + PostgreSQL):**
   ```bash
   npx prisma migrate deploy
   npm run db:seed
   ```

4. **Run the development server:**
   ```bash
   npm run dev
   # or run all services
   npm run dev:all
   ```

## Available Scripts

| Script | Description |
| --- | --- |
| `npm run dev` | Start Next.js development server |
| `npm run dev:all` | Run `scripts/start-all.sh dev` |
| `npm run build` | Build production bundle |
| `npm run start` | Start Next.js production server |
| `npm run start:all` | Run `scripts/start-all.sh start` |
| `npm run lint` | Run ESLint |
| `npm run test` | Run Vitest tests |
| `npm run db:seed` | Seed database via `prisma/seed.ts` |
