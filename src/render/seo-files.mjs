/**
 * Machine-readable files. Every one of them filters on the same indexability
 * function, so the sitemap and the noindex tags cannot disagree.
 */

function text(map, localeCode, fallback) {
  if (!map) return '';
  return map[localeCode] ?? map[fallback] ?? '';
}

export function renderSitemap(site, pages) {
  const entries = pages
    .filter((page) => page.indexable)
    .map((page) => `  <url>\n    <loc>${page.url}</loc>\n  </url>`)
    .join('\n');

  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${entries}
</urlset>
`;
}

export function renderRobots(site) {
  const base = site.baseUrl.replace(/\/+$/, '');
  return `# Noindex pages are intentionally NOT disallowed here.
# A Disallow rule stops the crawler from fetching the page, so it never sees the
# noindex tag — and the URL can still be indexed from external links.
User-agent: *
Allow: /

Sitemap: ${base}/sitemap.xml
`;
}

export function renderLlms(site, pages) {
  const indexed = pages.filter((page) => page.indexable);
  const lines = indexed.map((page) => {
    const title = text(page.route.title, page.locale.code, site.defaultLocale);
    return `- [${title}](${page.url})`;
  });

  return `# ${site.name}

> ${site.description}

## Indexed pages (${indexed.length})

${lines.join('\n')}
`;
}

export function render404(site) {
  return `<!doctype html>
<html lang="${site.defaultLocale}">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>404 — ${site.name}</title>
    <meta name="robots" content="noindex, follow">
    <link rel="stylesheet" href="/styles.css">
  </head>
  <body>
    <main>
      <h1>404</h1>
      <p>This page does not exist. <a href="/">Go home</a>.</p>
    </main>
  </body>
</html>
`;
}
