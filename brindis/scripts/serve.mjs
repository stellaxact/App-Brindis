/* Servidor local para probar en el ordenador y en el móvil por WiFi.
   Uso: npm run dev  →  http://localhost:5173
*/
import { createServer } from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import path from 'node:path';
import os from 'node:os';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', 'www');
const port = Number(process.env.PORT || 5173);

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.woff2': 'font/woff2',
  '.webmanifest': 'application/manifest+json',
  '.ico': 'image/x-icon'
};

const server = createServer(async (req, res) => {
  try {
    const url = new URL(req.url, 'http://localhost');
    let file = decodeURIComponent(url.pathname);
    if (file === '/' || file === '') file = '/index.html';
    const target = path.join(root, file);
    if (!target.startsWith(root)) {
      res.writeHead(403).end('Prohibido');
      return;
    }
    const info = await stat(target).catch(() => null);
    if (!info || info.isDirectory()) {
      res.writeHead(404, { 'content-type': 'text/plain; charset=utf-8' }).end('No encontrado');
      return;
    }
    const body = await readFile(target);
    res.writeHead(200, {
      'content-type': MIME[path.extname(target).toLowerCase()] || 'application/octet-stream',
      'cache-control': 'no-store'
    });
    res.end(body);
  } catch (e) {
    res.writeHead(500).end('Error del servidor');
  }
});

server.listen(port, '0.0.0.0', () => {
  console.log(`\nBrindis en marcha\n`);
  console.log(`  Ordenador:  http://localhost:${port}`);
  const nets = os.networkInterfaces();
  Object.values(nets).flat().forEach((net) => {
    if (net && net.family === 'IPv4' && !net.internal) {
      console.log(`  Móvil:      http://${net.address}:${port}`);
    }
  });
  console.log(`\nSi el móvil no carga, comprueba que está en la misma WiFi.\n`);
});
