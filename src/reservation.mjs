export const OPEN_DAYS = new Set([2, 3, 4, 5, 6]); // Tue-Sat, JavaScript day numbers
export const TIME_SLOTS = ['18:00', '19:30', '21:00'];

export function validateReservation(input, today = new Date()) {
  const errors = [];
  const name = String(input?.name ?? '').trim();
  const email = String(input?.email ?? '').trim().toLowerCase();
  const date = String(input?.date ?? '');
  const time = String(input?.time ?? '');
  const guests = Number(input?.guests);
  const seating = String(input?.seating ?? 'table');
  const note = String(input?.note ?? '').trim().slice(0, 500);

  if (name.length < 2) errors.push('name');
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) errors.push('email');
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) errors.push('date');
  if (!TIME_SLOTS.includes(time)) errors.push('time');
  if (!Number.isInteger(guests) || guests < 1 || guests > 8) errors.push('guests');
  if (!['table', 'counter'].includes(seating)) errors.push('seating');
  if (seating === 'counter' && guests > 2) errors.push('counter_capacity');

  let parsedDate;
  if (!errors.includes('date')) {
    parsedDate = new Date(`${date}T12:00:00Z`);
    if (Number.isNaN(parsedDate.getTime()) || parsedDate.toISOString().slice(0, 10) !== date) errors.push('date');
    else {
      const todayIso = today.toISOString().slice(0, 10);
      if (date < todayIso) errors.push('date_in_past');
      if (!OPEN_DAYS.has(parsedDate.getUTCDay())) errors.push('closed_day');
    }
  }

  return {
    ok: errors.length === 0,
    errors,
    value: { name, email, date, time, guests, seating, note }
  };
}

export function buildAutomationEvents(reservation, id) {
  return [
    { type: 'reservation.received', reservationId: id, payload: reservation },
    { type: 'reservation.confirmation_requested', reservationId: id, channel: 'email', recipient: reservation.email },
    { type: 'reservation.reminder_scheduled', reservationId: id, sendBeforeHours: 4 },
    { type: 'crm.contact_upsert_requested', reservationId: id, email: reservation.email, name: reservation.name }
  ];
}
