/**
 * Site configuration.
 *
 * `indexable` is the switch that matters:
 *   true                      → every route of this locale is indexable
 *   false                     → the whole locale is noindex, follow
 *   true + indexableRoutes[]  → only the listed route keys are indexable
 *
 * The third form is what keeps a half-translated locale from poisoning the rest:
 * a locale can ship a translated home page without claiming its other pages are ready.
 */
export const SITE = {
  name: 'Example Studio',
  baseUrl: 'https://example.com',
  defaultLocale: 'en',
  description:
    'A zero-dependency static site for Cloudflare Pages that never points hreflang at a noindex page.',
  locales: [
    { code: 'en', path: '/', hreflang: 'en', label: 'English', indexable: true },
    {
      code: 'zh-tw',
      path: '/zh-tw',
      hreflang: 'zh-Hant',
      label: '繁體中文',
      indexable: true,
      // Only the home page is finished; /about and /notes stay out of the index.
      indexableRoutes: ['home'],
    },
    { code: 'ja', path: '/ja', hreflang: 'ja', label: '日本語', indexable: false },
  ],
};
