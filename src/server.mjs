import http from 'node:http';
import { readFile } from 'node:fs/promises';
import { randomUUID } from 'node:crypto';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { validateReservation, buildAutomationEvents } from './reservation.mjs';

const root = path.dirname(fileURLToPath(import.meta.url));
const publicDir = path.join(root, '..', 'public');
const port = Number(process.env.PORT || 3000);
const webhookUrl = process.env.AUTOMATION_WEBHOOK_URL || '';
const reservations = new Map();

const sendJson = (res, status, body) => {
  res.writeHead(status, { 'content-type': 'application/json; charset=utf-8' });
  res.end(JSON.stringify(body));
};

async function readJson(req) {
  const chunks = [];
  let size = 0;
  for await (const chunk of req) {
    size += chunk.length;
    if (size > 64 * 1024) throw new Error('payload_too_large');
    chunks.push(chunk);
  }
  return JSON.parse(Buffer.concat(chunks).toString('utf8') || '{}');
}

async function forwardEvents(events) {
  if (!webhookUrl) return { delivered: false, reason: 'AUTOMATION_WEBHOOK_URL is not configured' };
  const response = await fetch(webhookUrl, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ source: 'booking-automation-lab', events })
  });
  return { delivered: response.ok, status: response.status };
}

const server = http.createServer(async (req, res) => {
  try {
    const url = new URL(req.url, `http://${req.headers.host}`);
    if (req.method === 'GET' && url.pathname === '/health') return sendJson(res, 200, { ok: true });
    if (req.method === 'POST' && url.pathname === '/api/reservations') {
      const input = await readJson(req);
      const result = validateReservation(input);
      if (!result.ok) return sendJson(res, 422, { ok: false, errors: result.errors });
      const id = randomUUID();
      const reservation = { id, ...result.value, status: 'received', createdAt: new Date().toISOString() };
      reservations.set(id, reservation);
      const events = buildAutomationEvents(result.value, id);
      let automation;
      try { automation = await forwardEvents(events); }
      catch { automation = { delivered: false, reason: 'webhook request failed' }; }
      return sendJson(res, 201, { ok: true, reservation, events, automation });
    }
    if (req.method === 'GET' && url.pathname.startsWith('/api/reservations/')) {
      const reservation = reservations.get(url.pathname.split('/').at(-1));
      return reservation ? sendJson(res, 200, { ok: true, reservation }) : sendJson(res, 404, { ok: false, error: 'not_found' });
    }
    const file = url.pathname === '/' ? 'index.html' : url.pathname.slice(1);
    if (!['index.html', 'styles.css', 'app.js'].includes(file)) return sendJson(res, 404, { ok: false, error: 'not_found' });
    const body = await readFile(path.join(publicDir, file));
    const type = file.endsWith('.css') ? 'text/css' : file.endsWith('.js') ? 'text/javascript' : 'text/html';
    res.writeHead(200, { 'content-type': `${type}; charset=utf-8` });
    res.end(body);
  } catch (error) {
    sendJson(res, error.message === 'payload_too_large' ? 413 : 400, { ok: false, error: 'invalid_request' });
  }
});

server.listen(port, () => console.log(`Booking Automation Lab: http://localhost:${port}`));
