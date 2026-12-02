import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join, normalize, resolve, sep } from 'node:path';
import { pathToFileURL } from 'node:url';

/**
 * Local preview for `dist/` — same MIME types Cloudflare Pages serves, plus a
 * 404 fallback to dist/404.html. Run `node build.mjs` first.
 *
 *   node preview.mjs [port]
 */
const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.xml': 'application/xml; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
};

/**
 * Resolve a URL pathname inside `root`, or return null.
 *
 * Prefix comparison uses the separator on purpose: a bare `startsWith(root)` would
 * accept `<root>-evil/...`, which sits outside the served directory.
 */
export function safeTarget(root, pathname) {
  const base = resolve(root);
  const target = normalize(join(base, pathname.endsWith('/') ? `${pathname}index.html` : pathname));
  if (target !== base && !target.startsWith(base + sep)) return null;
  return target;
}

async function send(res, file, status = 200) {
  const body = await readFile(file);
  res.writeHead(status, { 'content-type': MIME[extname(file)] || 'application/octet-stream' });
  res.end(body);
}

export function createPreviewServer(root) {
  const base = resolve(root);

  return createServer(async (req, res) => {
    const pathname = decodeURIComponent(new URL(req.url, 'http://localhost').pathname);
    const target = safeTarget(base, pathname);

    if (!target) {
      res.writeHead(403, { 'content-type': 'text/plain; charset=utf-8' });
      res.end('forbidden');
      return;
    }

    try {
      await send(res, target);
    } catch {
      try {
        await send(res, join(base, '404.html'), 404);
      } catch {
        res.writeHead(404, { 'content-type': 'text/plain; charset=utf-8' });
        res.end('not found');
      }
    }
  });
}

const isMain = process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href;

if (isMain) {
  const port = Number(process.argv[2] || 4321);
  createPreviewServer('dist').listen(port, '127.0.0.1', () => {
    console.log(`preview: http://127.0.0.1:${port}/`);
  });
}
