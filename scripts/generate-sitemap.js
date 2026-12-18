/**
 * Writes dist/sitemap.xml after the bundle is built.
 *
 * Why a file rather than a server route: the site is a single-page app, so the
 * host rewrites every unknown path to index.html. A sitemap served only by the
 * API would be swallowed by that rewrite and Google would be handed the app
 * shell — which is exactly what "Sitemap is HTML" means in Search Console.
 * A real file in dist/ is matched before the rewrite.
 *
 * The page is one scrolling document, so it is ONE url. Fragment links like
 * /#work are stripped by search engines and would just repeat the same page.
 * Project screenshots ride along as image entries, which is how a portfolio
 * gets picked up in image search.
 */
import { writeFile, readFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { defaultContent } from '../src/lib/defaultContent.js';

const root = path.dirname(fileURLToPath(import.meta.url));
const DIST = path.join(root, '..', 'dist');

/** Read VITE_* values from .env without adding a dependency. */
async function readEnv() {
  const file = path.join(root, '..', '.env');
  if (!existsSync(file)) return {};
  const text = await readFile(file, 'utf8');
  return Object.fromEntries(
    text
      .split('\n')
      .map((line) => line.trim())
      .filter((line) => line && !line.startsWith('#') && line.includes('='))
      .map((line) => {
        const i = line.indexOf('=');
        return [line.slice(0, i).trim(), line.slice(i + 1).trim().replace(/^["']|["']$/g, '')];
      }),
  );
}

const escape = (value) =>
  String(value).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/** Live content if the API answers, the bundled defaults otherwise. */
async function loadContent(apiBase) {
  if (!apiBase) return { content: defaultContent, source: 'bundled defaults' };
  try {
    const response = await fetch(`${apiBase.replace(/\/$/, '')}/api/content`, {
      signal: AbortSignal.timeout(4000),
    });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const content = await response.json();
    if (!content?.site) throw new Error('unexpected shape');
    return { content, source: apiBase };
  } catch (error) {
    return { content: defaultContent, source: `bundled defaults (API: ${error.message})` };
  }
}

const env = await readEnv();
const SITE = (process.env.VITE_SITE_URL || env.VITE_SITE_URL || 'https://sufianahmed.dev').replace(/\/$/, '');
const API = process.env.VITE_API_BASE || env.VITE_API_BASE || '';

const { content, source } = await loadContent(API);
const absolute = (url) => (/^https?:\/\//i.test(url) ? url : `${SITE}${url.startsWith('/') ? '' : '/'}${url}`);

const images = [
  content.hero?.image && { url: content.hero.image, title: content.hero.imageAlt || content.hero.name },
  ...(content.projects || []).map((p) => p.image && { url: p.image, title: `${p.title} — ${p.blurb || ''}`.trim() }),
]
  .filter(Boolean)
  .filter((img) => !img.url.startsWith('data:'));

const lastmod = (content.updatedAt ? new Date(content.updatedAt) : new Date()).toISOString().slice(0, 10);

const imageXml = images
  .map(
    (img) =>
      `    <image:image>\n      <image:loc>${escape(absolute(img.url))}</image:loc>\n      <image:title>${escape(
        img.title.slice(0, 120),
      )}</image:title>\n    </image:image>`,
  )
  .join('\n');

const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
        xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">
  <url>
    <loc>${SITE}/</loc>
    <lastmod>${lastmod}</lastmod>
    <changefreq>weekly</changefreq>
    <priority>1.0</priority>
${imageXml ? `${imageXml}\n` : ''}  </url>
</urlset>
`;

if (!existsSync(DIST)) {
  console.error('  sitemap: dist/ does not exist — run this after "vite build".');
  process.exit(1);
}

await writeFile(path.join(DIST, 'sitemap.xml'), xml, 'utf8');
console.log(`  sitemap.xml written for ${SITE} (content from ${source}, ${images.length} image${images.length === 1 ? '' : 's'})`);
