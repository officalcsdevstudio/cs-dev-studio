import assert from 'node:assert/strict';
import { spawn, execFileSync } from 'node:child_process';
import { existsSync, mkdtempSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const origin = 'http://127.0.0.1:4173';
const chromeOptions = [process.env.CHROME_BIN, 'google-chrome', 'google-chrome-stable', 'chromium', 'chromium-browser'].filter(Boolean);
let chromeExecutable = null;
for (const option of chromeOptions) {
  try {
    execFileSync('which', [option], { stdio: 'ignore' });
    chromeExecutable = option;
    break;
  } catch {}
}
assert.ok(chromeExecutable, 'Chrome/Chromium is required for the browser smoke test');

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
async function until(fn, label, timeout = 20000) {
  const start = Date.now();
  while (Date.now() - start < timeout) {
    try {
      const output = await fn();
      if (output) return output;
    } catch {}
    await sleep(250);
  }
  throw new Error('Timed out waiting for ' + label);
}

const profileDir = mkdtempSync(join(tmpdir(), 'csdev-chrome-'));
const preview = spawn(process.execPath, ['node_modules/vite/bin/vite.js', 'preview', '--host', '127.0.0.1', '--port', '4173', '--strictPort'], { stdio: 'ignore' });
let chrome;
let socket;

try {
  await until(async () => {
    const result = await fetch(origin + '/');
    return result.status === 200;
  }, 'Vite preview server');

  chrome = spawn(chromeExecutable, [
    '--headless=new',
    '--no-sandbox',
    '--disable-dev-shm-usage',
    '--enable-unsafe-swiftshader',
    '--no-first-run',
    '--no-default-browser-check',
    '--remote-debugging-port=0',
    '--user-data-dir=' + profileDir,
    'about:blank',
  ], { stdio: 'ignore' });

  const debugFile = join(profileDir, 'DevToolsActivePort');
  await until(() => existsSync(debugFile), 'Chrome debugging port');
  const port = Number(readFileSync(debugFile, 'utf8').split('\n')[0]);
  const targetRes = await fetch('http://127.0.0.1:' + port + '/json/new?about:blank', { method: 'PUT' });
  assert.equal(targetRes.status, 200, 'Chrome debugging target should open');
  const target = await targetRes.json();

  socket = new WebSocket(target.webSocketDebuggerUrl);
  await new Promise((resolve, reject) => {
    socket.onopen = resolve;
    socket.onerror = reject;
  });

  let idCounter = 0;
  const pending = new Map();
  socket.onmessage = (event) => {
    const message = JSON.parse(event.data);
    if (!message.id) return;
    const item = pending.get(message.id);
    if (!item) return;
    pending.delete(message.id);
    if (message.error) item.reject(new Error(message.error.message));
    else item.resolve(message.result);
  };
  const send = (method, params = {}) => new Promise((resolve, reject) => {
    const id = ++idCounter;
    pending.set(id, { resolve, reject });
    socket.send(JSON.stringify({ id, method, params }));
  });

  await send('Page.enable');
  await send('Runtime.enable');
  await send('Network.enable');

  const readState = async () => {
    const expression = '(' + (() => {
      const h1 = document.querySelector('h1');
      const links = [...document.querySelectorAll('nav a')].map((el) => el.getAttribute('href'));
      return {
        title: document.title,
        h1: h1?.textContent?.replace(/\s+/g, ' ').trim() || '',
        url: location.pathname,
        viewport: window.innerWidth,
        pageWidth: document.documentElement.scrollWidth,
        links,
        form: !!document.querySelector('#contact form'),
        emailInput: !!document.querySelector('input[type="email"]'),
        sendButton: !!document.querySelector('#contact button[type="submit"]'),
        canvasCount: document.querySelectorAll('canvas').length,
        serviceItems: document.querySelectorAll('article').length,
      };
    }).toString() + ')()';
    const result = await send('Runtime.evaluate', { expression, returnByValue: true });
    if (result.exceptionDetails) throw new Error('Browser JavaScript exception');
    return result.result.value;
  };

  const cases = [
    { name: 'desktop-home', path: '/', width: 1365, height: 850, title: 'Custom Android Apps, Flutter & Web Development | CS Dev Studio', heading: /Custom Android Apps/ },
    { name: 'desktop-services', path: '/services', width: 1365, height: 850, title: 'Android, Flutter & Web Development Services | CS Dev Studio', heading: /Development Services/ },
    { name: 'desktop-portfolio', path: '/portfolio', width: 1365, height: 850, title: 'App & Website Development Projects | CS Dev Studio', heading: /Project Work/ },
    { name: 'mobile-home', path: '/', width: 390, height: 844, title: 'Custom Android Apps, Flutter & Web Development | CS Dev Studio', heading: /Custom Android Apps/ },
    { name: 'mobile-services', path: '/services', width: 390, height: 844, title: 'Android, Flutter & Web Development Services | CS Dev Studio', heading: /Development Services/ },
    { name: 'mobile-portfolio', path: '/portfolio', width: 390, height: 844, title: 'App & Website Development Projects | CS Dev Studio', heading: /Project Work/ },
  ];

  mkdirSync('artifacts/screenshots', { recursive: true });
  for (const item of cases) {
    await send('Emulation.setDeviceMetricsOverride', {
      width: item.width,
      height: item.height,
      deviceScaleFactor: 1,
      mobile: item.width <= 500,
    });
    const navigation = await send('Page.navigate', { url: origin + item.path });
    assert.ok(!navigation.errorText, item.name + ' navigation failed: ' + navigation.errorText);

    const state = await until(async () => {
      const value = await readState();
      return value && item.heading.test(value.h1) ? value : false;
    }, item.name + ' content render');

    assert.equal(state.title, item.title, item.name + ': incorrect SEO title');
    assert.equal(state.url, item.path, item.name + ': incorrect route');
    assert.ok(state.pageWidth <= state.viewport + 2, item.name + ': horizontal page overflow ' + state.pageWidth + ' > ' + state.viewport);

    // Mobile navigation is only mounted when the menu is opened.
    if (item.width <= 500) {
      await send('Runtime.evaluate', {
        expression: "document.querySelector('button[aria-controls=\"mobile-primary-nav\"]')?.click()",
      });
      const menuOpen = await until(async () => {
        const menu = await send('Runtime.evaluate', {
          expression: "!!document.getElementById('mobile-primary-nav')",
          returnByValue: true,
        });
        return menu.result.value;
      }, item.name + ' mobile navigation menu');
      assert.equal(menuOpen, true, item.name + ': mobile menu failed to open');
    }
    const navigationState = await readState();
    assert.ok(navigationState.links.includes('/services'), item.name + ': services navigation link missing');
    assert.ok(navigationState.links.includes('/portfolio'), item.name + ': portfolio navigation link missing');
    assert.ok(navigationState.links.includes('/#contact'), item.name + ': contact navigation link missing');

    if (item.name === 'desktop-home') {
      // The help widget is shipped separately and must still open on demand.
      const initialHelp = await send('Runtime.evaluate', {
        expression: '!!document.getElementById("quick-help-heading")',
        returnByValue: true,
      });
      assert.equal(initialHelp.result.value, false, 'FAQ must not mount until opened');
      await send('Runtime.evaluate', {
        expression: '[...document.querySelectorAll("button")].find((button) => button.textContent?.includes("Quick Help"))?.click()',
      });
      await until(async () => {
        const result = await send('Runtime.evaluate', {
          expression: '!!document.getElementById("quick-help-heading")',
          returnByValue: true,
        });
        return result.result.value;
      }, 'on-demand Quick Help dialog');
      await send('Runtime.evaluate', {
        expression: "document.querySelector('button[aria-label=\"Close quick help\"]')?.click()",
      });
      console.log('PASS desktop-home: on-demand Quick Help widget opens and closes');
    }

    if (item.name === 'mobile-home') {
      // The initial mobile view should not initialize the WebGL scene.
      await sleep(700);
      const initialMobile = await readState();
      assert.equal(initialMobile.canvasCount, 0, 'mobile-home: 3D robot should wait for interaction');
    }

    if (item.path === '/') {
      assert.ok(state.form && state.emailInput && state.sendButton, item.name + ': contact form fields missing');
      // The expensive 3D module is lazy: it must mount when scrolled into view.
      await send('Runtime.evaluate', { expression: 'document.querySelector("[data-robot-viewport]")?.scrollIntoView({block: "center"})' });
      await until(async () => {
        const latest = await readState();
        return latest.canvasCount >= 1;
      }, item.name + ' lazy 3D robot canvas', 25000);
      await send('Runtime.evaluate', { expression: 'window.scrollTo(0, 0)' });
    } else {
      assert.ok(state.serviceItems >= 3, item.name + ': expected project/service cards');
    }

    if (item.width <= 500) {
      await send('Runtime.evaluate', { expression: "document.querySelector('button[aria-controls=\"mobile-primary-nav\"]')?.click()" });
    }
    await sleep(500);
    const shot = await send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: false });
    writeFileSync('artifacts/screenshots/' + item.name + '.png', Buffer.from(shot.data, 'base64'));
    if (item.path === '/portfolio') {
      await send('Runtime.evaluate', {
        expression: 'document.getElementById("dairy-seva-gallery-title")?.scrollIntoView({block:"start"})',
      });
      const gallery = await until(async () => {
        const result = await send('Runtime.evaluate', {
          expression: `(() => {
            const images = [...document.querySelectorAll('section[aria-labelledby="dairy-seva-gallery-title"] img')];
            return { count: images.length, loaded: images.filter((img) => img.complete && img.naturalWidth > 0 && img.naturalHeight > 0).length };
          })()`,
          returnByValue: true,
        });
        const state = result.result.value;
        return state?.count === 4 && state.loaded === 4 ? state : false;
      }, item.name + ' Dairy Seva screenshot loading');
      assert.equal(gallery.loaded, 4, item.name + ': all four gallery images should load');
      await sleep(500);
      const galleryShot = await send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: false });
      writeFileSync('artifacts/screenshots/' + item.name + '-gallery.png', Buffer.from(galleryShot.data, 'base64'));
      console.log('PASS ' + item.name + ': four Dairy Seva images loaded and gallery captured');
      await send('Runtime.evaluate', {
        expression: 'document.getElementById("weather-alive-gallery-title")?.scrollIntoView({block:"start"})',
      });
      const weatherGallery = await until(async () => {
        const result = await send('Runtime.evaluate', {
          expression: `(() => {
            const images = [...document.querySelectorAll('section[aria-labelledby="weather-alive-gallery-title"] img')];
            return { count: images.length, loaded: images.filter((img) => img.complete && img.naturalWidth > 0 && img.naturalHeight > 0).length };
          })()`,
          returnByValue: true,
        });
        const state = result.result.value;
        return state?.count === 3 && state.loaded === 3 ? state : false;
      }, item.name + ' Weather Alive 3D screenshot loading');
      assert.equal(weatherGallery.loaded, 3, item.name + ': all three weather gallery images should load');
      await sleep(500);
      const weatherGalleryShot = await send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: false });
      writeFileSync('artifacts/screenshots/' + item.name + '-weather-gallery.png', Buffer.from(weatherGalleryShot.data, 'base64'));
      console.log('PASS ' + item.name + ': three Weather Alive 3D images loaded and gallery captured');
      await send('Runtime.evaluate', {
        expression: 'document.getElementById("at-solar-gallery-title")?.scrollIntoView({block:"start"})',
      });
      const solarGallery = await until(async () => {
        const result = await send('Runtime.evaluate', {
          expression: `(() => {
            const images = [...document.querySelectorAll('section[aria-labelledby="at-solar-gallery-title"] img')];
            return { count: images.length, loaded: images.filter((img) => img.complete && img.naturalWidth > 0 && img.naturalHeight > 0).length };
          })()`,
          returnByValue: true,
        });
        const state = result.result.value;
        return state?.count === 5 && state.loaded === 5 ? state : false;
      }, item.name + ' AT Solar screenshot loading');
      assert.equal(solarGallery.loaded, 5, item.name + ': all five solar gallery images should load');
      await sleep(500);
      const solarGalleryShot = await send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: false });
      writeFileSync('artifacts/screenshots/' + item.name + '-at-solar-gallery.png', Buffer.from(solarGalleryShot.data, 'base64'));
      console.log('PASS ' + item.name + ': five AT Solar images loaded and gallery captured');
      await send('Runtime.evaluate', {
        expression: 'document.getElementById("at-solar-website-gallery-title")?.scrollIntoView({block:"start"})',
      });
      const websiteGallery = await until(async () => {
        const result = await send('Runtime.evaluate', {
          expression: `(() => {
            const images = [...document.querySelectorAll('section[aria-labelledby="at-solar-website-gallery-title"] img')];
            return { count: images.length, loaded: images.filter((img) => img.complete && img.naturalWidth > 0 && img.naturalHeight > 0).length };
          })()`,
          returnByValue: true,
        });
        const state = result.result.value;
        return state?.count === 2 && state.loaded === 2 ? state : false;
      }, item.name + ' AT Solar website screenshot loading');
      assert.equal(websiteGallery.loaded, 2, item.name + ': both website screenshots should load');
      await sleep(500);
      const websiteShot = await send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: false });
      writeFileSync('artifacts/screenshots/' + item.name + '-at-solar-website-gallery.png', Buffer.from(websiteShot.data, 'base64'));
      console.log('PASS ' + item.name + ': two AT Solar website images loaded and gallery captured');
    }
    // Retake the desktop hero after model/environment assets have more time
    // to load. Compare both frames before calling the 3D visual test complete.
    if (item.name === 'desktop-home') {
      await sleep(7000);
      const lateShot = await send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: false });
      writeFileSync('artifacts/screenshots/desktop-home-late.png', Buffer.from(lateShot.data, 'base64'));
    }
    console.log('PASS ' + item.name + ': title, render, links, viewport and key components');
  }
  // Verify that a Portfolio contact CTA navigates to a lazy-loaded homepage form.
  // This is an offline test: no email is sent and no external account is contacted.
  await send('Runtime.evaluate', {
    expression: "document.querySelector('a[href=\\\"/#contact\\\"]')?.click()",
  });
  const contactNavigation = await until(async () => {
    const response = await send('Runtime.evaluate', {
      expression: "({ path: location.pathname, hash: location.hash, hasForm: !!document.querySelector('#contact form') })",
      returnByValue: true,
    });
    const state = response.result.value;
    return state.path === '/' && state.hash === '#contact' && state.hasForm ? state : false;
  }, 'Portfolio contact CTA to homepage form');
  assert.equal(contactNavigation.hasForm, true, 'contact link must reveal the actual form');

  // A required name/email/message and a valid email must be present before submit.
  const validity = await send('Runtime.evaluate', {
    expression: `(() => {
      const form = document.querySelector('#contact form');
      const email = form.querySelector('input[type="email"]');
      const requiredCount = form.querySelectorAll('[required]').length;
      const emptyBlocked = !form.checkValidity();
      email.value = 'not-an-email';
      const invalidEmailBlocked = !email.checkValidity();
      email.value = '';
      return { requiredCount, emptyBlocked, invalidEmailBlocked };
    })()`,
    returnByValue: true,
  });
  assert.equal(validity.result.value.requiredCount, 3, 'name, email and message must be required');
  assert.equal(validity.result.value.emptyBlocked, true, 'empty form must be invalid');
  assert.equal(validity.result.value.invalidEmailBlocked, true, 'invalid email must be blocked');
  console.log('PASS portfolio-to-contact navigation and contact form browser validation');


  // Temporary A/B diagnostic: compare startup long tasks with the real robot
  // and the visually identical reserved viewport (no WebGL initialization).
  // This is a controlled synthetic estimate, NOT a Lighthouse TBT value.
  await send('Emulation.setDeviceMetricsOverride', {
    width: 1365, height: 850, deviceScaleFactor: 1, mobile: false,
  });
  await send('Emulation.setCPUThrottlingRate', { rate: 4 });
  await send('Page.addScriptToEvaluateOnNewDocument', {
    source: "window.__perfLong=[]; new PerformanceObserver(list => { for (const t of list.getEntries()) window.__perfLong.push({start:t.startTime, duration:t.duration}); }).observe({type:'longtask', buffered:true});",
  });
  const abRuns = [];
  for (const variant of ['normal-1', 'direct-1', 'smallenv-1', 'direct-2', 'smallenv-2', 'normal-2']) {
    const enabled = !variant.startsWith('off');
    const light = variant.startsWith('light');
    const stage = variant.startsWith('stage');
    const canvas = variant.startsWith('canvas');
    const model = variant.startsWith('model');
    const optimized = variant.startsWith('optimized');
    const direct = variant.startsWith('direct');
    const smallenv = variant.startsWith('smallenv');
    await send('Network.clearBrowserCache');
    const nav = await send('Page.navigate', {
      url: origin + (!enabled ? '/?perf-no-robot=1' : canvas ? '/?perf-canvas-only=1' : model ? '/?perf-model-only=1' : direct ? '/?perf-stage-direct=1' : smallenv ? '/?perf-stage-small-env=1' : optimized ? '/?perf-stage-lite=1' : light ? '/?perf-light-robot=1' : stage ? '/?perf-no-stage-shadow=1' : '/'),
    });
    assert.ok(!nav.errorText, variant + ': navigation failed');
    await until(async () => {
      const snapshot = await readState();
      return snapshot.h1.includes('Custom Android Apps');
    }, variant + ': homepage ready');
    await sleep(9000);
    const metric = await send('Runtime.evaluate', {
      expression: "(() => { const tasks=(window.__perfLong||[]).filter(t=>t.start<9000); return { canvasCount:document.querySelectorAll('canvas').length, robotSuppressed:!!document.querySelector('[data-robot-suppressed]'), taskCount:tasks.length, syntheticBlockingMs:Math.round(tasks.reduce((s,t)=>s+Math.max(0,t.duration-50),0)), longestTaskMs:Math.round(Math.max(0,...tasks.map(t=>t.duration))) }; })()",
      returnByValue: true,
    });
    assert.ok(!metric.exceptionDetails, variant + ': evaluation error');
    const result = metric.result.value;
    assert.equal(result.robotSuppressed, !enabled, variant + ': wrong test variant');
    assert.equal(result.canvasCount > 0, enabled, variant + ': wrong canvas state');
    if (enabled && !canvas) {
      await until(async () => {
        const ready = await send('Runtime.evaluate', {
          expression: '!!document.querySelector("canvas[data-robot-model-ready=true]")',
          returnByValue: true,
        });
        return ready.result.value;
      }, variant + ': loaded robot model', 30000);
    }
    if (optimized || direct || smallenv || variant.startsWith('normal')) {
      const shot = await send('Page.captureScreenshot', {format:'png', captureBeyondViewport:false});
      writeFileSync('artifacts/screenshots/desktop-robot-' + variant + '.png', Buffer.from(shot.data, 'base64'));
    }
    abRuns.push({ variant, ...result });
    console.log('DESKTOP_AB_RUN ' + JSON.stringify(abRuns.at(-1)));
  }
  const mean = (items) => Math.round(items.reduce((s, n) => s + n, 0) / items.length);
  const robotNormal = abRuns.filter(r => r.variant.startsWith('normal'));
  const canvasOnly = abRuns.filter(r => r.variant.startsWith('canvas'));
  const modelOnly = abRuns.filter(r => r.variant.startsWith('model'));
  const robotOff = abRuns.filter(r => r.variant.startsWith('off'));
  const abSummary = {
    note: 'Headless Chrome, 4x CPU throttle, 1365x850 desktop; synthetic long-task blocking, not PageSpeed Lighthouse TBT',
    normalRobotMs: mean(robotNormal.map(r => r.syntheticBlockingMs)),
    canvasOnlyMs: canvasOnly.length ? mean(canvasOnly.map(r => r.syntheticBlockingMs)) : null,
    directStageMs: mean(abRuns.filter(r => r.variant.startsWith('direct')).map(r => r.syntheticBlockingMs)),
    smallEnvironmentMs: mean(abRuns.filter(r => r.variant.startsWith('smallenv')).map(r => r.syntheticBlockingMs)),
    modelWithoutStageMs: modelOnly.length ? mean(modelOnly.map(r => r.syntheticBlockingMs)) : null,
    withoutRobotMs: robotOff.length ? mean(robotOff.map(r => r.syntheticBlockingMs)) : null,
    normalLongestTaskMs: mean(robotNormal.map(r => r.longestTaskMs)),
    canvasOnlyLongestTaskMs: canvasOnly.length ? mean(canvasOnly.map(r => r.longestTaskMs)) : null,
    directStageLongestTaskMs: mean(abRuns.filter(r => r.variant.startsWith('direct')).map(r => r.longestTaskMs)),
    smallEnvironmentLongestTaskMs: mean(abRuns.filter(r => r.variant.startsWith('smallenv')).map(r => r.longestTaskMs)),
    modelWithoutStageLongestTaskMs: modelOnly.length ? mean(modelOnly.map(r => r.longestTaskMs)) : null,
    runs: abRuns,
  };
  mkdirSync('artifacts/performance', { recursive: true });
  writeFileSync('artifacts/performance/desktop-robot-ab.json', JSON.stringify(abSummary, null, 2));
  console.log('DESKTOP_AB_SUMMARY ' + JSON.stringify(abSummary));

  console.log('Browser smoke tests passed: ' + cases.length + ' desktop/mobile route scenarios.');
} finally {
  try { socket?.close(); } catch {}
  try { chrome?.kill('SIGTERM'); } catch {}
  try { preview.kill('SIGTERM'); } catch {}
  try { rmSync(profileDir, { recursive: true, force: true }); } catch {}
}
