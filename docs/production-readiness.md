# Production Readiness and Integrations

This document distinguishes what is implemented in the repository from the external services and operational capabilities the owner must configure.

## Current implementation inventory

| Capability | Current state | Production decision |
|---|---|---|
| Property catalogue | Static TypeScript sample records | Connect an authorized CRM/MLS/property feed and define a sync strategy |
| Locations and developers | Static TypeScript sample records | Confirm source-of-truth ownership and update workflow |
| Lead capture | Express endpoint; local JSON file at `.data/leads.json` | Replace with durable database before real leads |
| Lead administration | No authenticated staff API/UI identified | Build RBAC-protected inbox, assignment, status, notes, export and audit |
| Email delivery | No provider integration verified | Select transactional email provider and configure verified sender/domain |
| CRM | No live CRM integration verified | Select CRM and map lead fields, consent, source attribution and lifecycle |
| SMS/WhatsApp | Contact CTA only; no verified messaging API | Use an approved provider and template/consent workflow if automation is required |
| Payments | No payment workflow or gateway integration verified | Not required for lead-generation MVP; if added, use hosted checkout/tokenization and signed webhooks |
| Maps/geocoding | No live Maps SDK/API integration verified | Add only if map discovery/address autocomplete is a product requirement |
| Analytics/ads | No verified analytics provider integration | Select analytics and consent-gate non-essential tracking |
| AI/Gemini | Dependency and AI Studio metadata exist, but no active server-side SDK usage was found in the reviewed application entry points | Remove unused dependency/metadata or implement a real server-side feature with quotas, safety and monitoring |
| File/media storage | Current site assets are bundled in repository | Use object storage/CDN for owner-managed property media at scale |
| Monitoring | No monitoring/alerting integration verified | Add structured logs, error tracking, uptime checks and alerts |

“Not verified” means there is no reliable implementation/configuration evidence in the current repository review. It does not mean the organization has no separate vendor account.

## Owner setup before launch

### 1. Hosting and domain
- Choose a Node.js hosting platform that supports a persistent long-running Express process.
- Configure Node.js 22.12+ and install dependencies from `bun.lock`.
- Set `NODE_ENV=production` and the platform-provided `PORT`.
- Attach the custom domain, enforce HTTPS, and configure DNS.
- Configure health monitoring against `/api/health`.
- Keep build output as a deployment artifact; do not commit `dist/` or `dist-server/`.

### 2. Database and lead operations — launch blocker
- Provision managed PostgreSQL in the target region.
- Add a migration tool and schema for leads, consent, source attribution, assignments, status history, notes and audit events.
- Store credentials in the hosting platform's secret manager.
- Implement staff authentication, RBAC and secure lead retrieval/update endpoints.
- Add backups, point-in-time recovery where available, retention and deletion workflows.
- Do not use the current local JSON file for production customer information. Local container filesystems may be ephemeral and do not provide safe concurrent writes or multi-instance consistency.

### 3. CRM and communications
Choose one CRM as the source of truth (for example HubSpot, Salesforce, or the client's existing CRM). Before enabling sync:
- Agree on field mapping and lifecycle stages.
- Use server-side credentials only.
- Use idempotency keys to prevent duplicate lead creation.
- Retry transient failures with bounded exponential backoff.
- Persist delivery state and provide a dead-letter/manual-retry path.
- Verify webhook signatures and reject replayed events.
- Configure a transactional email provider (for example Resend, Postmark, or Amazon SES) with SPF, DKIM and DMARC.
- If WhatsApp/SMS automation is needed, choose an approved provider and obtain the required opt-in before messaging.

### 4. Property inventory
- Confirm whether AWZAN owns a CRM feed, MLS subscription, developer feed or manual inventory process.
- Obtain API credentials and written permission for listing/media use.
- Define field mapping, currency, availability, property status, image rights, sync cadence and stale-listing rules.
- Keep sample showcase data visibly labeled until live data is verified.

### 5. Security and privacy
- Add schema-based server validation, rate limiting, bot protection and request-size limits.
- Add authenticated authorization for all staff operations.
- Add structured security/audit logging without logging personal data or secrets.
- Review cookie consent, privacy notice, retention, data-subject request and cross-border data transfer obligations with the business/legal owner.
- Configure CSP and other production headers; validate CORS and proxy configuration for the actual hosting topology.
- Scan dependencies and secrets in CI.

### 6. Operations
- Centralize logs and error reporting.
- Add uptime, latency, 5xx, lead-delivery and integration-failure alerts.
- Define database backup/restore and incident runbooks.
- Test deploy/rollback on staging before production.
- Add unit, API integration, end-to-end, accessibility and smoke tests.

## Suggested target architecture

Keep a modular monolith initially; microservices are unnecessary for this product's current scope.

```text
Browser (React)
    |
HTTPS / CDN / Reverse Proxy
    |
Node.js + Express
    |-- Public catalogue API
    |-- Lead intake API
    |-- Authenticated staff API (to build)
    |-- Integration adapters
    |
PostgreSQL ---- Object Storage / CDN
    |
Background worker / queue
    |-- CRM synchronization
    |-- Email / WhatsApp notifications
    |-- Property-feed synchronization
    |
Monitoring, audit events and alerts
```

Suggested backend modules when the backend grows:
- `server/config`: validated environment configuration
- `server/http`: app composition, middleware, routing and error handling
- `server/modules/leads`: domain, validation, application services and persistence
- `server/modules/properties`: catalogue and feed synchronization
- `server/modules/integrations`: CRM, email, messaging and property-feed adapters
- `server/infrastructure`: database, queue, storage, logging and observability

Keep provider-specific SDKs behind interfaces so vendor changes do not leak into business logic.

## Release gate

A release is not production-ready until:
- [ ] Typecheck and production build pass.
- [ ] Automated tests cover lead intake, validation, authorization and integration failures.
- [ ] Real lead storage is durable and backed up.
- [ ] Staff access is authenticated and role-checked.
- [ ] CRM/email delivery is verified end-to-end or deliberately disabled with a documented manual process.
- [ ] Sample listings are not misrepresented as live inventory.
- [ ] Privacy, consent, retention and deletion requirements are approved.
- [ ] TLS, secrets, monitoring, alerting and rollback are configured.
- [ ] A staging smoke test and restore test pass.
