import { createServer } from 'node:http';
import { readFile, realpath } from 'node:fs/promises';
import { resolve, sep, extname } from 'node:path';
import { fileURLToPath } from 'node:url';

const directory = fileURLToPath(new URL('./game/', import.meta.url)).replace(/\/$/, '');
const types = new Map([['.html', 'text/html; charset=utf-8'], ['.js', 'text/javascript; charset=utf-8']]);
const server = createServer(async (request, response) => {
  try {
    const pathname = decodeURIComponent(new URL(request.url || '/', 'http://localhost').pathname);
    const requested = resolve(directory, `.${pathname.endsWith('/') ? pathname + 'index.html' : pathname}`);
    if (!requested.startsWith(directory + sep)) { response.writeHead(403).end('Forbidden'); return; }
    const actual = await realpath(requested);
    if (!actual.startsWith(directory + sep)) { response.writeHead(403).end('Forbidden'); return; }
    const contents = await readFile(actual);
    response.writeHead(200, { 'Content-Type': types.get(extname(actual)) || 'application/octet-stream', 'Cache-Control': 'no-store' });
    response.end(contents);
  } catch { response.writeHead(404).end('Not found'); }
});
server.listen(8080, '127.0.0.1', () => console.log('Gobble Dash: http://127.0.0.1:8080'));
