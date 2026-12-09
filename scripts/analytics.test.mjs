import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createAnalytics, publicPath, safeReferrer, clearAnalyticsCookies, safeMeasurementContext } from '../src/lib/analytics.js';
function fixture(id = 'G-TEST123', hostname = 'www.csdevstudio.com', referrer = 'https://example.com/') {
  const storage = new Map(), scripts = [], cookieWrites = [], win = { location: { hostname, protocol: 'https:', pathname: '/' }, localStorage: { getItem: k => storage.get(k) || null, setItem: (k,v) => storage.set(k,v) } };
  const doc = { set cookie(value) { cookieWrites.push(value); }, referrer, createElement: () => ({}), head: { appendChild: s => scripts.push(s) } };
  const a = createAnalytics(win, doc, id, true);
  return { a, win, scripts, cookieWrites, events: () => (win.dataLayer || []).map(x=>Array.from(x)) };
}
test('missing ID and preview hosts never load tracking', () => {
  for (const f of [fixture(''), fixture('G-TEST123','preview.vercel.app')]) {
    f.a.accept('/'); f.a.lead(); assert.equal(f.scripts.length,0); assert.equal(f.events().length,0);
  }
});
test('no script or event before consent; decline prevents loading', () => {
  const f=fixture(); f.a.trackPage('/'); f.a.lead(); f.a.decline();
  assert.equal(f.scripts.length,0); assert.equal(f.events().length,0); assert.equal(f.a.choice(),'declined');
});
test('consent loads once, manual route pageviews deduplicate, no private URL parameters', () => {
  const f=fixture(); f.a.accept('/'); f.a.accept('/'); f.a.trackPage('/services/'); f.a.trackPage('/services'); f.a.trackPage('/unknown?email=secret'); f.a.lead();
  assert.equal(f.scripts.length,1);
  const events=f.events(); const pages=events.filter(e=>e[0]==='event'&&e[1]==='page_view');
  assert.equal(pages.length,2); assert.equal(pages[1][2].page_location,'https://www.csdevstudio.com/services');
  assert.equal(pages[0][2].page_referrer,'https://example.com');
  assert.equal(events.filter(e=>e[1]==='generate_lead').length,1);
  assert.ok(!JSON.stringify(events).includes('secret'));
  assert.equal(events.find(e=>e[0]==='config')[2].send_page_view,false);
});
test('revocation disables measurement and suppresses future custom events', () => {
  const f=fixture(); f.a.accept('/'); f.a.decline(); const count=f.events().length; f.a.trackPage('/services'); f.a.lead();
  assert.equal(f.win['ga-disable-G-TEST123'],true); assert.equal(f.events().length,count);
});
test('allowlisted route and referrer normalization', () => {
  assert.equal(publicPath('/portfolio/'),'/portfolio'); assert.equal(publicPath('/unknown'),null); assert.equal(publicPath('/privacy'),null); assert.equal(publicPath('/terms'),null);
  assert.equal(safeReferrer('https://www.csdevstudio.com/services?name=private'),'https://www.csdevstudio.com/services');
  assert.equal(safeReferrer('javascript:alert(1)'),'');
});
test('decline expires only the analytics cookie names for this stream', () => {
  const f=fixture(); f.a.accept('/'); f.a.decline();
  assert.equal(f.cookieWrites.length,6);
  assert.ok(f.cookieWrites.every(x => /^(?:_ga|_ga_TEST123)=; Max-Age=0;/.test(x)));
  assert.ok(f.cookieWrites.some(x => x.includes('Domain=csdevstudio.com')));
  assert.ok(f.cookieWrites.some(x => !x.includes('Domain=')));
  assert.ok(f.cookieWrites.every(x => x.includes('Path=/')));
});
test('route navigation does not repeat consent updates', () => {
  const f=fixture(); f.a.accept('/'); f.a.accept('/services'); f.a.accept('/portfolio');
  assert.equal(f.events().filter(e=>e[0]==='consent'&&e[1]==='update').length,1);
  f.a.decline(); f.a.accept('/portfolio');
  assert.equal(f.events().filter(e=>e[0]==='consent'&&e[1]==='update').length,3);
});
test('unsafe initial URL cannot load the real tag even after consent', () => {
  const f=fixture();
  f.win.location.search='?email=private-test';
  f.a.accept('/'); f.a.trackPage('/'); f.a.lead();
  assert.equal(f.a.choice(),'accepted');
  assert.equal(f.scripts.length,0); assert.equal(f.events().length,0);
  f.win.location.search='';
  f.a.accept('/'); assert.equal(f.scripts.length,1);
  f.win.location.hash='#private-test';
  f.a.accept('/'); const count=f.events().length;
  f.a.lead(); assert.equal(f.events().length,count);
  assert.equal(f.win['ga-disable-G-TEST123'],true);
  f.win.location.hash='#contact'; f.a.accept('/');
  assert.equal(f.win['ga-disable-G-TEST123'],false);
});
test('referrer and route guard prevents initialization on potentially private context', () => {
  for (const ref of ['https://example.com/private?email=secret','https://example.com/private','https://www.csdevstudio.com/services?email=secret']) {
    const f=fixture('G-TEST123','www.csdevstudio.com',ref);
    f.a.accept('/'); assert.equal(f.scripts.length,0);
  }
  const f=fixture(); f.win.location.pathname='/unknown'; f.a.accept('/unknown');
  assert.equal(f.scripts.length,0);
  assert.equal(safeMeasurementContext({pathname:'/',hash:'#contact'},'https://example.com/'),true);
});
test('release gate is fail-closed even with valid production host, ID and stored consent', () => {
  const {win} = fixture();
  const scripts = [];
  win.localStorage.setItem('csdev.analytics-consent.v1','accepted');
  const doc = {referrer:'', createElement:()=>({}), head:{appendChild:s=>scripts.push(s)}};
  for (const flag of [undefined, false, 'true', 'false']) {
    const a = createAnalytics(win,doc,'G-TEST123',flag);
    assert.equal(a.available,false);
    a.accept('/'); a.trackPage('/'); a.lead();
    assert.equal(scripts.length,0);
    assert.equal(win.dataLayer,undefined);
  }
});

test('contact clicks use fixed names, safe page location and remain separate from leads', () => {
  const f = fixture();
  f.a.accept('/');
  f.win.location.hash = '#contact';
  f.a.contactClick('whatsapp');
  f.a.contactClick('email');
  f.a.contactClick('private@example.com');
  const clicks = f.events().filter(e => e[1] === 'whatsapp_click' || e[1] === 'email_click');
  assert.deepEqual(clicks, [
    ['event', 'whatsapp_click', {send_to:'G-TEST123', page_location:'https://www.csdevstudio.com/'}],
    ['event', 'email_click', {send_to:'G-TEST123', page_location:'https://www.csdevstudio.com/'}]
  ]);
  assert.equal(f.events().filter(e => e[1] === 'generate_lead').length, 0);
  assert.ok(!JSON.stringify(f.events()).includes('private@example.com'));
});
test('contact clicks fail closed before consent, after decline and on unsafe URLs or preview hosts', () => {
  const f = fixture();
  const click = a => { a.contactClick('email'); a.contactClick('whatsapp'); };
  click(f.a);
  assert.equal(f.events().length, 0);
  f.a.accept('/');
  const before = f.events().length;
  f.win.location.search = '?email=private';
  click(f.a);
  f.win.location.search = '';
  f.win.location.hash = '#private';
  click(f.a);
  assert.equal(f.events().length, before);
  f.win.location.hash = '';
  f.a.decline();
  const after = f.events().length;
  click(f.a);
  assert.equal(f.events().length, after);
  const preview = fixture('G-TEST123', 'preview.vercel.app');
  preview.a.accept('/');
  click(preview.a);
  assert.equal(preview.events().length, 0);
});
