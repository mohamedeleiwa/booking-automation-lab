import test from 'node:test';
import assert from 'node:assert/strict';
import { validateReservation, buildAutomationEvents } from '../src/reservation.mjs';

const today = new Date('2026-12-23T10:00:00Z'); // Wednesday
const valid = { name: 'Mo Test', email: 'mo@example.com', date: '2026-12-24', time: '19:30', guests: 2, seating: 'counter' };

test('accepts a valid counter reservation', () => {
  assert.equal(validateReservation(valid, today).ok, true);
});

test('rejects closed days', () => {
  const result = validateReservation({ ...valid, date: '2026-12-27' }, today); // Sunday
  assert.ok(result.errors.includes('closed_day'));
});

test('rejects counter parties above two guests', () => {
  const result = validateReservation({ ...valid, guests: 3 }, today);
  assert.ok(result.errors.includes('counter_capacity'));
});

test('builds confirmation, reminder and CRM events', () => {
  const events = buildAutomationEvents(valid, 'test-id');
  assert.deepEqual(events.map(e => e.type), [
    'reservation.received',
    'reservation.confirmation_requested',
    'reservation.reminder_scheduled',
    'crm.contact_upsert_requested'
  ]);
});
