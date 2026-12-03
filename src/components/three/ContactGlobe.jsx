import React, { useMemo, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Html, Line } from '@react-three/drei';
import * as THREE from 'three';

const R = 2;
const HOME = { name: 'Karachi', lat: 24.86, lon: 67.0 };
const REMOTE = [
  { name: 'London', lat: 51.5, lon: -0.12 },
  { name: 'Dubai', lat: 25.2, lon: 55.27 },
  { name: 'New York', lat: 40.7, lon: -74.0 },
  { name: 'Singapore', lat: 1.35, lon: 103.8 },
  { name: 'Berlin', lat: 52.52, lon: 13.4 }
];

function toVec(lat, lon, r = R) {
  const phi = THREE.MathUtils.degToRad(90 - lat);
  const theta = THREE.MathUtils.degToRad(lon + 180);
  return new THREE.Vector3(-r * Math.sin(phi) * Math.cos(theta), r * Math.cos(phi), r * Math.sin(phi) * Math.sin(theta));
}

function arcPoints(a, b) {
  const start = toVec(a.lat, a.lon);
  const end = toVec(b.lat, b.lon);
  const mid = start.clone().add(end).multiplyScalar(0.5);
  mid.setLength(R + start.distanceTo(end) * 0.45);
  return new THREE.QuadraticBezierCurve3(start, mid, end).getPoints(48);
}

function DotSphere() {
  const geometry = useMemo(() => {
    const n = 1800;
    const pos = new Float32Array(n * 3);
    const golden = Math.PI * (3 - Math.sqrt(5));
    for (let i = 0; i < n; i++) {
      const y = 1 - (i / (n - 1)) * 2;
      const rad = Math.sqrt(1 - y * y);
      const t = golden * i;
      pos.set([Math.cos(t) * rad * R, y * R, Math.sin(t) * rad * R], i * 3);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    return g;
  }, []);
  return (
    <points geometry={geometry}>
      <pointsMaterial color="#2dd4bf" size={0.025} transparent opacity={0.55} sizeAttenuation />
    </points>
  );
}

function Pulse({ position }) {
  const ring = useRef();
  useFrame(({ clock }) => {
    const t = (clock.elapsedTime % 1.8) / 1.8;
    ring.current.scale.setScalar(1 + t * 2.5);
    ring.current.material.opacity = 0.8 * (1 - t);
  });
  const quat = useMemo(() => new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), position.clone().normalize()), [position]);
  return (
    <group position={position} quaternion={quat}>
      <mesh>
        <circleGeometry args={[0.05, 24]} />
        <meshBasicMaterial color="#10b981" side={THREE.DoubleSide} />
      </mesh>
      <mesh ref={ring}>
        <ringGeometry args={[0.06, 0.08, 32]} />
        <meshBasicMaterial color="#34d399" transparent side={THREE.DoubleSide} />
      </mesh>
    </group>
  );
}

function Globe() {
  const group = useRef();
  const home = useMemo(() => toVec(HOME.lat, HOME.lon, R + 0.01), []);
  // Yaw that brings Karachi to face the camera (+z).
  const facing = useMemo(() => -Math.atan2(home.x, home.z), [home]);
  const arcs = useMemo(() => REMOTE.map((c) => ({ ...c, pts: arcPoints(HOME, c), end: toVec(c.lat, c.lon, R + 0.01) })), []);

  useFrame((state, dt) => {
    // Gentle sway around Karachi rather than a full spin, so home stays in view.
    group.current.rotation.y = facing + Math.sin(state.clock.elapsedTime * 0.25) * 0.6;
  });

  return (
    // Start rotated so Karachi faces the camera
    <group rotation={[0.3, 0, 0]}>
      <group ref={group}>
        <mesh>
          <sphereGeometry args={[R * 0.985, 48, 48]} />
          <meshStandardMaterial color="#04131a" emissive="#022c22" emissiveIntensity={0.6} transparent opacity={0.92} />
        </mesh>
        <DotSphere />
        <Pulse position={home} />
        <Html position={home.clone().multiplyScalar(1.08)} center zIndexRange={[2, 0]} style={{ pointerEvents: 'none' }}>
          <span className="orbit-label">📍 Karachi</span>
        </Html>
        {arcs.map((a) => (
          <group key={a.name}>
            <Line points={a.pts} color="#06b6d4" lineWidth={1.2} transparent opacity={0.75} />
            <mesh position={a.end}>
              <sphereGeometry args={[0.03, 10, 10]} />
              <meshBasicMaterial color="#67e8f9" />
            </mesh>
          </group>
        ))}
      </group>
      {/* Atmosphere glow */}
      <mesh scale={1.12}>
        <sphereGeometry args={[R, 48, 48]} />
        <meshBasicMaterial color="#10b981" transparent opacity={0.06} side={THREE.BackSide} />
      </mesh>
    </group>
  );
}

export default function ContactGlobe({ active = true }) {
  return (
    <Canvas
      frameloop={active ? 'always' : 'never'}
      camera={{ position: [0, 0, 6], fov: 45 }}
      dpr={[1, 1.75]}
      gl={{ antialias: true, alpha: true }}
      style={{ width: '100%', height: '100%' }}
    >
      <ambientLight intensity={0.5} />
      <pointLight position={[5, 3, 5]} intensity={35} color="#34d399" />
      <Globe />
    </Canvas>
  );
}
