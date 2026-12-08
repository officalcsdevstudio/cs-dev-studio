// DOM-like event bridge for the shared R3F desktop scene; no actual DOM in a worker.
let root, canvas, size, reducedMotion=false, hidden=false, renderScene, statusTimer;
const reportError=e=>self.postMessage({type:'error',message:String(e?.stack||e?.message||e)});
self.addEventListener('error',e=>reportError(e.error||e.message));
self.addEventListener('unhandledrejection',e=>reportError(e.reason));
async function init(p){
  canvas=p.canvas;size=p.size;reducedMotion=p.reducedMotion;hidden=p.hidden;
  const nativeAdd=canvas.addEventListener.bind(canvas),nativeRemove=canvas.removeEventListener.bind(canvas);
  const listeners=new Map(), captured=new Set();
  const listen=(type,fn)=>{let set=listeners.get(type);if(!set)listeners.set(type,set=new Set());set.add(fn)};
  const remove=(type,fn)=>listeners.get(type)?.delete(fn);
  const doc={get hidden(){return hidden},pointerLockElement:null,createElement(){return {}},addEventListener:listen,removeEventListener:remove};
  // Feature shims needed by the existing pointer/gesture controls.
  self.HTMLElement=OffscreenCanvas;
  self.document=doc;
  self.window={document:doc,navigator:{maxTouchPoints:0},onpointerdown:null,devicePixelRatio:1,matchMedia:()=>({matches:reducedMotion}),addEventListener:listen,removeEventListener:remove,setTimeout:self.setTimeout.bind(self),clearTimeout:self.clearTimeout.bind(self),setInterval:self.setInterval.bind(self),clearInterval:self.clearInterval.bind(self)};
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
  const [React,Fiber,THREE,Scene]=await Promise.all([import('react'),import('@react-three/fiber'),import('three'),import('./RobotHero.jsx')]);
  Fiber.extend(THREE);
  root=Fiber.createRoot(canvas);
  await root.configure({size,dpr:1,shadows:false,camera:{fov:45},events:Fiber.events,onCreated:state=>state.events.connect(canvas)});
  renderScene=()=>root.render(React.createElement(Scene.RobotScene,{desktop:true,reducedMotion}));
  renderScene();
  statusTimer=setInterval(()=>self.postMessage({type:'status',dataset:{...canvas.dataset,robotWorker:'true'}}),250);
}
self.onmessage=async({data:{type,payload}})=>{
  try{
    if(type==='init'){await init(payload);return;}
    if(type==='visibility'){hidden=payload.hidden;return;}
    if(type==='motion'){reducedMotion=payload;renderScene?.();return;}
    if(type==='resize'){size=payload;if(canvas){canvas.clientWidth=size.width;canvas.clientHeight=size.height;}if(root)await root.configure({size});return;}
    if(type==='input')self.dispatchInput?.(payload);
  }catch(e){reportError(e);}
};
