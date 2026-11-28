// Painel de QA local: serve qa/index.html, evidencias/ e uma API JSON (qa/data.json).
// Uso: node qa/server.mjs  ->  http://localhost:4321
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve(import.meta.dirname, '..');
const DB = path.join(ROOT, 'qa', 'data.json');
const COLS = ['achados', 'os', 'cenarios', 'contas'];
const load = () => fs.existsSync(DB) ? JSON.parse(fs.readFileSync(DB, 'utf8')) : Object.fromEntries(COLS.map(c => [c, []]));
const save = (d) => fs.writeFileSync(DB, JSON.stringify(d, null, 2));
const TYPES = { '.html': 'text/html; charset=utf-8', '.png': 'image/png', '.jpg': 'image/jpeg', '.txt': 'text/plain; charset=utf-8', '.log': 'text/plain; charset=utf-8', '.webm': 'video/webm', '.json': 'application/json', '.pdf': 'application/pdf', '.js': 'text/javascript' };

http.createServer(async (req, res) => {
  const url = new URL(req.url, 'http://x');
  const [, api, col, id] = url.pathname.split('/');
  if (api === 'api') {
    if (!COLS.includes(col)) return res.writeHead(404).end();
    const d = load();
    if (req.method === 'GET') return res.end(JSON.stringify(d[col]));
    if (req.method === 'DELETE') { d[col] = d[col].filter(x => x.id !== id); save(d); return res.end('{}'); }
    if (req.method === 'POST') {
      let body = ''; for await (const c of req) body += c;
      let item; try { item = JSON.parse(body); } catch { return res.writeHead(400).end('json inválido'); }
      const i = d[col].findIndex(x => x.id === item.id);
      i >= 0 ? (d[col][i] = { ...d[col][i], ...item }) : d[col].push(item);
      save(d); return res.end(JSON.stringify(item));
    }
  }
  // estático: só dentro de qa/ e evidencias/
  const rel = url.pathname === '/' ? 'qa/index.html' : decodeURIComponent(url.pathname.slice(1));
  const file = path.resolve(ROOT, rel);
  if (!(file.startsWith(path.join(ROOT, 'qa')) || file.startsWith(path.join(ROOT, 'evidencias'))) || !fs.existsSync(file)) return res.writeHead(404).end('404');
  res.writeHead(200, { 'Content-Type': TYPES[path.extname(file)] || 'application/octet-stream' });
  fs.createReadStream(file).pipe(res);
}).listen(4321, '127.0.0.1', () => console.log('QA em http://localhost:4321'));
