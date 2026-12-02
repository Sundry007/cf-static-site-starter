/**
 * The single source of truth.
 *
 * Everything machine-readable about indexing — the robots meta tag, the sitemap,
 * the hreflang set, llms.txt — is derived from these three functions. If you add a
 * rule (a locale that is only partly translated, a page that must never be indexed),
 * add it here and the outputs stay consistent by construction.
 */

/** Is this (locale, route) pair allowed in the index? */
export function isIndexable(site, locale, route) {
  if (!locale || locale.indexable !== true) return false;
  if (!route || route.noindex === true) return false;
  if (Array.isArray(locale.indexableRoutes)) {
    return locale.indexableRoutes.includes(route.key);
  }
  return true;
}

/** Absolute URL for a (locale, route) pair, always with a trailing slash. */
export function urlFor(site, locale, route) {
  const base = site.baseUrl.replace(/\/+$/, '');
  const localePath = (locale.path || '/').replace(/\/+$/, '');
  const routePath = (route.path || '/').replace(/\/+$/, '');
  return `${base}${localePath}${routePath}/`;
}

/** Locales that may be advertised as alternates for this route. */
export function indexableLocalesFor(site, route) {
  return site.locales.filter((locale) => isIndexable(site, locale, route));
}

/**
 * hreflang set for a page: only indexable locales, plus x-default when the default
 * locale is indexable for this route. Never includes a noindex URL.
 */
export function alternatesFor(site, route) {
  const alternates = indexableLocalesFor(site, route).map((locale) => ({
    hreflang: locale.hreflang || locale.code,
    href: urlFor(site, locale, route),
  }));

  const fallback = site.locales.find((locale) => locale.code === site.defaultLocale);
  if (fallback && isIndexable(site, fallback, route)) {
    alternates.push({ hreflang: 'x-default', href: urlFor(site, fallback, route) });
  }
  return alternates;
}

/** Filesystem path (relative to the output directory) for a page URL. */
export function filePathFor(url) {
  const pathname = new URL(url).pathname;
  return pathname.endsWith('/') ? `${pathname}index.html` : pathname.slice(1);
}
