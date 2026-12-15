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
    if (!existsSync(option)) execFileSync(process.platform === 'win32' ? 'where.exe' : 'which', [option], { stdio: 'ignore' });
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
    ...(process.env.CHROME_TEST_GPU === 'hardware' ? ['--enable-gpu', '--use-angle=d3d11'] : []),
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
  const attachedWorkers = new Map();
  socket.onmessage = (event) => {
    const message = JSON.parse(event.data);
    if (message.method === 'Target.attachedToTarget' && message.params.targetInfo.type === 'worker') {
      attachedWorkers.set(message.params.sessionId, message.params.targetInfo);
    } else if (message.method === 'Target.detachedFromTarget') {
      attachedWorkers.delete(message.params.sessionId);
    }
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
  // Record long tasks from navigation onward, before any synthetic interaction.
  await send('Page.addScriptToEvaluateOnNewDocument', { source: `window.__startupTasks = [];
    try { new PerformanceObserver(list => {
      for (const entry of list.getEntries()) window.__startupTasks.push({start: entry.startTime, duration: entry.duration});
    }).observe({type: 'longtask', buffered: true}); } catch {}` });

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
    { name: 'desktop-flutter', path: '/services/flutter-app-development', width: 1365, height: 850, title: 'Flutter App Development Services in India | CS Dev Studio', heading: /Flutter App Development/ },
    { name: 'desktop-android', path: '/services/android-app-development', width: 1365, height: 850, title: 'Custom Android App Development Services in India | CS Dev Studio', heading: /Android App Development/ },
    { name: 'desktop-web', path: '/services/web-development', width: 1365, height: 850, title: 'Business Website Development Services in India | CS Dev Studio', heading: /Website Development/ },
    { name: 'desktop-privacy', path: '/privacy', width: 1365, height: 850, title: 'Privacy Policy | CS Dev Studio', heading: /Privacy Policy/ },
    { name: 'desktop-portfolio', path: '/portfolio', width: 1365, height: 850, title: 'App & Website Development Projects | CS Dev Studio', heading: /Project Work/ },
    { name: 'mobile-home', path: '/', width: 390, height: 844, title: 'Custom Android Apps, Flutter & Web Development | CS Dev Studio', heading: /Custom Android Apps/ },
    { name: 'mobile-services', path: '/services', width: 390, height: 844, title: 'Android, Flutter & Web Development Services | CS Dev Studio', heading: /Development Services/ },
    { name: 'mobile-flutter', path: '/services/flutter-app-development', width: 390, height: 844, title: 'Flutter App Development Services in India | CS Dev Studio', heading: /Flutter App Development/ },
    { name: 'mobile-android', path: '/services/android-app-development', width: 390, height: 844, title: 'Custom Android App Development Services in India | CS Dev Studio', heading: /Android App Development/ },
    { name: 'mobile-web', path: '/services/web-development', width: 390, height: 844, title: 'Business Website Development Services in India | CS Dev Studio', heading: /Website Development/ },
    { name: 'mobile-privacy', path: '/privacy', width: 390, height: 844, title: 'Privacy Policy | CS Dev Studio', heading: /Privacy Policy/ },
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

    // Static content can arrive before React event handlers. Wait for real
    // interactive readiness rather than treating the H1 as hydration proof.
    await until(async () => {
      const ready = await send('Runtime.evaluate', {
        expression: "document.querySelector('nav[aria-label=\\\"Primary navigation\\\"]')?.dataset.interactive === 'true'",
        returnByValue: true,
      });
      return ready.result.value;
    }, item.name + ' navigation hydration');

    // Read the complete DOM after hydration instead of retaining an early
    // streaming-HTML snapshot that may contain H1 but not the contact form.
    const state = await until(async () => {
      const value = await readState();
      return value && value.url === item.path && item.heading.test(value.h1) ? value : false;
    }, item.name + ' hydrated content render');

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
    const privacy = await send('Runtime.evaluate', {
      expression: '!!Array.from(document.querySelectorAll("footer a")).find(a=>a.getAttribute("href")==="/privacy")', returnByValue: true,
    });
    assert.ok(privacy.result.value, item.name + ': missing footer privacy link');
    if (item.path === '/privacy') {
      assert.equal(state.canvasCount, 0, 'Privacy page must not mount WebGL');
      const details = await send('Runtime.evaluate', {expression: '({policy:document.querySelector("main")?.textContent.includes("EmailJS"),email:!!document.querySelector("main a[href=\\"mailto:offical.csdevstudio@gmail.com\\"]"),canonical:document.querySelector("link[rel=canonical]")?.href})', returnByValue:true});
      assert.ok(details.result.value.policy && details.result.value.email);
      assert.equal(details.result.value.canonical, 'https://www.csdevstudio.com/privacy');
    }
    const navigationState = await readState();
    assert.ok(navigationState.links.includes('/services'), item.name + ': services navigation link missing');
    assert.ok(navigationState.links.includes('/portfolio'), item.name + ': portfolio navigation link missing');
    assert.ok(navigationState.links.includes('/#contact'), item.name + ': contact navigation link missing');

    if (item.path.startsWith('/services/')) {
      assert.equal(state.canvasCount, 0, item.name + ': service pages must not mount WebGL');
      const seo = await send('Runtime.evaluate', {
        expression: '({canonical: document.querySelector("link[rel=canonical]")?.href, h1Count: document.querySelectorAll("h1").length, contact: Array.from(document.querySelectorAll("main a")).some(a=>a.getAttribute("href")==="/#contact")})',
        returnByValue: true,
      });
      assert.equal(seo.result.value.canonical, 'https://www.csdevstudio.com' + item.path);
      assert.equal(seo.result.value.h1Count, 1);
      assert.ok(seo.result.value.contact, item.name + ': missing contact CTA');
    }
    if (item.path === '/services') {
      const internal = await send('Runtime.evaluate', {
        expression: 'Array.from(document.querySelectorAll("main a")).map(a=>a.getAttribute("href"))',
        returnByValue: true,
      });
      for (const slug of ['flutter-app-development','android-app-development','web-development']) {
        assert.ok(internal.result.value.includes('/services/' + slug), item.name + ': missing service link ' + slug);
      }
    }

    if (item.name === 'desktop-home') {
      // Capture the passive startup window, not just an interaction-driven smoke test.
      await sleep(10000);
      const startup = await send('Runtime.evaluate', {
        expression: '(() => ({tasks: window.__startupTasks || [], elapsed: performance.now()}))()',
        returnByValue: true,
      });
      const tasks = startup.result.value.tasks;
      console.log('Desktop startup long tasks (synthetic, not Lighthouse TBT): ' + JSON.stringify({
        count: tasks.length,
        blockingMs: Math.round(tasks.reduce((sum, task) => sum + Math.max(0, task.duration - 50), 0)),
        maxTaskMs: Math.round(Math.max(0, ...tasks.map(task => task.duration))),
        elapsedMs: Math.round(startup.result.value.elapsed),
      }));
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
      if (item.name === 'desktop-home') {
        await until(async () => {
          const ready = await send('Runtime.evaluate', {
            expression: '!!document.querySelector("canvas[data-robot-model-ready=true][data-robot-animation-running=true][data-robot-rendered=true]")',
            returnByValue: true,
          });
          return ready.result.value;
        }, 'desktop robot model, rendered frame and advancing animation clock', 30000);
        console.log('PASS desktop-home: loaded GLB and advancing animation clock');
        const workerState = await send('Runtime.evaluate', {
          expression: '({supported: typeof Worker === "function" && !!HTMLCanvasElement.prototype.transferControlToOffscreen, active: document.querySelector("canvas")?.dataset.robotWorker === "true"})',
          returnByValue: true,
        });
        if (workerState.result.value.supported) {
          assert.equal(workerState.result.value.active, true, 'desktop must actually render in the worker, not silently fall back');
        }
      }
      if (item.name === 'mobile-home') {
        const evaluate = async (expression) => (await send('Runtime.evaluate', { expression, returnByValue: true })).result.value;
        await until(() => evaluate('!!document.querySelector("canvas[data-robot-model-ready=true][data-robot-animation-running=true][data-robot-render-paused=false]")'), 'mobile robot animation running', 30000);
        const workerSupport = await evaluate('typeof Worker === "function" && !!HTMLCanvasElement.prototype.transferControlToOffscreen');
        if (workerSupport) {
          assert.equal(await evaluate('document.querySelector("canvas")?.dataset.robotWorkerMode'), 'mobile',
            'mobile must actually render in the Worker on supported Chrome');
          await until(() => evaluate('document.querySelector("canvas")?.dataset.robotRenderFpsCap === "30"'), 'mobile idle render budget', 10000);
          assert.equal(await evaluate('getComputedStyle(document.querySelector("canvas")).touchAction'), 'pan-y pinch-zoom', 'mobile scrolling and zoom gesture policy');
          await evaluate('(()=>{const c=document.querySelector("canvas");c.dispatchEvent(new PointerEvent("pointermove",{pointerId:1,pointerType:"touch",isPrimary:true,bubbles:true,clientX:100,clientY:200}));return true})()');
          await until(() => evaluate('document.querySelector("canvas")?.dataset.robotRenderFpsCap === "native"'), 'mobile interaction full-rate rendering', 5000);
          await until(() => evaluate('document.querySelector("canvas")?.dataset.robotRenderFpsCap === "30"'), 'mobile return to idle render budget', 10000);
          console.log('PASS mobile-home: adaptive render budget, input boost and return to idle');
        }
        await evaluate('window.__robotCanvas = document.querySelector("[data-robot-viewport] canvas"); true');
        await evaluate('window.scrollTo(0, document.body.scrollHeight); true');
        await until(() => evaluate('window.__robotCanvas?.dataset.robotRenderPaused === "true" && window.__robotCanvas.getBoundingClientRect().bottom < 0'), 'mobile robot offscreen pause', 10000);
        await evaluate('document.querySelector("[data-robot-viewport]").scrollIntoView({block:"center"}); true');
        await until(() => evaluate('window.__robotCanvas === document.querySelector("[data-robot-viewport] canvas") && window.__robotCanvas.dataset.robotRenderPaused === "false"'), 'mobile robot resumes same canvas', 10000);
        // Test visibility event handling without relying on headless tab focus behavior.
        try {
          await evaluate('Object.defineProperty(document, "hidden", {configurable:true, get:()=>true}); document.dispatchEvent(new Event("visibilitychange")); true');
          await until(() => evaluate('window.__robotCanvas?.dataset.robotRenderPaused === "true"'), 'mobile robot hidden-tab pause', 10000);
        } finally {
          await evaluate('delete document.hidden; document.dispatchEvent(new Event("visibilitychange")); true');
        }
        await until(() => evaluate('window.__robotCanvas?.dataset.robotRenderPaused === "false"'), 'mobile robot visible-tab resume', 10000);
        await evaluate('delete window.__robotCanvas; true');
        console.log('PASS mobile-home: Robot pauses offscreen and on hidden-tab event, resumes same canvas');
      }
      await send('Runtime.evaluate', { expression: 'window.scrollTo(0, 0)' });
    } else if (item.path !== '/privacy') {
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

  // Hydration enables the editable controls, not Send: the latter stays
  // disabled until every required field passes React validation.
  const contactEval = async (expression) => {
    const response = await send('Runtime.evaluate', { expression, returnByValue: true });
    if (response.exceptionDetails) throw new Error(response.exceptionDetails.text);
    return response.result.value;
  };
  const requiredIds = ['contact-name', 'contact-email', 'contact-country-code', 'contact-phone', 'contact-service', 'contact-message'];
  await until(() => contactEval(
    JSON.stringify(requiredIds) + '.every(id => document.getElementById(id)?.matches(":enabled"))'
  ), 'contact form hydration');

  const initial = await contactEval('(() => { const form = document.querySelector("#contact form"); return { requiredIds: [...form.querySelectorAll("[required]")].map(el => el.id), invalid: !form.checkValidity(), sendDisabled: form.querySelector("button[type=submit]").disabled }; })()');
  assert.deepEqual(initial.requiredIds, requiredIds, 'all five logical fields (six controls) must be required');
  assert.equal(initial.invalid, true, 'empty form must be invalid');
  assert.equal(initial.sendDisabled, true, 'empty hydrated form must keep Send disabled');

  // Native setters and bubbling events update controlled React inputs. Never
  // click Send or contact EmailJS; this regression test is entirely offline.
  const setContactField = (id, value) => contactEval('(() => { const el = document.getElementById(' + JSON.stringify(id) + '); const value = ' + JSON.stringify(value) + '; const proto = Object.getPrototypeOf(el); Object.getOwnPropertyDescriptor(proto, "value").set.call(el, value); el.dispatchEvent(new Event(el.tagName === "SELECT" ? "change" : "input", { bubbles: true })); return true; })()');
  const sendDisabled = () => contactEval('document.querySelector("#contact form button[type=submit]").disabled');
  const invalidField = id => contactEval('document.getElementById(' + JSON.stringify(id) + ').getAttribute("aria-invalid") === "true"');
  const validValues = {
    'contact-name': 'QA Tester',
    'contact-email': 'qa@example.com',
    'contact-country-code': '+91',
    'contact-phone': '9876543210',
    'contact-service': 'Web Development',
    'contact-message': 'Offline browser validation test'
  };
  for (const [id, value] of Object.entries(validValues)) {
    await setContactField(id, value);
  }
  await until(async () => !(await sendDisabled()), 'valid contact form enables Send');
  assert.equal(await contactEval('document.querySelector("#contact form").checkValidity()'), true, 'valid form passes native validation');

  for (const [id, invalid] of [
    ['contact-name', 'QA123'],
    ['contact-email', 'not-an-email'],
    ['contact-email', 'qa@gmail.con'],
    ['contact-country-code', '91'],
    ['contact-phone', '123'],
    ['contact-service', ''],
    ['contact-message', '']
  ]) {
    await setContactField(id, invalid);
    await until(async () => (await sendDisabled()) && (invalid === '' || await invalidField(id)), id + ' invalid blocks Send');
    await setContactField(id, validValues[id]);
    await until(async () => !(await sendDisabled()), id + ' valid value restores Send');
  }
  for (const id of requiredIds) {
    await setContactField(id, '');
    await until(sendDisabled, id + ' blank blocks Send');
    await setContactField(id, validValues[id]);
    await until(async () => !(await sendDisabled()), id + ' restored');
  }
  console.log('PASS portfolio-to-contact navigation, hydration and required contact form browser validation');

  // Keep this shorter lifecycle regression in CI; extended lab tests run 20 cycles.
  const evaluate = async (expression) => {
    const response = await send('Runtime.evaluate', { expression, returnByValue: true });
    if (response.exceptionDetails) throw new Error(response.exceptionDetails.text);
    return response.result.value;
  };
  if (await evaluate('typeof Worker === "function" && !!HTMLCanvasElement.prototype.transferControlToOffscreen')) {
    await send('Page.navigate', { url: origin + '/services/' });
    await until(() => evaluate('location.pathname === "/services/" && !!document.querySelector("nav[data-interactive=true]")'), 'memory test initial Services');
    await send('HeapProfiler.enable');
    await send('Target.setAutoAttach', { autoAttach: true, waitForDebuggerOnStart: false, flatten: true, filter: [{ type: 'worker' }, { exclude: true }] });
    const workerCount = () => attachedWorkers.size;
    let first;
    for (let i = 1; i <= 4; i++) {
      await evaluate('document.querySelector(\'nav a[href="/"]\').click(); true');
      await until(() => evaluate('location.pathname === "/" && !!document.querySelector("[data-robot-viewport]")'), 'memory test Home');
      await evaluate('document.querySelector("[data-robot-viewport]").scrollIntoView({block:"center"}); window.dispatchEvent(new Event("scroll")); window.dispatchEvent(new Event("pointerdown")); true');
      await until(() => evaluate('!!document.querySelector("canvas[data-robot-worker-mode=mobile][data-robot-model-ready=true][data-robot-animation-running=true]")'), 'memory test Worker animation', 30000);
      await until(async () => workerCount() === 1, 'active Robot Worker');
      await evaluate('document.querySelector(\'nav a[href="/services"]\').click(); true');
      await until(() => evaluate('location.pathname === "/services" && !document.querySelector("canvas")'), 'memory test route cleanup');
      await until(async () => workerCount() === 0, 'Robot Worker terminated');
      await sleep(1500);
      await send('Runtime.discardConsoleEntries');
      await send('HeapProfiler.collectGarbage');
      await sleep(150);
      await send('HeapProfiler.collectGarbage');
      const counters = await send('Memory.getDOMCounters');
      if (!first) first = counters;
      assert.ok(counters.nodes <= first.nodes + 30, 'Robot lifecycle retained too many DOM nodes: ' + JSON.stringify({ first, counters }));
      assert.ok(counters.jsEventListeners <= first.jsEventListeners + 5, 'Robot lifecycle retained too many listeners: ' + JSON.stringify({ first, counters }));
      console.log('PASS mobile Worker navigation cycle ' + i + ': ' + JSON.stringify(counters));
    }
    await send('HeapProfiler.disable');
    await send('Target.setAutoAttach', { autoAttach: false, waitForDebuggerOnStart: false, flatten: true });
  }

  console.log('Browser smoke tests passed: ' + cases.length + ' desktop/mobile route scenarios.');
} finally {
  try { socket?.close(); } catch {}
  try { chrome?.kill('SIGTERM'); } catch {}
  try { preview.kill('SIGTERM'); } catch {}
  try { rmSync(profileDir, { recursive: true, force: true }); } catch {}
}
