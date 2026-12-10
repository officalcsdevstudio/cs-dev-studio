import { lazy, Suspense, useEffect, useRef, useState } from 'react';
const LegacyRobot = lazy(() => import('./RobotHero'));
export default function RobotWorkerHero() {
  const host = useRef(null);
  const [fallback, setFallback] = useState(() => typeof Worker !== 'function' || !HTMLCanvasElement.prototype.transferControlToOffscreen);
  useEffect(() => {
    if (fallback || !host.current) return;
    const parent = host.current;
    const desktop = window.matchMedia('(min-width: 768px)').matches;
    const dpr = desktop ? 1 : Math.max(1, Math.min(1.5, window.devicePixelRatio || 1));
    const canvas = document.createElement('canvas');
    canvas.style.cssText = 'display:block;width:100%;height:100%;touch-action:' + (desktop ? 'none' : 'pan-y pinch-zoom');
    canvas.setAttribute('aria-label', 'Interactive 3D robot illustration');
    parent.appendChild(canvas);
    let worker, timeout, observer, resizeObserver, stopped = false, rendered = false;
    const initialRect = canvas.getBoundingClientRect();
    let visible = !('IntersectionObserver' in window) || (initialRect.bottom > 0 && initialRect.top < window.innerHeight && initialRect.right > 0 && initialRect.left < window.innerWidth);
    const fail = () => { if (!stopped) setFallback(true); };
    const post = (type, payload) => { if (!stopped) worker?.postMessage({ type, payload }); };
    const rect = () => { const r = canvas.getBoundingClientRect(); return { width: Math.max(1,r.width), height: Math.max(1,r.height), top:r.top, left:r.left }; };
    // Allow bounded startup phases without mistaking a slow asset transfer for a dead Worker.
    // Only a new initialization milestone renews the deadline; status heartbeats do not.
    const startupDeadlines = { bootstrap: 15000, imports: 30000, assets: 45000 };
    let startupPhase = 'bootstrap';
    const clearWatchdog = () => { clearTimeout(timeout); timeout = undefined; };
    const updateWatchdog = () => {
      if (rendered || document.hidden || !visible) clearWatchdog();
      else if (timeout === undefined) timeout = setTimeout(fail, startupDeadlines[startupPhase]);
    };
    const advanceStartup = phase => {
      const next = startupPhase === 'bootstrap' ? 'imports' : startupPhase === 'imports' ? 'assets' : null;
      if (rendered || phase !== next) return;
      startupPhase = phase;
      clearWatchdog();
      updateWatchdog();
    };
    const visibility = () => {
      post('visibility', { hidden: document.hidden || !visible });
      updateWatchdog();
    };
    const resize = () => post('resize', rect());
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const motionChange = () => post('motion', motion.matches);
    const eventNames = ['pointerdown','pointerup','pointermove','pointercancel','pointerleave','pointerenter','lostpointercapture','click','dblclick','contextmenu','wheel'];
    const forward = e => {
      if (e.type === 'pointerdown') { try { canvas.setPointerCapture(e.pointerId); } catch {} }
      if (e.type === 'pointerup' || e.type === 'pointercancel') { try { if(canvas.hasPointerCapture(e.pointerId)) canvas.releasePointerCapture(e.pointerId); } catch {} }
      if (e.type === 'contextmenu') e.preventDefault();
      const r = canvas.getBoundingClientRect();
      const payload = { type:e.type, offsetX:e.clientX-r.left, offsetY:e.clientY-r.top, timeStamp:e.timeStamp };
      for (const k of ['clientX','clientY','pageX','pageY','screenX','screenY','pointerId','pointerType','button','buttons','altKey','ctrlKey','metaKey','shiftKey','movementX','movementY','deltaX','deltaY','deltaMode','isPrimary','detail']) payload[k] = e[k];
      post('input',payload);
    };
    try {
      worker = new Worker(new URL('./robot-render.worker.js', import.meta.url), { type:'module' });
      worker.onmessage = ({data}) => {
        if (data.type === 'startup') advanceStartup(data.phase);
        if (data.type === 'error') { console.warn('3D worker fallback',data.message); fail(); }
        if (data.type === 'status') {
          Object.assign(canvas.dataset, data.dataset);
          if (data.dataset.robotRendered === 'true') { rendered = true; updateWatchdog(); }
        }
      };
      worker.onerror = fail;
      const drawingSurface = canvas.transferControlToOffscreen();
      worker.postMessage({type:'init',payload:{canvas:drawingSurface,size:rect(),reducedMotion:motion.matches,hidden:document.hidden || !visible,desktop,dpr}},[drawingSurface]);
      updateWatchdog();
      for(const name of eventNames) canvas.addEventListener(name,forward,{passive:name !== 'contextmenu'});
      resizeObserver = new ResizeObserver(resize); resizeObserver.observe(parent);
      if ('IntersectionObserver' in window) { observer = new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;visibility();}); observer.observe(canvas); }
      document.addEventListener('visibilitychange',visibility);
      motion.addEventListener('change',motionChange);
    } catch { fail(); }
    return () => {
      stopped=true;clearTimeout(timeout);observer?.disconnect();resizeObserver?.disconnect();
      document.removeEventListener('visibilitychange',visibility);motion.removeEventListener('change',motionChange);
      for(const name of eventNames) canvas.removeEventListener(name,forward);
      worker?.terminate();canvas.remove();
    };
  },[fallback]);
  return fallback ? <Suspense fallback={null}><LegacyRobot /></Suspense> : <div ref={host} className="w-full h-full" />;
}
