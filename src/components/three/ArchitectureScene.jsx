import React, { useMemo, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Html, Line, OrbitControls, RoundedBox, Float } from '@react-three/drei';
import * as THREE from 'three';

const PALETTE = ['#10b981', '#06b6d4', '#818cf8', '#f59e0b', '#34d399'];
const SPACING = 2.7;

const pretty = (key) =>
  key.replace(/([a-z])([A-Z])/g, '$1 $2').replace(/^./, (c) => c.toUpperCase()).replace(/\b(ai|ui|api|iot|db)\b/gi, (m) => m.toUpperCase());

function Packet({ curve, offset, speed, color }) {
  const ref = useRef();
  const tmp = useMemo(() => new THREE.Vector3(), []);
  useFrame(({ clock }) => {
    const t = (clock.elapsedTime * speed + offset) % 1;
    curve.getPoint(t, tmp);
    ref.current.position.copy(tmp);
    const s = 0.6 + Math.sin(t * Math.PI) * 0.6;
    ref.current.scale.setScalar(s);
  });
  return (
    <mesh ref={ref}>
      <sphereGeometry args={[0.07, 12, 12]} />
      <meshBasicMaterial color={color} toneMapped={false} />
    </mesh>
  );
}

function Node({ position, color, title, detail, index }) {
  const mesh = useRef();
  useFrame(({ clock }) => {
    mesh.current.rotation.y = Math.sin(clock.elapsedTime * 0.6 + index) * 0.35;
  });
  return (
    <group position={position}>
      <Float speed={1.4} floatIntensity={0.35} rotationIntensity={0.15}>
        <group ref={mesh}>
          <RoundedBox args={[1.35, 0.85, 0.35]} radius={0.08} smoothness={4}>
            <meshStandardMaterial color="#0b1220" emissive={color} emissiveIntensity={0.18} metalness={0.4} roughness={0.35} />
          </RoundedBox>
          <mesh position={[0, 0, 0.18]}>
            <planeGeometry args={[1.15, 0.05]} />
            <meshBasicMaterial color={color} toneMapped={false} />
          </mesh>
          <lineSegments>
            <edgesGeometry args={[new THREE.BoxGeometry(1.36, 0.86, 0.36)]} />
            <lineBasicMaterial color={color} transparent opacity={0.8} />
          </lineSegments>
        </group>
      </Float>
      <Html center position={[0, -0.85, 0]} zIndexRange={[50, 0]} style={{ pointerEvents: 'none' }}>
        <div className="arch-label" style={{ '--c': color }}>
          <strong>{title}</strong>
          <span>{detail}</span>
        </div>
      </Html>
    </group>
  );
}

function Diagram({ layers }) {
  const n = layers.length;
  const positions = useMemo(
    () => layers.map((_, i) => new THREE.Vector3((i - (n - 1) / 2) * SPACING, i % 2 ? 0.45 : -0.15, i % 2 ? -0.6 : 0.3)),
    [layers, n]
  );
  const curves = useMemo(
    () =>
      positions.slice(0, -1).map((a, i) => {
        const b = positions[i + 1];
        const mid = a.clone().add(b).multiplyScalar(0.5).add(new THREE.Vector3(0, 0.9, 0));
        return new THREE.QuadraticBezierCurve3(a.clone().add(new THREE.Vector3(0.68, 0, 0)), mid, b.clone().add(new THREE.Vector3(-0.68, 0, 0)));
      }),
    [positions]
  );

  return (
    <group>
      {layers.map(([key, value], i) => (
        <Node
          key={key}
          index={i}
          position={positions[i]}
          color={PALETTE[i % PALETTE.length]}
          title={pretty(key)}
          detail={value.length > 70 ? `${value.slice(0, 68)}…` : value}
        />
      ))}
      {curves.map((c, i) => (
        <group key={i}>
          <Line points={c.getPoints(40)} color={PALETTE[i % PALETTE.length]} lineWidth={1.4} transparent opacity={0.55} dashed dashSize={0.12} gapSize={0.08} />
          {[0, 0.33, 0.66].map((o) => (
            <Packet key={o} curve={c} offset={o + i * 0.1} speed={0.45} color={PALETTE[(i + 1) % PALETTE.length]} />
          ))}
        </group>
      ))}
      {/* Floor grid for depth */}
      <gridHelper args={[Math.max(10, n * SPACING + 3), 24, '#10b981', '#0f2a24']} position={[0, -1.6, 0]} />
    </group>
  );
}

function FitCamera({ n }) {
  useFrame((state) => {
    const halfFov = THREE.MathUtils.degToRad(state.camera.fov / 2);
    const aspect = state.size.width / Math.max(1, state.size.height);
    const halfWidth = ((n - 1) * SPACING) / 2 + 1.6;
    const need = Math.max(5.5, halfWidth / (Math.tan(halfFov) * aspect));
    const len = state.camera.position.length();
    if (Math.abs(len - need) > 0.01) state.camera.position.setLength(len + (need - len) * 0.12);
  });
  return null;
}

/** Live 3D pipeline diagram of a project's architecture layers with data packets flowing between them. */
export default function ArchitectureScene({ architecture }) {
  const layers = useMemo(() => Object.entries(architecture || {}), [architecture]);
  if (!layers.length) return null;
  return (
    <Canvas camera={{ position: [0, 1.6, 7], fov: 42 }} dpr={[1, 1.5]} gl={{ antialias: true, alpha: true }}>
      <ambientLight intensity={0.6} />
      <pointLight position={[0, 4, 4]} intensity={30} color="#34d399" />
      <pointLight position={[-5, -1, 3]} intensity={18} color="#06b6d4" />
      <Diagram layers={layers} />
      <FitCamera n={layers.length} />
      <OrbitControls
        enableZoom={false}
        enablePan={false}
        minPolarAngle={Math.PI / 3}
        maxPolarAngle={Math.PI / 2}
        minAzimuthAngle={-Math.PI / 5}
        maxAzimuthAngle={Math.PI / 5}
      />
    </Canvas>
  );
}
