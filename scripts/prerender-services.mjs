import { mkdtemp, readFile, writeFile, rm } from 'node:fs/promises';
import { resolve, join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { build } from 'vite';
import react from '@vitejs/plugin-react';

const root = process.cwd();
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
  const { paths, renderService } = await import(pathToFileURL(join(temp, 'render.mjs')).href);
  for (const path of paths) {
    const file = join(root, 'dist', path.slice(1), 'index.html');
    const html = await readFile(file, 'utf8');
    const marker = '<div id="root"></div>';
    if (html.split(marker).length !== 2) throw new Error('Missing or duplicate HTML root: ' + path);
    const content = renderService(path);
    if (!content.includes('<main') || !content.includes('<h1')) throw new Error('Incomplete prerender: ' + path);
    await writeFile(file, html.replace(marker, () => '<div id="root" data-prerendered="service">' + content + '</div>'));
    console.log('Prerendered ' + path + ' (' + Buffer.byteLength(content) + ' bytes)');
  }
} finally {
  await rm(temp, { recursive: true, force: true });
}
