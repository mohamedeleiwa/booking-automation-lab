# Booking Automation Lab


[![Quality checks](https://github.com/mohamedeleiwa/booking-automation-lab/actions/workflows/quality.yml/badge.svg)](https://github.com/mohamedeleiwa/booking-automation-lab/actions/workflows/quality.yml)

A working reservation-to-automation project by [Mohamed Eleiwa](https://github.com/mohamedeleiwa): a browser form sends a request to a dependency-free Node.js API, the API enforces real booking rules, creates automation events, and can forward them to an n8n, Make or custom webhook.

[Live frontend demo](https://mohamedeleiwa.github.io/booking-automation-lab/) · [Portfolio](https://mohamedeleiwa.github.io/portfolio/)

> GitHub Pages serves only the frontend, so the hosted page clearly switches to demo mode. Run the project locally for the real API and webhook forwarding.

## What it proves

- Frontend form UX connected to a real HTTP API
- Server-side validation, not browser-only checks
- Closed-day and counter-capacity business rules
- Structured automation events for confirmation, reminder and CRM steps
- Optional webhook forwarding through an environment variable
- Automated tests for the reservation rules and event contract
- No runtime dependencies

## Architecture

```text
Browser form
    │ POST /api/reservations
    ▼
Node.js API ── validates date, time, guests and seating
    │
    ├── reservation.received
    ├── reservation.confirmation_requested
    ├── reservation.reminder_scheduled
    └── crm.contact_upsert_requested
    │
    └── optional POST to AUTOMATION_WEBHOOK_URL (n8n / Make / custom)
```

## Run locally

```bash
npm start
```

Open `http://localhost:3000`.

Forward events to a webhook:

```bash
AUTOMATION_WEBHOOK_URL="https://your-n8n-instance/webhook/reservations" npm start
```

Never commit a real webhook URL or secret. Use environment variables.

## API example

```bash
curl -X POST http://localhost:3000/api/reservations \
  -H 'content-type: application/json' \
  -d '{"name":"Mo Test","email":"mo@example.com","date":"2026-12-24","time":"19:30","guests":2,"seating":"counter"}'
```

Invalid requests return `422` with machine-readable error codes such as `closed_day` or `counter_capacity`.

## n8n workflow

Import [`workflows/n8n-reservation-workflow.json`](workflows/n8n-reservation-workflow.json) into n8n, activate the webhook, then set its production URL as `AUTOMATION_WEBHOOK_URL`. The included workflow is a safe starter: it receives and normalises the event bundle without sending email or writing to a CRM until credentials and nodes are configured deliberately.

## Tests

```bash
npm test
```

GitHub Actions runs the same test suite on every push and pull request.

## Project structure

```text
public/       Browser form and demo-mode fallback
src/          Reservation rules and HTTP API
test/         Node test suite
workflows/    Importable n8n starter workflow
docs/         Architecture and operating notes
```

## Licence

MIT.
