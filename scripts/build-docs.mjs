#!/usr/bin/env node
/**
 * Generate static documentation-site artifacts (sitemap, robots, 404)
 * and verify share/SEO metadata on the landing page.
 *
 * Run: node scripts/build-docs.mjs
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { PUBLIC_DOC_PAGES, SITE, renderSitemapXml } from './doc-site.mjs';

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const docs = path.join(root, 'docs');
const output = process.argv.includes('--publish') ? path.join(root, 'dist/pages') : docs;

export { SITE };

const errors = [];

function read(rel) {
  return fs.readFileSync(path.join(root, rel), 'utf8');
}

function writeDocs(name, contents) {
  fs.writeFileSync(
    path.join(output, name),
    contents.endsWith('\n') ? contents : `${contents}\n`,
    'utf8',
  );
}

function fail(msg) {
  errors.push(msg);
}

const version = read('VERSION').trim();
if (!/^\d+\.\d+\.\d+$/.test(version)) throw new Error('VERSION must be X.Y.Z');
if (process.env.GITHUB_REF_TYPE === 'tag' && process.env.GITHUB_REF_NAME !== 'v' + version) {
  throw new Error('Release tag must be v' + version);
}
if (output !== docs) {
  // The Pages site links readers to the repository for governance documents.
  fs.cpSync(docs, output, {
    recursive: true,
    filter: (source) => source !== path.join(docs, 'governance'),
  });
  for (const page of ['index.html', ...PUBLIC_DOC_PAGES]) {
    const source = read('docs/' + page);
    const stamp = source
      .replace(/(class="version-badge">)v\d+\.\d+\.\d+(?=<)/g, '$1v' + version)
      .replace(/(The Web HIG )v\d+\.\d+\.\d+(?= —)/g, '$1v' + version)
      .replace(
        /(<script type="application\/ld\+json">)([\s\S]*?)(<\/script>)/g,
        (_, open, json, close) =>
          open +
          json.replace(/("version":\s*")\d+\.\d+\.\d+(?=")/g, (_, prefix) => prefix + version) +
          close,
      );
    writeDocs(page, stamp);
  }
}
const home = `${SITE.origin}/`;
const sitemapUrl = `${SITE.origin}/sitemap.xml`;
const stylesheet = `${SITE.origin}/css/site.css`;

writeDocs('robots.txt', ['User-agent: *', 'Allow: /', '', `Sitemap: ${sitemapUrl}`, ''].join('\n'));

writeDocs('sitemap.xml', renderSitemapXml(SITE.origin));

writeDocs(
  '404.html',
  `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Page not found — The Web HIG</title>
  <meta name="description" content="This URL is not part of The Web HIG documentation site.">
  <meta name="robots" content="noindex">
  <link rel="canonical" href="${home}">
  <link rel="stylesheet" href="${stylesheet}">
</head>
<body class="docs-page">
  <a class="skip-link" href="#top">Skip to main content</a>
  <main id="top" tabindex="-1">
    <header class="docs-hero">
      <div class="docs-hero-copy">
        <h1>Page not found</h1>
        <p>Try the Web HIG homepage to find the documentation you need.</p>
        <a class="btn btn-primary" href="${home}">Back to the documentation home</a>
      </div>
    </header>
  </main>
</body>
</html>
`,
);

const index = fs.readFileSync(path.join(output, 'index.html'), 'utf8');
const requiredSnippets = [
  ['canonical URL (HIG-SEO-001)', `rel="canonical" href="${home}"`],
  ['meta description (HIG-SEO-001)', 'name="description"'],
  [
    'Open Graph image (HIG-SEO-002)',
    `property="og:image" content="${SITE.origin}/social/og-image.png"`,
  ],
  ['Twitter large image card (HIG-SEO-002)', 'name="twitter:card" content="summary_large_image"'],
  ['JSON-LD structured data (HIG-SEO-003)', 'type="application/ld+json"'],
  ['JSON-LD version stamp', `"version": "${version}"`],
];

for (const [label, snippet] of requiredSnippets) {
  if (!index.includes(snippet)) {
    fail(`docs/index.html missing ${label}`);
  }
}

if (!fs.existsSync(path.join(docs, 'social', 'og-image.png'))) {
  fail('docs/social/og-image.png is missing (Open Graph share card)');
}

if (!fs.existsSync(path.join(docs, '.nojekyll'))) {
  fail('docs/.nojekyll is missing (required so GitHub Pages serves static files as-is)');
}

for (const page of PUBLIC_DOC_PAGES) {
  if (!fs.existsSync(path.join(docs, page))) {
    fail(`docs/${page} is missing (linked from docs/index.html navigation)`);
    continue;
  }
  const contents = fs.readFileSync(path.join(output, page), 'utf8');
  const releaseLabel = `v${version}`;
  if (!contents.includes(`class="version-badge">${releaseLabel}</span>`)) {
    fail(`docs/${page} must show ${releaseLabel} in its version badge`);
  }
  if (!contents.includes(`The Web HIG ${releaseLabel} —`)) {
    fail(`docs/${page} must show ${releaseLabel} in its footer`);
  }
}

if (errors.length) {
  console.error('Documentation site build failed:');
  for (const err of errors) console.error(`  ✗ ${err}`);
  process.exit(1);
}

console.log(`✓ Documentation site artifacts generated for v${version} → ${home}`);
