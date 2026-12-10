import { Suspense, useEffect, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { OrbitControls, useGLTF, Stage, PresentationControls, useAnimations } from '@react-three/drei';

function RobotModel(props) {
  const { scene, animations } = useGLTF('/robot-model-99b2e9fe.glb');
  const { actions, names } = useAnimations(animations, scene);
  const canvas = useThree(state => state.gl.domElement);
  useEffect(() => {
    canvas.dataset.robotModelReady = 'true';
    return () => { delete canvas.dataset.robotModelReady; };
  }, [canvas]);

  useEffect(() => {
    if (!names.length || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const action = actions[names[0]];
    action?.reset().fadeIn(0.5).play();
    // Confirm that the animation clock actually advances, not just that a canvas mounted.
    let previous = action?.time;
    const timer = window.setInterval(() => {
      if (action && action.isRunning() && action.time !== previous) {
        canvas.dataset.robotAnimationRunning = 'true';
        window.clearInterval(timer);
      }
      previous = action?.time;
    }, 250);
    return () => {
      window.clearInterval(timer);
      delete canvas.dataset.robotAnimationRunning;
      action?.fadeOut(0.25);
    };
  }, [actions, names, canvas]);

  return <primitive object={scene} {...props} />;
}

// Bound desktop rasterization work without changing the model or its animation clock.
function DesktopRenderBudget() {
  const canvas = useThree(state => state.gl.domElement);
  const visible = useRef(true);
  const nextFrame = useRef(0);
  const quality = useRef({ level: 0, slow: 0, fast: 0, average: 0, lastEnd: 0, renderedLastTick: false });
  const setDpr = useThree(state => state.setDpr);
  const warmup = useRef('waiting');
  const active = useRef(true);
  useEffect(() => {
    active.current = true;
    return () => { active.current = false; };
  }, []);
  // Keep normal desktop quality on capable machines, and adapt only when
  // actual rendering repeatedly consumes too much of the frame budget.
  const levels = [{ dpr: 1, fps: 30 }, { dpr: 0.8, fps: 24 }, { dpr: 0.6, fps: 15 }];
  useEffect(() => {
    if (!('IntersectionObserver' in window)) return;
    const observer = new IntersectionObserver(([entry]) => {
      visible.current = entry.isIntersecting;
      if (entry.isIntersecting) nextFrame.current = 0;
    });
    observer.observe(canvas);
    return () => observer.disconnect();
  }, [canvas]);

  // Positive priority takes over the default renderer. Animation and controls
  // still update normally; only expensive drawing is paced to about 30 FPS.
  useFrame(({ gl, scene, camera }) => {
    const q = quality.current;
    if (!visible.current || document.hidden) {
      q.renderedLastTick = false;
      q.lastEnd = 0;
      return;
    }
    if (warmup.current !== 'ready') {
      if (canvas.dataset.robotModelReady !== 'true' || warmup.current === 'running') return;
      warmup.current = 'running';
      const begin = performance.now();
      canvas.dataset.robotWarmup = 'compiling';
      // Compile shaders asynchronously and upload textures in separate browser tasks.
      // This avoids combining GPU synchronization and texture upload in one frame.
      const run = async () => {
        try {
          canvas.dataset.robotParallelCompile = String(!!gl.getContext().getExtension('KHR_parallel_shader_compile'));
          await gl.compileAsync(scene, camera);
          if (!active.current) return;
          canvas.dataset.robotShaderWarmupMs = String(Math.round(performance.now() - begin));
          const textures = new Set();
          scene.traverse(object => {
            if (!object.isMesh) return;
            for (const material of [].concat(object.material || [])) {
              for (const value of Object.values(material)) if (value?.isTexture) textures.add(value);
            }
          });
          for (const texture of textures) {
            await new Promise(resolve => setTimeout(resolve, 0));
            if (!active.current) return;
            gl.initTexture(texture);
          }
          canvas.dataset.robotTexturesWarmed = String(textures.size);
        } catch (error) {
          console.warn('Robot prewarm failed; using standard rendering', error);
        } finally {
          if (active.current) {
            warmup.current = 'ready';
            canvas.dataset.robotWarmup = 'ready';
            canvas.dataset.robotWarmupMs = String(Math.round(performance.now() - begin));
          }
        }
      };
      void run();
      return;
    }
    const now = performance.now();
    // Also observe delay to the next animation callback, which can reflect
    // graphics-driver backpressure not captured inside gl.render().
    if (q.renderedLastTick && q.lastEnd) {
      const delay = now - q.lastEnd;
      if (delay < 250) q.average = Math.max(q.average, delay * 0.8);
    }
    q.renderedLastTick = false;
    if (now < nextFrame.current - 1) return;
    gl.render(scene, camera);
    const end = performance.now();
    const cost = Math.min(120, end - now);
    q.average = q.average * 0.85 + cost * 0.15;
    if (q.average > 28) {
      q.slow++;
      q.fast = 0;
    } else if (q.average < 12) {
      q.fast++;
      q.slow = 0;
    } else {
      q.slow = 0;
      q.fast = 0;
    }
    let level = q.level;
    if (q.slow >= 5 && level < levels.length - 1) level++;
    else if (q.fast >= 120 && level > 0) level--;
    if (level !== q.level) {
      q.level = level;
      q.slow = q.fast = 0;
      setDpr(levels[level].dpr);
    }
    canvas.dataset.robotRenderFpsCap = String(levels[q.level].fps);
    canvas.dataset.robotRenderDpr = String(levels[q.level].dpr);
    // Reserve time for the browser to service other work after every draw.
    nextFrame.current = Math.max(now + 1000 / levels[q.level].fps, end + Math.min(45, Math.max(4, q.average)));
    q.lastEnd = end;
    q.renderedLastTick = true;
    if (canvas.dataset.robotModelReady === 'true' && !canvas.dataset.robotRendered) {
      canvas.dataset.robotRendered = 'true';
    }
  }, 1);
  return null;
}

// Imported only when the robot enters the viewport. This keeps Three.js,
// WebGL setup, the GLB and the environment textures out of the critical route.
export default function RobotHero() {
  const desktop = window.matchMedia('(min-width: 768px)').matches;
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const canvasRef = useRef(null);
  const [rendering, setRendering] = useState(true);

  useEffect(() => {
    if (desktop || !canvasRef.current) return;
    const canvas = canvasRef.current;
    let intersecting = true;
    const sync = () => setRendering(intersecting && !document.hidden);
    const observer = 'IntersectionObserver' in window
      ? new IntersectionObserver(([entry]) => {
          intersecting = entry.isIntersecting;
          sync();
        })
      : null;
    if (observer) {
      const rect = canvas.getBoundingClientRect();
      intersecting = rect.bottom > 0 && rect.top < window.innerHeight &&
        rect.right > 0 && rect.left < window.innerWidth;
      observer.observe(canvas);
    }
    document.addEventListener('visibilitychange', sync);
    sync();
    return () => {
      observer?.disconnect();
      document.removeEventListener('visibilitychange', sync);
    };
  }, [desktop]);

  useEffect(() => {
    if (!desktop && canvasRef.current) {
      canvasRef.current.dataset.robotRenderPaused = String(!rendering);
    }
  }, [desktop, rendering]);

  // Keep the mounted scene and mixer state. R3F restarts its clock when the
  // frameloop resumes, so time spent offscreen is not applied to the animation.
  return <Canvas ref={canvasRef} frameloop={desktop || rendering ? 'always' : 'never'} dpr={desktop ? 1 : [1, 1.5]} shadows={!desktop} camera={{ fov:45 }} aria-label="Interactive 3D robot illustration">
    <RobotScene desktop={desktop} reducedMotion={reducedMotion} />
  </Canvas>;
}
export function RobotScene({desktop, reducedMotion}) {
  return (
    <>
      {desktop && <DesktopRenderBudget />}
      <Suspense fallback={null}>
        <PresentationControls speed={1.5} global zoom={0.8} polar={[-0.1, Math.PI / 4]}>
          {desktop ? <>
            <Stage environment={null} intensity={0.5} shadows={false}>
              <RobotModel scale={0.01} />
            </Stage>
            <hemisphereLight args={['#d9e5ff', '#7a8191', 0.8]} />
          </> : <Stage environment={{ files: '/robot-environment-72a5852e.hdr' }} intensity={0.5} contactShadow={false}>
            <RobotModel scale={0.01} />
          </Stage>}
        </PresentationControls>
      </Suspense>
      <OrbitControls enableZoom={false} autoRotate={!reducedMotion} autoRotateSpeed={0.8} />
    </>
  );
}
