import { execFile } from 'node:child_process';
import { readFile } from 'node:fs/promises';
import { createServer, type Server } from 'node:http';
import { extname } from 'node:path';
import { routes } from './pages.ts';

const types: Record<string, string> = {
  '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json', '.svg': 'image/svg+xml', '.webp': 'image/webp', '.xml': 'application/xml; charset=utf-8', '.txt': 'text/plain; charset=utf-8',
};

export function preview(): Server {
  return createServer(async (request, response) => {
    try {
      const url = new URL(request.url ?? '/', 'http://localhost');
      let path = url.pathname;
      if (routes.some(route => route === path)) {
        path = `${url.searchParams.get('lang') === 'de' ? '/de' : ''}${path}index.html`;
      } else if (path !== '/version.json' && !/^\/(?:(?:portraits|places)\/)?[a-z-]+\.(css|js|webp|svg|xml|txt)$/.test(path)) {
        response.writeHead(404).end();
        return;
      }
      const data = await readFile(`dist${path}`);
      response.writeHead(200, { 'Content-Type': types[extname(path)], 'Cache-Control': 'no-store' });
      response.end(data);
    } catch {
      response.writeHead(404).end();
    }
  });
}

if (import.meta.main) {
  const server = preview();
  server.listen(0, '127.0.0.1', () => {
    const address = server.address();
    if (!address || typeof address === 'string') throw new Error('No local preview port');
    const url = `http://127.0.0.1:${address.port}/`;
    console.log(`Preview: ${url} (Ctrl-C to stop)`);
    if (process.platform === 'darwin') execFile('open', [url]);
  });
}
