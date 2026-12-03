import React, { useMemo, useRef } from 'react';
import * as THREE from 'three';
import { Canvas, useFrame } from '@react-three/fiber';
import { Html, OrbitControls } from '@react-three/drei';
import { skillCategories } from '../../data/portfolioData';

const COLORS = ['#10b981', '#06b6d4', '#818cf8', '#f59e0b'];
const RADIUS = 3;

function fibonacciSphere(n, r) {
  const pts = [];
  const golden = Math.PI * (3 - Math.sqrt(5));
  for (let i = 0; i < n; i++) {
    const y = 1 - (i / (n - 1)) * 2;
    const rad = Math.sqrt(1 - y * y);
    const t = golden * i;
    pts.push([Math.cos(t) * rad * r, y * r, Math.sin(t) * rad * r]);
  }
  return pts;
}

function Cloud({ activeIndex }) {
  const group = useRef();
  const anchors = useRef([]);
  const labels = useRef([]);
  const tmp = useMemo(() => new THREE.Vector3(), []);
  const camDir = useMemo(() => new THREE.Vector3(), []);
  const items = useMemo(() => {
    const flat = skillCategories.flatMap((cat, ci) => cat.skills.map((s) => ({ name: s.name, ci })));
    const pts = fibonacciSphere(flat.length, RADIUS);
    return flat.map((it, i) => ({ ...it, pos: pts[i] }));
  }, []);

  useFrame((state, dt) => {
    group.current.rotation.y += dt * 0.12;
    camDir.copy(state.camera.position).normalize();
    // Depth cue: labels on the far side of the sphere fade and shrink so the front stays readable.
    anchors.current.forEach((a, i) => {
      const el = labels.current[i];
      if (!a || !el) return;
      a.getWorldPosition(tmp);
      const depth = (tmp.dot(camDir) / RADIUS + 1) / 2; // 0 = back, 1 = front (relative to the camera)
      const on = el.dataset.on === '1';
      el.style.opacity = String((on ? 0.35 : 0.08) + depth * (on ? 0.65 : 0.5));
      el.style.transform = `scale(${0.7 + depth * (on ? 0.45 : 0.3)})`;
    });
  });

  return (
    <group ref={group}>
      <mesh>
        <sphereGeometry args={[RADIUS * 0.96, 32, 20]} />
        <meshBasicMaterial color="#10b981" wireframe transparent opacity={0.06} />
      </mesh>
      <mesh>
        <icosahedronGeometry args={[0.7, 1]} />
        <meshStandardMaterial color="#0f766e" emissive="#10b981" emissiveIntensity={0.5} flatShading metalness={0.6} roughness={0.3} />
      </mesh>
      {items.map((it, i) => {
        const on = activeIndex === it.ci;
        return (
          <group key={it.name} position={it.pos} ref={(el) => (anchors.current[i] = el)}>
            <mesh>
              <sphereGeometry args={[on ? 0.07 : 0.045, 12, 12]} />
              <meshBasicMaterial color={COLORS[it.ci % COLORS.length]} />
            </mesh>
            <Html center zIndexRange={[100, 0]} style={{ pointerEvents: 'none' }}>
              <span
                ref={(el) => (labels.current[i] = el)}
                data-on={on ? '1' : '0'}
                className={`sphere-label${on ? ' is-on' : ''}`}
                style={{ '--c': COLORS[it.ci % COLORS.length] }}
              >
                {it.name}
              </span>
            </Html>
          </group>
        );
      })}
    </group>
  );
}

/** Keeps the whole sphere (plus label overhang) inside narrow canvases. */
function FitCamera() {
  useFrame((state) => {
    const halfFov = THREE.MathUtils.degToRad(state.camera.fov / 2);
    const aspect = state.size.width / Math.max(1, state.size.height);
    const need = Math.max(8.5, (RADIUS + 1.4) / (Math.tan(halfFov) * Math.min(1, aspect)));
    const len = state.camera.position.length();
    if (Math.abs(len - need) > 0.01) state.camera.position.setLength(len + (need - len) * 0.1);
  });
  return null;
}

export default function SkillSphere({ active = true, activeIndex = 0 }) {
  return (
    <Canvas
      frameloop={active ? 'always' : 'never'}
      camera={{ position: [0, 0, 8.5], fov: 45 }}
      dpr={[1, 1.75]}
      gl={{ antialias: true, alpha: true }}
      style={{ width: '100%', height: '100%' }}
    >
      <ambientLight intensity={0.4} />
      <pointLight position={[4, 4, 5]} intensity={40} color="#34d399" />
      <pointLight position={[-4, -3, 2]} intensity={25} color="#06b6d4" />
      <Cloud activeIndex={activeIndex} />
      <FitCamera />
      <OrbitControls enableZoom={false} enablePan={false} rotateSpeed={0.6} />
    </Canvas>
  );
}
