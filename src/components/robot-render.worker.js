// DOM-like event bridge for the shared R3F scene; no actual DOM in a worker.
let root, canvas, size, reducedMotion=false, hidden=false, renderScene, statusTimer, desktop=true, dpr=1, store;
// Worker-only rendering budget: keep all R3F animation/control ticks, but pace
// the complete rasterization batch (including contact-shadow passes).
let boostRendering=()=>{};
function installMobileRenderBudget(Fiber,state){
  const gl=state.gl, render=gl.render.bind(gl), period=1000/30;
  let inFrame=false, allow=true, next=0, boostUntil=0;
  boostRendering=(ms=1200)=>{boostUntil=Math.max(boostUntil,performance.now()+ms);next=0;};
  Fiber.addEffect(timestamp=>{
    inFrame=true;
    const full=canvas.dataset.robotRendered!=='true'||performance.now()<boostUntil;
    canvas.dataset.robotRenderFpsCap=full?'native':'30';
    if(full){allow=true;next=0;return;}
    allow=!next||timestamp>=next-3;
    if(allow)next=next&&timestamp-next<period?next+period:timestamp+period;
  });
  Fiber.addAfterEffect(()=>{inFrame=false;});
  gl.render=(...args)=>{
    if(!inFrame||allow)return render(...args);
  };
}
const reportError=e=>self.postMessage({type:'error',message:String(e?.stack||e?.message||e)});
self.addEventListener('error',e=>reportError(e.error||e.message));
self.addEventListener('unhandledrejection',e=>reportError(e.reason));
async function init(p){
  canvas=p.canvas;size=p.size;reducedMotion=p.reducedMotion;hidden=p.hidden;desktop=p.desktop!==false;dpr=p.dpr||1;
  const nativeAdd=canvas.addEventListener.bind(canvas),nativeRemove=canvas.removeEventListener.bind(canvas);
  const listeners=new Map(), captured=new Set();
  const listen=(type,fn)=>{let set=listeners.get(type);if(!set)listeners.set(type,set=new Set());set.add(fn)};
  const remove=(type,fn)=>listeners.get(type)?.delete(fn);
  const doc={get hidden(){return hidden},pointerLockElement:null,createElement(){return {}},addEventListener:listen,removeEventListener:remove};
  // Feature shims needed by the existing pointer/gesture controls.
  self.HTMLElement=OffscreenCanvas;
  self.document=doc;
  self.window={document:doc,navigator:{maxTouchPoints:desktop?0:5},onpointerdown:null,devicePixelRatio:dpr,matchMedia:()=>({matches:reducedMotion}),addEventListener:listen,removeEventListener:remove,setTimeout:self.setTimeout.bind(self),clearTimeout:self.clearTimeout.bind(self),setInterval:self.setInterval.bind(self),clearInterval:self.clearInterval.bind(self)};
  Object.assign(canvas,{dataset:{},style:{touchAction:'none'},ownerDocument:doc,clientWidth:size.width,clientHeight:size.height,clientLeft:0,clientTop:0,
    getBoundingClientRect(){return {...size,x:size.left,y:size.top,right:size.left+size.width,bottom:size.top+size.height}},
    getRootNode(){return doc},setAttribute(){},setPointerCapture(id){captured.add(id)},releasePointerCapture(id){captured.delete(id)},hasPointerCapture(id){return captured.has(id)},
    addEventListener(type,fn,opts){if(type.startsWith('webgl'))nativeAdd(type,fn,opts);else listen(type,fn)},
    removeEventListener(type,fn,opts){if(type.startsWith('webgl'))nativeRemove(type,fn,opts);else remove(type,fn)}
  });
  doc.documentElement=canvas;
  self.dispatchInput=p=>{
    const e={...p,target:canvas,currentTarget:canvas,preventDefault(){},stopPropagation(){},stopImmediatePropagation(){},composedPath(){return[canvas,doc]}};
    for(const fn of [...(listeners.get(p.type)||[])]) fn.call(canvas,e);
  };
  self.postMessage({type:'startup',phase:'imports'});
  const [React,Fiber,THREE,Scene]=await Promise.all([import('react'),import('@react-three/fiber'),import('three'),import('./RobotHero.jsx')]);
  Fiber.extend(THREE);
  root=Fiber.createRoot(canvas);
  await root.configure({size,dpr,shadows:!desktop,frameloop:!desktop&&hidden?"never":"always",camera:{fov:45},events:Fiber.events,onCreated:state=>state.events.connect(canvas)});
  renderScene=()=>{store=root.render(React.createElement(Scene.RobotScene,{desktop,reducedMotion}));};
  self.postMessage({type:'startup',phase:'assets'});
  renderScene();
  if(!desktop)installMobileRenderBudget(Fiber,store.getState());
  const syncVisibility=()=>{if(!desktop&&store){const state=store.getState(), next=hidden?'never':'always';if(state.frameloop!==next){state.setFrameloop(next);if(!hidden)state.invalidate();}}};
  syncVisibility();
  statusTimer=setInterval(()=>{
    syncVisibility();
    const state=store?.getState();
    if(!desktop&&canvas.dataset.robotModelReady==='true'&&state?.gl.info.render.frame>0&&state.gl.info.render.calls>0)canvas.dataset.robotRendered='true';
    self.postMessage({type:'status',dataset:{...canvas.dataset,robotWorker:'true',robotWorkerMode:desktop?'desktop':'mobile',robotRenderPaused:String(desktop?hidden:state?.frameloop==='never')}});
  },250);
}
self.onmessage=async({data:{type,payload}})=>{
  try{
    if(type==='init'){await init(payload);return;}
    if(type==='visibility'){const wasHidden=hidden;hidden=payload.hidden;if(wasHidden&&!hidden)boostRendering(300);if(!desktop&&store){const state=store.getState(),next=hidden?'never':'always';if(state.frameloop!==next){state.setFrameloop(next);if(!hidden)state.invalidate();}}return;}
    if(type==='motion'){boostRendering(300);reducedMotion=payload;renderScene?.();return;}
    if(type==='resize'){boostRendering(300);size=payload;if(canvas){canvas.clientWidth=size.width;canvas.clientHeight=size.height;}if(store)store.getState().setSize(size.width,size.height,size.top,size.left);return;}
    if(type==='input'){
      if(!desktop&&['pointerdown','pointermove','pointerup','pointercancel','wheel','click'].includes(payload.type))boostRendering();
      self.dispatchInput?.(payload);
    }
  }catch(e){reportError(e);}
};
