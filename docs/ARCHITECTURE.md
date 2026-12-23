# Architecture and operating notes

## Trust boundary

The browser is never trusted. Date, time, guest count, seating and email are validated again in `src/reservation.mjs` before an event is created.

## Event contract

Every accepted reservation creates four events:

1. `reservation.received`
2. `reservation.confirmation_requested`
3. `reservation.reminder_scheduled`
4. `crm.contact_upsert_requested`

The event bundle is the integration boundary. Email, calendar and CRM providers can change without rewriting the booking form or validation rules.

## Secrets

Webhook URLs and provider credentials belong in environment variables or the automation platform's credential store. They must not be committed to this repository.

## Current limits

- Reservations are stored in memory for the demo API and disappear on restart.
- Confirmation and CRM delivery depend on the connected automation workflow.
- Production use would add a database, authentication, rate limiting, idempotency keys and provider-specific delivery tracking.
