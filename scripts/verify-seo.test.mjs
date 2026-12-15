import { readFileSync, existsSync } from 'node:fs';
import assert from 'node:assert/strict';
import { test } from 'node:test';

const origin = 'https://www.csdevstudio.com';
const routes = [
  {
    path: 'dist/index.html',
    title: 'Custom Android Apps, Flutter & Web Development | CS Dev Studio',
    canonical: origin + '/',
    structuredType: 'WebSite',
  },
  {
    path: 'dist/services/index.html',
    title: 'Android, Flutter & Web Development Services | CS Dev Studio',
    canonical: origin + '/services',
    structuredType: 'CollectionPage',
    count: 6,
  },
  {
    path: 'dist/portfolio/index.html',
    title: 'App & Website Development Projects | CS Dev Studio',
    canonical: origin + '/portfolio',
    structuredType: 'CollectionPage',
    count: 4,
  },
  {
    path: 'dist/services/flutter-app-development/index.html',
    title: 'Flutter App Development Services in India | CS Dev Studio',
    canonical: origin + '/services/flutter-app-development',
    structuredType: 'WebPage',
  },
  {
    path: 'dist/services/android-app-development/index.html',
    title: 'Custom Android App Development Services in India | CS Dev Studio',
    canonical: origin + '/services/android-app-development',
    structuredType: 'WebPage',
  },
  {
    path: 'dist/services/web-development/index.html',
    title: 'Business Website Development Services in India | CS Dev Studio',
    canonical: origin + '/services/web-development',
    structuredType: 'WebPage',
  },
  {
    path: 'dist/privacy/index.html',
    title: 'Privacy Policy | CS Dev Studio',
    canonical: origin + '/privacy',
    structuredType: 'WebPage',
    privacy: true,
  },
  {
    path: 'dist/terms/index.html',
    title: 'Terms of Service | CS Dev Studio',
    canonical: origin + '/terms',
    structuredType: 'WebPage',
    privacy: true,
  },
];

const descriptions = new Set();
for (const route of routes) {
  test(`Built route ${route.path} has valid page-specific SEO metadata`, () => {
    assert.ok(existsSync(route.path), `Missing ${route.path}`);
    const html = readFileSync(route.path, 'utf8');
    assert.ok(html.includes(`<title>${route.title}</title>`), 'Wrong initial title');
    assert.ok(html.includes(`<link rel="canonical" href="${route.canonical}" />`), 'Wrong canonical');
    assert.ok(html.includes(`<meta property="og:url" content="${route.canonical}" />`), 'Wrong social URL');
    assert.ok(html.includes(`<meta property="og:title" content="${route.title}" />`), 'Wrong Open Graph title');
    assert.ok(html.includes(`<meta name="twitter:title" content="${route.title}" />`), 'Wrong Twitter title');
    assert.match(html, /<meta name="robots" content="index, follow" \/>/);
    const description = html.match(/<meta name="description" content="([^"]{60,})" \/>/)?.[1];
    assert.ok(description, 'Missing meaningful description');
    assert.ok(!descriptions.has(description), 'Duplicate page description');
    descriptions.add(description);
    assert.ok(html.includes(`<meta name="twitter:description" content="${description}" />`), 'Wrong Twitter description');
    assert.ok(html.includes(`<meta property="og:description" content="${description}" />`), 'Wrong Open Graph description');
    assert.match(html, /<html lang="en">/);
    assert.match(html, /<script[^>]+type="module"[^>]+src="\/assets\//);

    // Validate real JSON-LD instead of checking whether a string merely exists.
    const blocks = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)]
      .map((match) => JSON.parse(match[1]));
    const org = blocks.find((block) => block['@type'] === 'Organization');
    const page = blocks.find((block) => block['@type'] === route.structuredType);
    assert.equal(org?.['@id'], origin + '/#organization');
    assert.equal(org?.name, 'CS Dev Studio');
    assert.ok(page, `Missing ${route.structuredType} schema`);

    if (route.structuredType === 'WebSite') {
      assert.equal(page.url, route.canonical);
      assert.equal(page.name, 'CS Dev Studio');
      assert.deepEqual(org.alternateName, ['CSDevStudio', 'CS DevStudio', 'CS Dev']);
      assert.deepEqual(page.alternateName, ['CSDevStudio', 'CS DevStudio', 'CS Dev', 'csdevstudio.com']);
      assert.equal(page.publisher?.['@id'], org['@id']);
      assert.equal(blocks.filter(block => block['@type'] === 'WebSite').length, 1);
    } else if (route.privacy) {
      assert.equal(page.url, route.canonical);
      assert.equal(page.publisher?.['@id'], origin + '/#organization');
      assert.deepEqual(page.breadcrumb?.itemListElement?.map(item => item.item), [origin + '/', route.canonical]);
    } else if (route.structuredType === 'WebPage') {
      assert.equal(page.url, route.canonical);
      assert.deepEqual(page.breadcrumb?.itemListElement?.map(item => item.item), [origin + '/', origin + '/services', route.canonical]);
      assert.equal(page.mainEntity?.['@type'], 'Service');
      assert.equal(page.mainEntity?.provider?.['@id'], origin + '/#organization');
      assert.equal(page.mainEntity?.url, route.canonical);
    } else {
      assert.equal(page.url, route.canonical);
      const crumbs = page.breadcrumb?.itemListElement;
      assert.equal(crumbs?.length, 2);
      assert.equal(crumbs[0].item, origin + '/');
      assert.equal(crumbs[1].item, route.canonical);
      assert.equal(page.mainEntity?.itemListElement?.length, route.count);
      const positions = page.mainEntity.itemListElement.map((item) => item.position);
      assert.deepEqual(positions, Array.from({ length: route.count }, (_, i) => i + 1));
    }
  });
}

test('Sitemap and robots.txt align with all published URLs', () => {
  const sitemap = readFileSync('dist/sitemap.xml', 'utf8');
  const robots = readFileSync('dist/robots.txt', 'utf8');
  const locs = [...sitemap.matchAll(/<loc>(.*?)<\/loc>/g)].map((match) => match[1]);
  assert.deepEqual(locs, routes.map((route) => route.canonical));
  assert.ok(robots.includes('Sitemap: ' + origin + '/sitemap.xml'));
  assert.ok(!/Disallow:\s*\//.test(robots), 'All crawlers should not be blocked');
});


test('Three service routes contain real prerendered headings, FAQs and links', () => {
  const expected = [
    ['flutter-app-development', 'Flutter App Development', 'When should I choose Flutter instead of native Android?'],
    ['android-app-development', 'Android App Development', 'What kinds of business workflows can an Android app support?'],
    ['web-development', 'Website Development', 'Who manages hosting, updates and website handover?'],
  ];
  for (const [slug, heading, faq] of expected) {
    const html = readFileSync('dist/services/' + slug + '/index.html', 'utf8');
    const body = html.match(/<body[^>]*>([\s\S]*?)<\/body>/)?.[1] || '';
    assert.ok(body.includes('data-prerendered="page"'));
    assert.equal((body.match(/<h1\b/g) || []).length, 1);
    assert.ok(body.match(/<h1[^>]*>[\s\S]*?<\/h1>/)?.[0].includes(heading));
    assert.ok(body.includes(faq));
    assert.ok(body.includes('href="/portfolio"'));
    assert.ok(body.includes('href="/#contact"'));
    assert.ok(!body.includes('id="analytics-privacy"'));
    assert.ok(!body.includes('googletagmanager.com'));
  }
});


test('Four additional pages contain visible original content and links before JavaScript', () => {
  const expected = [
    ['services', 'Development Services', 'Backend &amp; Cloud Integration'],
    ['portfolio', 'Project Work', 'Dairy Seva'],
    ['privacy', 'Privacy Policy', 'Optional analytics depends on the website configuration'],
    ['terms', 'Terms of Service', 'Authorized reverse engineering'],
  ];
  for (const [path, heading, content] of expected) {
    const html = readFileSync('dist/' + path + '/index.html', 'utf8');
    const body = html.match(/<body[^>]*>([\s\S]*?)<\/body>/)?.[1] || '';
    assert.ok(body.includes('data-prerendered="page"'));
    assert.equal((body.match(/<h1\b/g) || []).length, 1);
    assert.ok(body.match(/<h1[^>]*>[\s\S]*?<\/h1>/)?.[0].includes(heading));
    assert.ok(body.includes(content));
    assert.ok(body.includes('href="/"'));
    assert.ok(!/<main[^>]*style="[^"]*opacity:0(?:;|")/.test(body));
    assert.ok(!body.includes('id="analytics-privacy"'));
    assert.ok(!body.includes('googletagmanager.com'));
    if (path === 'portfolio') {
      assert.equal((body.match(/<img\b/g) || []).length, 14);
      assert.equal((body.match(/loading="lazy"/g) || []).length, 14);
    }
  }
});


test('Portfolio contains descriptive crawlable links to matching development services', () => {
  const html = readFileSync('dist/portfolio/index.html', 'utf8');
  const expected = [
    ['/services', 'app and web development services'],
    ['/services/android-app-development', 'Custom Android app development'],
    ['/services/flutter-app-development', 'Flutter app development services'],
    ['/services/web-development', 'Business website development'],
  ];
  const anchors = [...html.matchAll(/<a\b[^>]*href="([^"]+)"[^>]*>([^<]+)<\/a>/g)];
  for (const [href, label] of expected) {
    assert.ok(anchors.some(a => a[1] === href && a[2] === label), 'Missing descriptive link: ' + href);
  }
});

test('Own website case study is prerendered with dated evidence and limitations', () => {
  const html = readFileSync('dist/portfolio/index.html', 'utf8');
  for (const s of ['id="studio-case-study"', 'Own website', '10 December 2026', '74% lower', '~50% fewer draws', 'not a guarantee of search rankings', 'Explore responsive website and web app development']) assert.ok(html.includes(s), s);
  assert.ok(html.includes('href="/services/web-development"'));
});

test('Homepage contains original sections and safe, disabled form before hydration', () => {
  const html = readFileSync('dist/index.html', 'utf8');
  const body = html.match(/<body[^>]*>([\s\S]*?)<\/body>/)?.[1] || '';
  assert.ok(body.includes('data-prerendered="page"'));
  assert.equal((body.match(/<h1\b/g) || []).length, 1);
  for (const id of ['services','portfolio','contact']) assert.ok(body.includes('id="' + id + '"'));
  for (const title of ['Dairy Seva','Weather Alive 3D','AT Solar']) assert.ok(body.includes(title));
  assert.ok(body.includes('data-robot-viewport'));
  assert.ok(body.includes('aria-label="3D robot preview"'));
  assert.ok(!body.includes('<canvas'));
  const form = body.match(/<form\b[\s\S]*?<\/form>/)?.[0];
  assert.ok(form);
  assert.ok(form.includes('method="post"'));
  assert.ok(form.includes('Enable JavaScript to send an enquiry'));
  const controls = [...form.matchAll(/<(input|select|textarea|button)\b[^>]*>/g)].map(m => m[0]);
  assert.equal(controls.length, 7);
  for (const id of ['contact-country-code', 'contact-phone']) {
    const input = controls.find(control => control.includes('id="' + id + '"'));
    assert.ok(input, 'Missing phone control: ' + id);
    assert.match(input, /\btype="tel"/);
    assert.match(input, /\brequired(?:=""|\s|>)/);
  }
  assert.ok(form.includes('value="Flutter App Development"'));
  assert.ok(form.includes('id="contact-form"'));
  for (const control of controls) assert.match(control, /\bdisabled(?:=""|\s|>)/);
  assert.ok(body.includes('href="mailto:offical.csdevstudio@gmail.com"'));
  assert.ok(body.includes('href="https://wa.me/'));
  assert.ok(!body.includes('id="analytics-privacy"'));
  assert.ok(!body.includes('googletagmanager.com'));
});


test('Services and Portfolio start visible without the SPA entrance animation', () => {
  for (const path of ['services','portfolio']) {
    const html = readFileSync('dist/' + path + '/index.html', 'utf8');
    const main = html.match(/<main\b[^>]*>/)?.[0];
    assert.ok(main);
    assert.ok(!main.includes('page-entry'));
    assert.ok(!main.includes('opacity:0'));
  }
});


test('Homepage embeds the exact compiled stylesheet; other routes retain shared CSS', () => {
  const home = readFileSync('dist/index.html', 'utf8');
  const inline = home.match(/<style data-home-css>([\s\S]*?)<\/style>/)?.[1];
  assert.ok(inline);
  assert.ok(Buffer.byteLength(inline) <= 32 * 1024);
  assert.ok(!/<link\b[^>]*rel="stylesheet"/.test(home));
  for (const path of ['services','portfolio','privacy','terms','services/flutter-app-development','services/android-app-development','services/web-development']) {
    const html = readFileSync('dist/' + path + '/index.html', 'utf8');
    const tag = html.match(/<link\b[^>]*rel="stylesheet"[^>]*>/)?.[0];
    assert.ok(tag);
    const href = tag.match(/href="(\/assets\/[^"]+\.css)"/)?.[1];
    assert.ok(href);
    assert.equal(inline, readFileSync('dist' + href, 'utf8'));
    assert.ok(!html.includes('data-home-css'));
  }
});


test('Each public page preloads only its own route chunk', () => {
  const entries = {
    'index.html': 'Home',
    'services/index.html': 'AllServices',
    'portfolio/index.html': 'AllProjects',
    'privacy/index.html': 'PrivacyPolicy',
    'terms/index.html': 'TermsOfService',
    'services/flutter-app-development/index.html': 'FlutterService',
    'services/android-app-development/index.html': 'AndroidService',
    'services/web-development/index.html': 'WebService',
  };
  for (const [file, name] of Object.entries(entries)) {
    const html = readFileSync('dist/' + file, 'utf8');
    const links = [...html.matchAll(/<link\b[^>]*rel="modulepreload"[^>]*>/g)].map(m => m[0]);
    const expected = links.filter(tag => tag.includes('/assets/' + name + '-'));
    assert.equal(expected.length, 1, 'Missing route preload: ' + name);
    const href = expected[0].match(/href="(\/assets\/[^"]+\.js)"/)?.[1];
    assert.ok(href);
    assert.ok(readFileSync('dist' + href).length > 0);
    assert.ok(!links.some(tag => /Robot|three|AIChatbot|emailjs/i.test(tag)));
    for (const other of Object.values(entries).filter(n => n !== name)) {
      assert.ok(!links.some(tag => tag.includes('/assets/' + other + '-')));
    }
  }
});


test('Immutable caching is restricted to build-generated hashed JS and CSS', async () => {
  const { readdirSync, existsSync } = await import('node:fs');
  const config = JSON.parse(readFileSync('vercel.json', 'utf8'));
  const src = '^/assets/[A-Za-z0-9_.-]+-[A-Za-z0-9_-]{8}\\.(js|css)$';
  assert.deepEqual(config.routes[0], {
    src, headers: { 'Cache-Control': 'public, max-age=31536000, immutable' }, continue: true,
  });
  assert.deepEqual(config.routes[2], { handle: 'filesystem' });
  assert.deepEqual(config.routes.at(-2), { src, status: 404, headers: { 'Cache-Control': 'no-store' } });
  assert.equal(config.routes.length, 20);
  for (const route of ['services', 'portfolio', 'privacy', 'terms', 'services/flutter-app-development', 'services/android-app-development', 'services/web-development']) {
    for (const suffix of ['', '/']) {
      assert.ok(config.routes.some(r => r.src === '^/' + route + suffix + '$' && r.dest === '/' + route + '/index.html'));
    }
  }
  const asset = /^\/assets\/[A-Za-z0-9_.-]+-[A-Za-z0-9_-]{8}\.(js|css)$/;
  assert.ok(!existsSync('public/assets'), 'Reserve /assets for Vite-generated files');
  const built = readdirSync('dist/assets', { withFileTypes: true });
  assert.ok(built.length > 0);
  for (const entry of built) {
    if (/\.(js|css)$/.test(entry.name)) {
      assert.ok(entry.isFile() && asset.test('/assets/' + entry.name), entry.name);
    }
  }
  for (const url of ['/', '/services', '/portfolio', '/robots.txt', '/sitemap.xml', '/robot.glb', '/favicon.svg', '/projects/dairy-seva/billing.webp', '/assets/main.js', '/assets/plain.css', '/assets/main-123.js', '/assets/main-12345678.html']) {
    assert.ok(!asset.test(url), url);
  }
});

test('Robot environment is local and retains the original HDR bytes', async () => {
  const { createHash } = await import('node:crypto');
  const asset = 'robot-environment-7afe4c2f.hdr';
  const expected = '7afe4c2f9700ee78c7477c53fa355463d7dda1fdede401432d6b5f9ff0a95696';
  for (const dir of ['public', 'dist']) {
    assert.equal(createHash('sha256').update(readFileSync(dir + '/' + asset)).digest('hex'), expected);
  }
  const source = readFileSync('src/components/RobotHero.jsx', 'utf8');
  assert.ok(source.includes("environment={{ files: '/robot-environment-72a5852e.hdr' }}"));
  assert.ok(!source.includes("environment={{ files: '/" + asset + "' }}"));
  assert.ok(!source.includes('environment="city"'));
});

test('Versioned Robot assets preserve bytes and protect legacy and missing URLs', async () => {
  const { createHash } = await import('node:crypto');
  const { readdirSync, existsSync } = await import('node:fs');
  const config = JSON.parse(readFileSync('vercel.json', 'utf8'));
  const src = '^/robot-(?:model-[a-f0-9]{8}\\.glb|environment-[a-f0-9]{8}\\.hdr)$';
  assert.deepEqual(config.routes[1], {
    src, headers: { 'Cache-Control': 'public, max-age=31536000, immutable' }, continue: true,
  });
  assert.deepEqual(config.routes[3], { src: '^/robot\\.glb$', dest: '/robot-model-99b2e9fe.glb' });
  assert.deepEqual(config.routes.at(-1), { src, status: 404, headers: { 'Cache-Control': 'no-store' } });
  const assets = {
    'robot-model-99b2e9fe.glb': '99b2e9fe9331fd6661ea79d6fc6e6a07f5aa509455520feaf59483d3f5070c17',
    'robot-environment-7afe4c2f.hdr': '7afe4c2f9700ee78c7477c53fa355463d7dda1fdede401432d6b5f9ff0a95696',
    'robot-environment-72a5852e.hdr': '72a5852eaba75af29db56c9fdfea34e450d9e3ff1dddda43c927d3aab5994fe0',
  };
  const matcher = new RegExp(src);
  for (const dir of ['public', 'dist']) {
    assert.ok(!existsSync(dir + '/robot.glb'));
    assert.deepEqual(readdirSync(dir).filter(n => matcher.test('/' + n)).sort(), Object.keys(assets).sort());
    for (const [name, expected] of Object.entries(assets)) {
      assert.equal(createHash('sha256').update(readFileSync(dir + '/' + name)).digest('hex'), expected);
      assert.ok(name.includes(expected.slice(0, 8)));
    }
  }
  assert.ok(readFileSync('src/components/RobotHero.jsx', 'utf8').includes("useGLTF('/robot-model-99b2e9fe.glb')"));
  for (const path of ['/robot.glb', '/robot-model.glb', '/robot-environment.hdr', '/robot-model-123.glb', '/robot-model-99b2e9fe.html', '/robots.txt']) {
    assert.ok(!matcher.test(path), path);
  }
});
