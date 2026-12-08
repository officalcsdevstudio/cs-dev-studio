import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createAnalytics, publicPath, safeReferrer } from '../src/lib/analytics.js';
function fixture(id = 'G-TEST123', hostname = 'www.csdevstudio.com') {
  const storage = new Map(), scripts = [], win = { location: { hostname, protocol: 'https:', pathname: '/' }, localStorage: { getItem: k => storage.get(k) || null, setItem: (k,v) => storage.set(k,v) } };
  const doc = { referrer: 'https://example.com/private?email=secret', createElement: () => ({}), head: { appendChild: s => scripts.push(s) } };
  const a = createAnalytics(win, doc, id);
  return { a, win, scripts, events: () => (win.dataLayer || []).map(x=>Array.from(x)) };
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
  assert.equal(publicPath('/portfolio/'),'/portfolio'); assert.equal(publicPath('/unknown'),null);
  assert.equal(safeReferrer('https://www.csdevstudio.com/services?name=private'),'https://www.csdevstudio.com/services');
  assert.equal(safeReferrer('javascript:alert(1)'),'');
});
