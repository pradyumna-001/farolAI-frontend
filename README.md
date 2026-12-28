# Farol AI — Broker Dashboard

Web dashboard for Farol AI, an AI agent platform for insurance brokers.
The backend (agents, WhatsApp channel, multi-tenant API) lives in the
`farolAI` repository; this repository is the broker-facing panel.

## What it does

- Home with operational KPIs for the brokerage
- Approval queue for actions the agents propose (invoices, escalations, reports)
- Commissions by insurer, including expected-vs-received divergences
- Active and escalated claims
- Client portfolio with a per-client record (policies, claims, conversations)
- Agent status and activity log
- Settings and integrations
- Audit trail and regulatory export

## Stack

- Next.js (App Router) + TypeScript
- Consumes the Farol AI backend API over HTTPS
- Authentication: JWT issued by the backend, stored in an httpOnly cookie;
  every request is tenant-scoped by the backend

## Status

Scaffolding stage. Work is tracked in this repository's issues, in order:
foundation and login first, then the operational screens.
