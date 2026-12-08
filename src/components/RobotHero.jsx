import { Suspense, useEffect } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls, useGLTF, Stage, PresentationControls, useAnimations } from '@react-three/drei';

function RobotModel(props) {
  const { scene, animations } = useGLTF('/robot.glb');
  const { actions, names } = useAnimations(animations, scene);

  useEffect(() => {
    if (!names.length || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const action = actions[names[0]];
    action?.reset().fadeIn(0.5).play();
    return () => action?.fadeOut(0.25);
  }, [actions, names]);

  return <primitive object={scene} {...props} />;
}

// Imported only when the robot enters the viewport. This keeps Three.js,
// WebGL setup, the GLB and the environment textures out of the critical route.
export default function RobotHero({ diagnosticLight = false, diagnosticNoStageShadows = false, diagnosticMode = 'full' }) {
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  return (
    <Canvas dpr={diagnosticLight ? [1, 1] : [1, 1.5]} shadows={!diagnosticLight} gl={diagnosticLight ? { antialias: false, powerPreference: "low-power" } : undefined} camera={{ fov: 45 }} aria-label="Interactive 3D robot illustration">
      {diagnosticMode === 'canvas' ? null : <Suspense fallback={null}>
        <PresentationControls speed={1.5} global zoom={0.8} polar={[-0.1, Math.PI / 4]}>
          {diagnosticMode === 'model' ? <>
            <ambientLight intensity={1} />
            <directionalLight position={[3, 5, 5]} intensity={2} />
            <RobotModel scale={0.01} />
          </> : <Stage environment="city" intensity={0.5} contactShadow={false} shadows={diagnosticNoStageShadows ? false : undefined}>
            <RobotModel scale={0.01} />
          </Stage>}
        </PresentationControls>
      </Suspense>}
      {diagnosticMode === 'canvas' ? null : <OrbitControls enableZoom={false} autoRotate={!reducedMotion} autoRotateSpeed={0.8} />}
    </Canvas>
  );
}
