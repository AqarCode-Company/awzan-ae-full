# AWZAN Real Estate

Luxury UAE real-estate consultancy experience for discovering residential properties, locations, developers, advisory services, and submitting buyer or investor inquiries.

> **Deployment status:** the repository currently contains a React/Vite frontend and an Express server in one Node.js application. Property and developer content is sample showcase data. Lead submissions are currently stored in a local JSON file, so a durable production database and a secure lead-management workflow are required before accepting real customer data in production.

## Technology

- React 19, TypeScript, React Router
- Vite 8 and Tailwind CSS 4
- Express 4 API and Node.js
- Bun lockfile for reproducible dependency installation
- Motion, GSAP, and Lucide icons
- Local TypeScript data catalogue; no verified live MLS/CRM feed

## Requirements

- Node.js 22.12 or newer
- Bun (use the version selected by the team and CI)

## Local development

```bash
bun install --frozen-lockfile
cp .env.example .env
bun run dev
```

The application starts on `http://localhost:3000` by default. Set `PORT` to use another port.

## Build and run production

```bash
bun install --frozen-lockfile
bun run typecheck
bun run build
NODE_ENV=production PORT=3000 bun run start
```

The build produces:
- `dist/`: optimized Vite frontend
- `dist-server/server.js`: bundled Express entry point

Run the server as a long-lived Node.js process. The Express process serves the API and the built single-page application. Do not deploy this repository as a static-only website unless the API is separately hosted and the frontend API base URL is configured accordingly.

## API surface

- `GET /api/health`
- `GET /api/site-config`
- `GET /api/locations` and `GET /api/locations/:slug`
- `GET /api/developers` and `GET /api/developers/:slug`
- `GET /api/services` and `GET /api/services/:slug`
- `GET /api/properties` and `GET /api/properties/:slug`
- `POST /api/leads`
- `GET /api/architecture-summary`
- `GET /robots.txt` and `GET /sitemap.xml`

The current API catalogue is mostly read-only and backed by in-repository sample data. The lead endpoint writes to `.data/leads.json`; this is a local development/demo implementation, not a production-grade CRM or database.

## Production blockers

Do not collect or process real customer leads until the following are addressed:

1. Replace local JSON lead storage with a managed durable database (PostgreSQL is the recommended default) and schema migrations.
2. Add authenticated, role-based lead-management endpoints and an auditable admin workflow. There is currently no secure API for staff to retrieve/manage submitted leads.
3. Add server-side rate limiting, request schema validation, abuse protection, and privacy/retention controls to the public lead endpoint.
4. Configure transactional email and/or CRM delivery with retries, idempotency, failure monitoring, and consent-aware data handling.
5. Replace sample property, developer, and location records with an authorized source of truth (CRM/MLS/property feed) before advertising inventory as live.
6. Configure production domain, TLS, reverse proxy, trusted proxy behavior, logs, alerts, backups, and restore procedures.
7. Review privacy/cookie consent implementation and ensure analytics/marketing scripts only run after the applicable consent.

See [Production readiness and integrations](docs/production-readiness.md) for the owner checklist.

## Repository layout

```text
.
├── public/                 # Static public assets
├── src/
│   ├── components/         # Shared UI, layout, forms, property components
│   ├── context/            # Locale, theme, favorites, compare and consent state
│   ├── data/               # Current sample catalogue and business content
│   ├── i18n/               # English and Arabic copy
│   ├── pages/              # Route-level pages
│   └── types/              # Shared TypeScript contracts
├── server.ts               # Express API and production static hosting
├── vite.config.ts
└── package.json
```

## Quality checks

```bash
bun run typecheck
bun run build
```

Automated unit/integration tests, accessibility checks, and end-to-end browser tests still need to be introduced. The CI workflow currently validates typechecking and production compilation; a green build is not a substitute for those missing tests.
