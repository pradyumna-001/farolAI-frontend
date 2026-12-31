# Farol AI — Broker Dashboard

Web dashboard for Farol AI, an AI agent platform for insurance brokers.
The backend (agents, WhatsApp channel, multi-tenant API) lives in the
`farolAI` repository; this repository is the broker-facing panel.

## What it does

- Home with operational KPIs for the brokerage
- Approval queue for actions the agents propose (invoices, escalations, reports)
- Commissions by insurer, with statement divergences to review
- Active and escalated claims
- Client portfolio with a per-client record (policies, claims, conversations)
- Agent status and activity log
- Settings and integrations
- Audit trail and regulatory export

## Stack

- Next.js (App Router) + TypeScript
- Consumes the Farol AI backend API over HTTPS
- Authentication: JWT issued by the backend, stored in an httpOnly cookie;
  every request is tenant-scoped by the backend. The token never reaches
  browser JavaScript: login and API calls go through Next route handlers
  and server components.

## Running locally

```bash
npm install
cp .env.example .env   # set FAROL_API_BASE_URL to the backend origin
npm run dev
```

Quality gates: `npm run lint`, `npm run typecheck`, `npm test`,
`npm run build`.

## Status

All nine broker panel screens are implemented (issues #1–#9): foundation,
Home KPIs, the approval queue, commissions, claims, the client portfolio,
agent status, settings and integrations (configured/not-configured state
only, never credential values) and the audit trail with regulatory CSV
export.
