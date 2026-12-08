import { Suspense, useEffect, useLayoutEffect, useRef } from 'react';
import { MeshLambertMaterial } from 'three';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { OrbitControls, useGLTF, Stage, PresentationControls, useAnimations } from '@react-three/drei';

function RobotModel({ lightweightMaterials = false, ...props }) {
  const { scene, animations } = useGLTF('/robot.glb');
  const { actions, names } = useAnimations(animations, scene);
  const canvas = useThree(state => state.gl.domElement);
  // Experimental desktop path: use cheaper lighting only for diffuse, rough
  // surfaces. Keep metallic, glossy and special materials on the original PBR
  // shader. Restore cached GLTF materials on unmount; mobile stays untouched.
  useLayoutEffect(() => {
    if (!lightweightMaterials) return;
    const originals = new Map();
    const replacements = new Map();
    const simplify = material => {
      if (!material?.isMeshStandardMaterial || material.isMeshPhysicalMaterial ||
          material.metalness > 0.05 || material.roughness < 0.45 ||
          material.normalMap || material.roughnessMap || material.metalnessMap ||
          material.transparent || material.alphaTest > 0) return material;
      if (replacements.has(material)) return replacements.get(material);
      const replacement = new MeshLambertMaterial({
        name: material.name,
        color: material.color,
        map: material.map,
        emissive: material.emissive,
        emissiveMap: material.emissiveMap,
        emissiveIntensity: material.emissiveIntensity,
        side: material.side,
        opacity: material.opacity,
        vertexColors: material.vertexColors,
        aoMap: material.aoMap,
        aoMapIntensity: material.aoMapIntensity,
        lightMap: material.lightMap,
        lightMapIntensity: material.lightMapIntensity,
        depthWrite: material.depthWrite,
        depthTest: material.depthTest,
        toneMapped: material.toneMapped,
      });
      replacements.set(material, replacement);
      return replacement;
    };
    scene.traverse(object => {
      if (!object.isMesh || !object.material) return;
      const original = object.material;
      const replacement = Array.isArray(original) ? original.map(simplify) : simplify(original);
      if (Array.isArray(original) ? replacement.some((m,i) => m !== original[i]) : replacement !== original) {
        originals.set(object, original);
        object.material = replacement;
      }
    });
    canvas.dataset.robotLightweightMaterials = String(replacements.size);
    return () => {
      for (const [object, material] of originals) object.material = material;
      for (const material of replacements.values()) material.dispose();
      delete canvas.dataset.robotLightweightMaterials;
    };
  }, [scene, canvas, lightweightMaterials]);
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
    if (!visible.current || document.hidden) return;
    const now = performance.now();
    if (now < nextFrame.current - 1) return;
    nextFrame.current = now + 1000 / 30;
    gl.render(scene, camera);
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
  return (
    <Canvas dpr={desktop ? 1 : [1, 1.5]} shadows={!desktop} camera={{ fov: 45 }} aria-label="Interactive 3D robot illustration">
      {desktop && <DesktopRenderBudget />}
      <Suspense fallback={null}>
        <PresentationControls speed={1.5} global zoom={0.8} polar={[-0.1, Math.PI / 4]}>
          {desktop ? <>
            <Stage environment={null} intensity={0.5} shadows={false}>
              <RobotModel scale={0.01} lightweightMaterials />
            </Stage>
            <hemisphereLight args={['#d9e5ff', '#7a8191', 0.8]} />
          </> : <Stage environment="city" intensity={0.5} contactShadow={false}>
            <RobotModel scale={0.01} />
          </Stage>}
        </PresentationControls>
      </Suspense>
      <OrbitControls enableZoom={false} autoRotate={!reducedMotion} autoRotateSpeed={0.8} />
    </Canvas>
  );
}
