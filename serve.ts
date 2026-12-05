import { createReadStream } from 'node:fs';
import { realpath, stat } from 'node:fs/promises';
import { createServer } from 'node:http';
import { extname, join, relative, sep } from 'node:path';

const root = await realpath(join(import.meta.dirname, 'game'));
const args = process.argv.slice(2);
const port = args.length === 0 ? 8080 : args[0] === '--port' && args.length === 2 ? Number(args[1]) : NaN;
if (!Number.isInteger(port) || port < 1 || port > 65535) throw new Error('Usage: node serve.ts [--port 8080]');

const types: Record<string, string> = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.json': 'application/json', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg',
  '.png': 'image/png', '.svg': 'image/svg+xml', '.gif': 'image/gif', '.webp': 'image/webp',
  '.woff': 'font/woff', '.woff2': 'font/woff2', '.ttf': 'font/ttf', '.otf': 'font/otf',
  '.mp3': 'audio/mpeg', '.wav': 'audio/wav', '.ogg': 'audio/ogg',
};

createServer(async (request, response) => {
  response.setHeader('Cache-Control', 'no-store');
  try {
    const pathname = decodeURIComponent((request.url ?? '/').split('?')[0]);
    if (!pathname.startsWith('/') || pathname.includes('\\') || pathname.split('/').includes('..')) {
      response.writeHead(403).end('Forbidden');
      return;
    }
    const path = await realpath(join(root, pathname === '/' ? 'index.html' : pathname));
    const fromRoot = relative(root, path);
    if (fromRoot === '..' || fromRoot.startsWith(`..${sep}`)) {
      response.writeHead(403).end('Forbidden');
      return;
    }
    const file = await stat(path);
    if (!file.isFile()) {
      response.writeHead(404).end('Not found');
      return;
    }
    response.writeHead(200, {
      'Content-Type': types[extname(path).toLowerCase()] ?? 'application/octet-stream',
      'Content-Length': file.size,
    });
    if (request.method === 'HEAD') response.end();
    else createReadStream(path).on('error', () => response.destroy()).pipe(response);
  } catch (error) {
    response.writeHead(error instanceof URIError ? 400 : 404).end('File unavailable');
  }
}).on('error', error => {
  console.error(error.message);
  process.exitCode = 1;
}).listen(port, '127.0.0.1', () => console.log(`Driftlight is at http://127.0.0.1:${port}/`));
