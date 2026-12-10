import { mkdtemp, readFile, writeFile, rm } from 'node:fs/promises';
import { resolve, join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { build } from 'vite';
import react from '@vitejs/plugin-react';

const root = process.cwd();
const manifestFile = join(root, 'dist', '.vite', 'manifest.json');
const manifest = JSON.parse(await readFile(manifestFile, 'utf8'));
const routeModules = {
  '/': 'Home',
  '/services': 'AllServices',
  '/portfolio': 'AllProjects',
  '/privacy': 'PrivacyPolicy',
  '/terms': 'TermsOfService',
  '/services/flutter-app-development': 'FlutterService',
  '/services/android-app-development': 'AndroidService',
  '/services/web-development': 'WebService',
};
const temp = await mkdtemp(join(root, '.prerender-'));
try {
  // A separate SSR build generates HTML only. Never ship the server bundle.
  await build({
    configFile: false,
    plugins: [react()],
    publicDir: false,
    build: {
      ssr: resolve(root, 'src/entry-prerender.jsx'),
      outDir: temp,
      emptyOutDir: true,
      rollupOptions: { output: { entryFileNames: 'render.mjs' } },
    },
  });
  const { paths, renderPage } = await import(pathToFileURL(join(temp, 'render.mjs')).href);
  for (const path of paths) {
    const file = join(root, 'dist', path.slice(1), 'index.html');
    let html = await readFile(file, 'utf8');
    // Homepage pilot: its complete compiled stylesheet is small when compressed.
    // Inline the exact generated CSS rather than hand-maintaining a critical
    // subset or risking unstyled content. Keep the shared asset on other routes.
    if (path === '/') {
      const links = [...html.matchAll(/<link\b[^>]*\brel="stylesheet"[^>]*>/g)];
      if (links.length !== 1) throw new Error('Expected one homepage stylesheet');
      const tag = links[0][0];
      const href = tag.match(/\bhref="(\/assets\/[^"\/]+\.css)"/)?.[1];
      if (!href) throw new Error('Unexpected homepage stylesheet URL');
      const css = await readFile(join(root, 'dist', href.slice(1)), 'utf8');
      if (Buffer.byteLength(css) > 32 * 1024 || /<\/style/i.test(css) || /@import\b/i.test(css)) {
        throw new Error('Homepage CSS no longer safe for inline pilot');
      }
      // CSS URLs must retain their meaning when moved from /assets to /.
      for (const [, value] of css.matchAll(/url\(\s*["']?([^"')]+)["']?\s*\)/gi)) {
        if (!/^(?:\/|data:|https?:|#)/i.test(value.trim())) {
          throw new Error('Relative URL in homepage CSS: ' + value);
        }
      }
      html = html.replace(tag, () => '<style data-home-css>' + css + '</style>');
    }
    // Preload only the requested route; expensive features stay on demand.
    const entry = manifest['src/pages/' + routeModules[path] + '.jsx'];
    if (!entry?.isDynamicEntry || !/^assets\/[\w.-]+\.js$/.test(entry.file)) {
      throw new Error('Missing client route entry: ' + path);
    }
    html = html.replace('</head>', () => '  <link rel="modulepreload" crossorigin href="/' + entry.file + '">\n  </head>');
    const marker = '<div id="root"></div>';
    if (html.split(marker).length !== 2) throw new Error('Missing or duplicate HTML root: ' + path);
    const content = renderPage(path);
    if (!content.includes('<main') || !content.includes('<h1')) throw new Error('Incomplete prerender: ' + path);
    await writeFile(file, html.replace(marker, () => '<div id="root" data-prerendered="page">' + content + '</div>'));
    console.log('Prerendered ' + path + ' (' + Buffer.byteLength(content) + ' bytes)');
  }
  await rm(manifestFile);
} finally {
  await rm(temp, { recursive: true, force: true });
}
