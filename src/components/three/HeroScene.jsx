import React, { useRef, useMemo } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Float, MeshDistortMaterial, Sparkles, Html, Icosahedron, Torus } from '@react-three/drei';
import * as THREE from 'three';

const ORBIT_LABELS = ['C# .NET', 'React', 'IoT', 'LLMs', 'Supabase', 'WebSockets', 'TFLite', 'Python'];

function Core() {
  const shell = useRef();
  const inner = useRef();
  useFrame((state, dt) => {
    shell.current.rotation.y += dt * 0.15;
    shell.current.rotation.x += dt * 0.07;
    inner.current.rotation.y -= dt * 0.3;
  });
  return (
    <Float speed={1.6} rotationIntensity={0.4} floatIntensity={0.8}>
      <group>
        <Icosahedron ref={shell} args={[1.55, 1]}>
          <meshBasicMaterial color="#10b981" wireframe transparent opacity={0.35} />
        </Icosahedron>
        <mesh ref={inner}>
          <icosahedronGeometry args={[1.05, 20]} />
          <MeshDistortMaterial
            color="#0e7490"
            emissive="#064e3b"
            emissiveIntensity={0.6}
            roughness={0.15}
            metalness={0.85}
            distort={0.38}
            speed={2.2}
          />
        </mesh>
      </group>
    </Float>
  );
}

function Rings() {
  const group = useRef();
  useFrame((state, dt) => {
    group.current.rotation.z += dt * 0.12;
  });
  return (
    <group ref={group}>
      <Torus args={[2.35, 0.012, 16, 160]} rotation={[Math.PI / 2.4, 0, 0]}>
        <meshBasicMaterial color="#06b6d4" transparent opacity={0.6} />
      </Torus>
      <Torus args={[2.8, 0.008, 16, 160]} rotation={[Math.PI / 1.7, 0.4, 0]}>
        <meshBasicMaterial color="#6366f1" transparent opacity={0.45} />
      </Torus>
    </group>
  );
}

function OrbitingLabels() {
  const group = useRef();
  const items = useMemo(
    () =>
      ORBIT_LABELS.map((label, i) => {
        const a = (i / ORBIT_LABELS.length) * Math.PI * 2;
        return { label, pos: [Math.cos(a) * 2.75, Math.sin(a * 2) * 0.5, Math.sin(a) * 2.75] };
      }),
    []
  );
  useFrame((state, dt) => {
    group.current.rotation.y += dt * 0.18;
  });
  return (
    <group ref={group}>
      {items.map(({ label, pos }) => (
        <group key={label} position={pos}>
          <mesh>
            <sphereGeometry args={[0.06, 16, 16]} />
            <meshBasicMaterial color="#34d399" />
          </mesh>
          <Html center position={[0, 0.28, 0]} zIndexRange={[1, 0]} style={{ pointerEvents: 'none' }}>
            <span className="orbit-label">{label}</span>
          </Html>
        </group>
      ))}
    </group>
  );
}

function CameraRig() {
  const target = useMemo(() => new THREE.Vector3(), []);
  useFrame((state) => {
    // Pull the camera back on narrow canvases so the orbiting labels never clip.
    const halfFov = THREE.MathUtils.degToRad(state.camera.fov / 2);
    const aspect = state.size.width / Math.max(1, state.size.height);
    const z = Math.max(7, 4.1 / (Math.tan(halfFov) * aspect));
    target.set(state.pointer.x * 0.9, state.pointer.y * 0.6, z);
    state.camera.position.lerp(target, 0.04);
    state.camera.lookAt(0, 0, 0);
  });
  return null;
}

export default function HeroScene() {
  return (
    <Canvas
      camera={{ position: [0, 0, 7], fov: 45 }}
      dpr={[1, 1.75]}
      gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
      style={{ width: '100%', height: '100%' }}
    >
      <ambientLight intensity={0.35} />
      <pointLight position={[4, 4, 4]} intensity={40} color="#10b981" />
      <pointLight position={[-4, -2, 3]} intensity={30} color="#06b6d4" />
      <pointLight position={[0, 3, -4]} intensity={20} color="#6366f1" />
      <Core />
      <Rings />
      <OrbitingLabels />
      <Sparkles count={70} scale={[9, 6, 6]} size={2.2} speed={0.35} color="#5eead4" opacity={0.7} />
      <CameraRig />
    </Canvas>
  );
}
