import { Suspense, useEffect } from 'react';
import { Canvas, useThree } from '@react-three/fiber';
import { OrbitControls, useGLTF, Stage, PresentationControls, useAnimations, Environment, Lightformer } from '@react-three/drei';

function RobotModel(props) {
  const { scene, animations } = useGLTF('/robot.glb');
  const canvas = useThree(state => state.gl.domElement);
  useEffect(() => {
    canvas.dataset.robotModelReady = 'true';
    return () => { delete canvas.dataset.robotModelReady; };
  }, [canvas]);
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
  const params = new URLSearchParams(window.location.search);
  const directStage = params.has('perf-stage-direct');
  const smallEnvironment = params.has('perf-stage-small-env');
  const optimizedStage = params.has('perf-stage-lite') || directStage || smallEnvironment;
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  return (
    <Canvas dpr={diagnosticLight ? [1, 1] : [1, 1.5]} shadows={!diagnosticLight && !optimizedStage} gl={diagnosticLight ? { antialias: false, powerPreference: "low-power" } : undefined} camera={{ fov: 45 }} aria-label="Interactive 3D robot illustration">
      {diagnosticMode === 'canvas' ? null : <Suspense fallback={null}>
        <PresentationControls speed={1.5} global zoom={0.8} polar={[-0.1, Math.PI / 4]}>
          {diagnosticMode === 'model' ? <>
            <ambientLight intensity={1} />
            <directionalLight position={[3, 5, 5]} intensity={2} />
            <RobotModel scale={0.01} />
          </> : optimizedStage ? <>
            {/* Same Stage camera framing and direct lights, cheaper local reflections. */}
            <Stage environment={null} intensity={0.5} shadows={false}>
              <RobotModel scale={0.01} />
            </Stage>
            {!directStage && <Environment resolution={smallEnvironment ? 16 : 64} frames={1} background={false}>
              <color attach="background" args={['#666f80']} />
              <Lightformer form="rect" intensity={2} position={[3, 5, 4]} scale={[5, 4]} target={[0, 0, 0]} />
              <Lightformer form="rect" intensity={1.2} position={[-4, 2, -3]} scale={[4, 5]} target={[0, 0, 0]} />
              <Lightformer form="rect" intensity={1} position={[0, -3, 1]} scale={[5, 5]} target={[0, 0, 0]} />
            </Environment>}
            {directStage && <hemisphereLight args={['#d9e5ff', '#7a8191', 0.8]} />}
          </> : <Stage environment="city" intensity={0.5} contactShadow={false} shadows={diagnosticNoStageShadows ? false : undefined}>
            <RobotModel scale={0.01} />
          </Stage>}
        </PresentationControls>
      </Suspense>}
      {diagnosticMode === 'canvas' ? null : <OrbitControls enableZoom={false} autoRotate={!reducedMotion} autoRotateSpeed={0.8} />}
    </Canvas>
  );
}
