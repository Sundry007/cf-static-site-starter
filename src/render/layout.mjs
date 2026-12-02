import { alternatesFor, isIndexable, urlFor } from '../seo/indexability.mjs';
import { ROUTES } from '../../content/routes.mjs';

const ESCAPES = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
const esc = (value) => String(value).replace(/[&<>"']/g, (ch) => ESCAPES[ch]);

function text(map, localeCode, fallback) {
  if (!map) return '';
  return map[localeCode] ?? map[fallback] ?? '';
}

export function renderPage({ site, locale, route, url, indexable }) {
  const title = text(route.title, locale.code, site.defaultLocale);
  const description = text(route.description, locale.code, site.defaultLocale);
  const heading = text(route.heading, locale.code, site.defaultLocale);
  const paragraphs = text(route.body, locale.code, site.defaultLocale) || [];

  // A noindex page must not advertise alternates: telling a crawler "index this
  // page in these languages" while also saying "do not index it" is a contradiction.
  const alternates = indexable ? alternatesFor(site, route) : [];
  const alternateTags = alternates
    .map(({ hreflang, href }) => `    <link rel="alternate" hreflang="${esc(hreflang)}" href="${esc(href)}">`)
    .join('\n');

  const robotsTag = indexable ? '' : '    <meta name="robots" content="noindex, follow">\n';

  const navLinks = ROUTES.filter((item) => item.nav)
    .map((item) => {
      const active = item.key === route.key ? ' aria-current="page"' : '';
      return `        <a href="${esc(urlFor(site, locale, item))}"${active}>${esc(text(item.key === 'home' ? { en: 'Home', 'zh-tw': '首頁', ja: 'ホーム' } : item.title, locale.code, site.defaultLocale))}</a>`;
    })
    .join('\n');

  const localeLinks = site.locales
    .map((item) => {
      const active = item.code === locale.code ? ' aria-current="true"' : '';
      return `        <a href="${esc(urlFor(site, item, route))}" hreflang="${esc(item.hreflang || item.code)}"${active}>${esc(item.label)}</a>`;
    })
    .join('\n');

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    name: title,
    url,
    inLanguage: locale.code,
    isPartOf: { '@type': 'WebSite', name: site.name, url: site.baseUrl },
  };

  return `<!doctype html>
<html lang="${esc(locale.code)}">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>${esc(title)}</title>
    <meta name="description" content="${esc(description)}">
    <link rel="canonical" href="${esc(url)}">
${robotsTag}${alternateTags ? `${alternateTags}\n` : ''}    <meta property="og:type" content="website">
    <meta property="og:title" content="${esc(title)}">
    <meta property="og:description" content="${esc(description)}">
    <meta property="og:url" content="${esc(url)}">
    <link rel="stylesheet" href="/styles.css">
    <script type="application/ld+json">${JSON.stringify(jsonLd)}</script>
  </head>
  <body>
    <header class="site-header">
      <a class="brand" href="${esc(urlFor(site, locale, ROUTES[0]))}">${esc(site.name)}</a>
      <nav class="nav">
${navLinks}
      </nav>
      <nav class="locales" aria-label="Language">
${localeLinks}
      </nav>
    </header>
    <main>
      <h1>${esc(heading)}</h1>
${paragraphs.map((paragraph) => `      <p>${esc(paragraph)}</p>`).join('\n')}
      ${indexable ? '' : '<p class="note">This page is <code>noindex, follow</code>: it exists for people who follow a link, not for search engines.</p>'}
    </main>
    <footer class="site-footer">
      <p>${esc(site.name)} · built with <code>node build.mjs</code> · no dependencies</p>
    </footer>
  </body>
</html>
`;
}
