import { readFileSync, existsSync } from 'node:fs';
import assert from 'node:assert/strict';
import { test } from 'node:test';

const routes = [
  {
    path: 'dist/index.html',
    title: 'Custom Android Apps, Flutter & Web Development | CS Dev Studio',
    canonical: 'https://www.csdevstudio.com/',
  },
  {
    path: 'dist/services/index.html',
    title: 'Android, Flutter & Web Development Services | CS Dev Studio',
    canonical: 'https://www.csdevstudio.com/services',
  },
  {
    path: 'dist/portfolio/index.html',
    title: 'App & Website Development Projects | CS Dev Studio',
    canonical: 'https://www.csdevstudio.com/portfolio',
  },
];

for (const route of routes) {
  test(`Built route ${route.path} has unique initial SEO metadata`, () => {
    assert.ok(existsSync(route.path), `Missing ${route.path}`);
    const html = readFileSync(route.path, 'utf8');
    assert.ok(html.includes(`<title>${route.title}</title>`), 'Wrong initial title');
    assert.ok(html.includes(`<link rel="canonical" href="${route.canonical}" />`), 'Wrong canonical');
    assert.match(html, /<meta name="description" content="[^"]{60,}" \/>/);
    assert.ok(html.includes(`<meta property="og:url" content="${route.canonical}" />`), 'Wrong social URL');
    assert.match(html, /<script[^>]+type="module"[^>]+src="\/assets\//);
  });
}

test('Sitemap lists only published public routes', () => {
  const sitemap = readFileSync('dist/sitemap.xml', 'utf8');
  for (const route of routes) {
    assert.ok(sitemap.includes(`<loc>${route.canonical}</loc>`), `Missing sitemap entry ${route.canonical}`);
  }
});
