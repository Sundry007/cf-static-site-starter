import { cp, mkdir, rm, writeFile } from 'node:fs/promises';
import { dirname, isAbsolute, join, relative, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

import { SITE } from './content/site.mjs';
import { ROUTES } from './content/routes.mjs';
import { filePathFor, isIndexable, urlFor } from './src/seo/indexability.mjs';
import { renderPage } from './src/render/layout.mjs';
import { render404, renderLlms, renderRobots, renderSitemap } from './src/render/seo-files.mjs';

/**
 * Render every (locale × route) pair, then generate the machine-readable files
 * from the same indexability function. Nothing here knows about specific pages.
 */
export async function build({ outDir = 'dist' } = {}) {
  // The output directory is deleted recursively. Refuse anything that is not
  // strictly inside the project directory, so a typo cannot wipe the repo or C:\
  // (or the filesystem root on POSIX).
  const target = resolve(outDir);
  const rel = relative(process.cwd(), target);
  if (!rel || rel.startsWith('..') || isAbsolute(rel)) {
    throw new Error(`refusing to clean ${target}: outDir must be inside ${process.cwd()}`);
  }

  await rm(target, { recursive: true, force: true });

  const pages = [];

  for (const locale of SITE.locales) {
    for (const route of ROUTES) {
      const url = urlFor(SITE, locale, route);
      const indexable = isIndexable(SITE, locale, route);
      const file = join(outDir, filePathFor(url));

      await mkdir(dirname(file), { recursive: true });
      await writeFile(file, renderPage({ site: SITE, locale, route, url, indexable }), 'utf8');

      pages.push({ locale, route, url, indexable });
    }
  }

  await writeFile(join(outDir, 'sitemap.xml'), renderSitemap(SITE, pages), 'utf8');
  await writeFile(join(outDir, 'robots.txt'), renderRobots(SITE), 'utf8');
  await writeFile(join(outDir, 'llms.txt'), renderLlms(SITE, pages), 'utf8');
  await writeFile(join(outDir, '404.html'), render404(SITE), 'utf8');

  await cp('public', outDir, { recursive: true });

  return pages;
}

const isMain = process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href;

if (isMain) {
  const pages = await build();
  const indexed = pages.filter((page) => page.indexable);

  console.log(`built ${pages.length} pages into dist/`);
  console.log(`indexable: ${indexed.length}  noindex: ${pages.length - indexed.length}`);
  for (const page of indexed) console.log(`  index  ${page.url}`);
  for (const page of pages.filter((item) => !item.indexable)) console.log(`  noindex ${page.url}`);
}
