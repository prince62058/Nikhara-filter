// The whole website: node serve.mjs [port]. Settings: PORT (5220), HOST (127.0.0.1 = this computer only, 0.0.0.0 = open to the network),
// MESSAGES (folder for contact.jsonl, where the contact form's messages land).
import { createServer } from 'node:http';
import { appendFile, mkdir, readFile, stat } from 'node:fs/promises';
import { extname, join, normalize, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = fileURLToPath(new URL('.', import.meta.url)); const ROOT = join(HERE, 'public'); const PORT = Number(process.argv[2] || process.env.PORT || 5220);
const HOST = process.env.HOST || '127.0.0.1'; const MESSAGES = process.env.MESSAGES || join(HERE, 'messages');
const TYPES = { '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.webp': 'image/webp', '.svg': 'image/svg+xml' };
const text = (v, max) => String(v ?? '').trim().slice(0, max);

// Against spam: at most 20 messages a minute, and the file stops growing at 20 MB.
let minute = 0; let count = 0;
const busy = async () => { const now = Math.floor(Date.now() / 60000); if (now !== minute) { minute = now; count = 0; } return ++count > 20 || (await stat(join(MESSAGES, 'contact.jsonl')).then((f) => f.size, () => 0)) > 20e6; };

async function contact(req, res) {
  let body = '';
  for await (const part of req) { body += part; if (body.length > 20000) { res.writeHead(413).end(); return; } }
  let m; try { m = JSON.parse(body); } catch { res.writeHead(400).end(); return; }
  const row = { at: new Date().toISOString(), name: text(m.name, 120), email: text(m.email, 200), app: text(m.app, 200), message: text(m.message, 4000) };
  if (!row.name || !/^\S+@\S+\.\S+$/.test(row.email) || !row.message) { res.writeHead(422).end(); return; }
  if (await busy()) { res.writeHead(429).end(); return; }
  await mkdir(MESSAGES, { recursive: true }); await appendFile(join(MESSAGES, 'contact.jsonl'), JSON.stringify(row) + '\n');
  res.writeHead(204).end();
}

createServer(async (req, res) => {
  try {
    const path = decodeURIComponent(new URL(req.url, 'http://x').pathname);
    if (req.method === 'POST' && path === '/contact') return await contact(req, res);
    const file = normalize(join(ROOT, path === '/' ? 'index.html' : path));
    if (!file.startsWith(ROOT + sep)) { res.writeHead(404).end(); return; }
    const data = await readFile(file);
    res.writeHead(200, { 'content-type': TYPES[extname(file)] || 'application/octet-stream', 'cache-control': extname(file) === '.webp' ? 'public, max-age=86400' : 'no-cache', 'x-content-type-options': 'nosniff' }).end(data);
  } catch { if (!res.headersSent) res.writeHead(404, { 'content-type': 'text/plain' }).end('Not found'); }
}).listen(PORT, HOST, () => console.log(`Nikhara website: http://localhost:${PORT}`));
