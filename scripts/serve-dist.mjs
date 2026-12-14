/**
 * Lightweight static SPA server with gzip compression for Playwright & Lighthouse testing against frontend/dist
 */
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DIST_DIR = path.resolve(__dirname, '../frontend/dist');
const PORT = Number(process.env.PORT || 4188);

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.avif': 'image/avif',
  '.woff2': 'font/woff2',
  '.woff': 'font/woff',
  '.ttf': 'font/ttf',
};

const COMPRESSIBLE = new Set(['.html', '.js', '.css', '.json', '.svg']);

const server = http.createServer((req, res) => {
  const rawPath = (req.url || '/').split('?')[0].split('#')[0];
  let cleanUrl = rawPath;
  try {
    cleanUrl = decodeURIComponent(rawPath);
  } catch {
    cleanUrl = rawPath;
  }
  let filePath = path.resolve(DIST_DIR, cleanUrl === '/' ? 'index.html' : cleanUrl.replace(/^\/+/, ''));
  if (!filePath.startsWith(DIST_DIR)) {
    res.writeHead(403);
    res.end('Forbidden');
    return;
  }

  if (!fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
    if (cleanUrl.startsWith('/images/') || cleanUrl.startsWith('/assets/')) {
      res.writeHead(404);
      res.end('Not Found');
      return;
    }
    filePath = path.join(DIST_DIR, 'index.html');
  }

  const ext = path.extname(filePath).toLowerCase();
  const acceptEncoding = req.headers['accept-encoding'] || '';
  const headers = {
    'Content-Type': MIME[ext] || 'application/octet-stream',
    'Connection': 'close',
    'Cache-Control': cleanUrl.startsWith('/images/') || cleanUrl.startsWith('/assets/')
      ? 'public, max-age=31536000, immutable'
      : 'no-cache',
  };

  if (COMPRESSIBLE.has(ext) && acceptEncoding.includes('gzip')) {
    const raw = fs.readFileSync(filePath);
    const gz = zlib.gzipSync(raw);
    res.writeHead(200, { ...headers, 'Content-Encoding': 'gzip', Vary: 'Accept-Encoding' });
    res.end(gz);
    return;
  }

  res.writeHead(200, headers);
  fs.createReadStream(filePath).pipe(res);
});

server.listen(PORT, '127.0.0.1', () => {
  console.log(`Serving frontend/dist at http://127.0.0.1:${PORT}`);
});

const shutdown = () => {
  server.closeAllConnections?.();
  server.close(() => process.exit(0));
  setTimeout(() => process.exit(0), 200);
};
process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
