import React, { useMemo, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import * as THREE from 'three';

const SHAPES = [
  { geo: 'torusKnot', color: '#10b981', pos: [-8.5, -4, -7], scale: 0.7 },
  { geo: 'octa', color: '#06b6d4', pos: [8.5, -10, -6], scale: 1.1 },
  { geo: 'ico', color: '#818cf8', pos: [-8.5, -17, -7], scale: 1.3 },
  { geo: 'torus', color: '#10b981', pos: [8.5, -24, -7], scale: 1 },
  { geo: 'dodeca', color: '#06b6d4', pos: [-8.5, -31, -6], scale: 1 },
  { geo: 'octa', color: '#f59e0b', pos: [8.5, -38, -7], scale: 0.9 },
  { geo: 'torusKnot', color: '#818cf8', pos: [-8.5, -45, -7], scale: 0.8 },
  { geo: 'ico', color: '#10b981', pos: [8.5, -52, -7], scale: 1.1 }
];

function Geometry({ type }) {
  switch (type) {
    case 'torusKnot': return <torusKnotGeometry args={[1, 0.3, 100, 12]} />;
    case 'octa': return <octahedronGeometry args={[1, 0]} />;
    case 'torus': return <torusGeometry args={[1, 0.35, 12, 40]} />;
    case 'dodeca': return <dodecahedronGeometry args={[1, 0]} />;
    default: return <icosahedronGeometry args={[1, 0]} />;
  }
}

function Shape({ geo, color, pos, scale, i }) {
  const ref = useRef();
  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    ref.current.rotation.x = t * 0.15 + i;
    ref.current.rotation.y = t * 0.2 + i;
    ref.current.position.y = pos[1] + Math.sin(t * 0.6 + i) * 0.35;
  });
  return (
    <mesh ref={ref} position={pos} scale={scale}>
      <Geometry type={geo} />
      <meshBasicMaterial color={color} wireframe transparent opacity={0.11} />
    </mesh>
  );
}

function Dust() {
  const geometry = useMemo(() => {
    const n = 500;
    const pos = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) {
      pos.set([(Math.random() - 0.5) * 22, -Math.random() * 60 + 4, -Math.random() * 10 - 2], i * 3);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    return g;
  }, []);
  return (
    <points geometry={geometry}>
      <pointsMaterial color="#5eead4" size={0.04} transparent opacity={0.5} sizeAttenuation />
    </points>
  );
}

function ScrollRig() {
  useFrame((state) => {
    const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    const progress = window.scrollY / max;
    const targetY = -progress * 50;
    state.camera.position.y += (targetY - state.camera.position.y) * 0.08;
    state.camera.position.x += (state.pointer.x * 0.6 - state.camera.position.x) * 0.03;
    state.camera.rotation.z = THREE.MathUtils.lerp(state.camera.rotation.z, progress * 0.15, 0.05);
  });
  return null;
}

/** Fixed, full-page scene of drifting wireframe solids that the camera flies past as you scroll. */
export default function BackgroundScene() {
  return (
    <Canvas
      camera={{ position: [0, 0, 6], fov: 55 }}
      dpr={1}
      gl={{ antialias: false, alpha: true, powerPreference: 'low-power' }}
      style={{ width: '100%', height: '100%' }}
    >
      {SHAPES.map((s, i) => (
        <Shape key={i} i={i} {...s} />
      ))}
      <Dust />
      <ScrollRig />
    </Canvas>
  );
}
