# cf-static-site-starter

A zero-dependency static site generator for Cloudflare Pages, built around one rule:

> **A page that is `noindex` must not appear in the sitemap, and must not be advertised as an
> `hreflang` alternate.**

Most starters generate the sitemap and the hreflang set from the same list of pages, then bolt
on `noindex` per page later. The moment one locale is half-translated, the two outputs start
contradicting each other: the sitemap promises a page is indexable while the page itself says
it is not, and every sibling page keeps advertising it as a translation.

This starter makes indexability a function of `(locale, route)` and derives **everything**
machine-readable from that function:

| Output | Derived from |
|---|---|
| `<meta name="robots">` | `isIndexable(locale, route)` |
| `sitemap.xml` | pages where `isIndexable === true` |
| `<link rel="alternate" hreflang>` | indexable locales for that route, plus `x-default` |
| `llms.txt` | indexable pages only |
| `robots.txt` | never disallows a noindex path |

## Quickstart

```bash
node build.mjs     # writes dist/
node --test        # 13 assertions on the generated output
node preview.mjs   # http://127.0.0.1:4321/ — same MIME types as Pages, 404 fallback
```

No install step. Node 20+ only, no dependencies.

## How indexability works

`content/site.mjs` declares locales with three possible states:

```js
{ code: 'en',    path: '/',      indexable: true },                        // fully indexed
{ code: 'zh-tw', path: '/zh-tw', indexable: true, indexableRoutes: ['home'] }, // partly translated
{ code: 'ja',    path: '/ja',    indexable: false },                        // shipped but hidden
```

`src/seo/indexability.mjs` is the only place that decides. Add a rule there — a page that must
never be indexed, a locale that is only ready on two routes — and every output follows, because
they all call the same function.

The included demo produces 9 pages, 4 indexable:

```
index   https://example.com/
index   https://example.com/about/
index   https://example.com/notes/
index   https://example.com/zh-tw/
noindex https://example.com/zh-tw/about/
noindex https://example.com/zh-tw/notes/
noindex https://example.com/ja/
noindex https://example.com/ja/about/
noindex https://example.com/ja/notes/
```

`/about/` in English therefore carries `en` + `x-default` only — it never claims a `zh-Hant`
translation that is noindex.

## Deploy to Cloudflare Pages

| Setting | Value |
|---|---|
| Build command | `node build.mjs` |
| Build output directory | `dist` |
| Environment variable | `NODE_VERSION=20` (or 22) |

No adapter, no `wrangler.toml` needed for a plain Pages project.

## Project layout

```
build.mjs                     render every (locale × route), then the SEO files
content/site.mjs              site name, base URL, locales and their indexability
content/routes.mjs            routes + translations (falls back to `en`)
src/seo/indexability.mjs      isIndexable / urlFor / alternatesFor / filePathFor
src/render/layout.mjs         HTML shell: canonical, robots, hreflang, JSON-LD
src/render/seo-files.mjs      sitemap.xml, robots.txt, llms.txt, 404.html
public/styles.css             copied to dist/ as-is
test/site.test.mjs            asserts the generated output, not the source
```

## What this deliberately does not do

- No bundler, no client-side router, no hydration. A static page should be a static page.
- No CMS. Content is JavaScript objects; replace them with your own loader.
- No image pipeline. If you need responsive images, add it per project.
- No analytics, no cookie banner, no third-party fonts.

## Why the tests read `dist/`

The interesting bugs in this area are not in the functions — they are in what ends up in the
HTML. So the tests build the site and assert on the output: exact sitemap set, no `hreflang`
on noindex pages, self-referencing canonicals, no third-party font hosts, `llms.txt` without
hidden locales.

One of those tests caught a real bug while this repo was being written: the renderer computed
the alternate set before checking whether the page was indexable, so every `noindex` page still
emitted `<link rel="alternate">`. That is exactly the contradiction the repo exists to prevent.

## Maintained by

KESTON — Software Engineering, a one-person studio building multilingual commerce systems and
the crawler plumbing underneath them: [keston.dev](https://keston.dev).

If this repo saved you an afternoon, the write-up behind it is at
[keston.dev/guides](https://keston.dev/guides).

## License

MIT.
