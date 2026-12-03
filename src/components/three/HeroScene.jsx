import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Sparkles, PerformanceMonitor, Torus } from '@react-three/drei';
import { EffectComposer, Bloom, ChromaticAberration, Noise } from '@react-three/postprocessing';
import { BlendFunction } from 'postprocessing';
import * as THREE from 'three';
import { SHAPES } from './morphShapes';

const COUNT = 6000;
const HOLD = 3.6; // seconds a shape is held
const MORPH = 1.7; // seconds a morph takes

const vertexShader = /* glsl */ `
  uniform float uTime;
  uniform vec4 uW;
  uniform float uChaos;
  uniform vec3 uMouse;
  uniform float uSize;
  uniform float uPixelRatio;
  uniform float uScan;
  attribute vec3 aS0;
  attribute vec3 aS1;
  attribute vec3 aS2;
  attribute vec3 aS3;
  attribute float aRand;
  varying vec3 vColor;
  varying float vGlow;

  void main() {
    vec3 p = aS0 * uW.x + aS1 * uW.y + aS2 * uW.z + aS3 * uW.w;

    // Turbulence that peaks mid-morph, plus a faint idle shimmer.
    vec3 swirl = vec3(
      sin(uTime * (0.8 + aRand) + p.y * 3.1),
      cos(uTime * (0.7 + aRand) + p.z * 2.7),
      sin(uTime * (0.9 + aRand) + p.x * 2.3)
    );
    p += swirl * (0.02 + uChaos * 0.55 * aRand);

    // Pointer repulsion.
    vec3 d = p - uMouse;
    float dist = length(d);
    p += normalize(d + 1e-4) * smoothstep(0.9, 0.0, dist) * 0.45;

    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    gl_Position = projectionMatrix * mv;
    gl_PointSize = uSize * uPixelRatio * (0.55 + aRand * 0.9) / -mv.z;

    // Biometric scan line sweeps across the fingerprint.
    float scan = uW.z * smoothstep(0.08, 0.0, abs(p.y - uScan));

    vec3 emerald = vec3(0.06, 0.73, 0.51);
    vec3 cyan = vec3(0.02, 0.71, 0.83);
    vec3 indigo = vec3(0.39, 0.4, 0.95);
    vColor = mix(emerald, cyan, aRand);
    vColor = mix(vColor, indigo, uW.w * 0.45 * (1.0 - aRand));
    vGlow = 1.0 + uChaos * 1.6 + scan * 3.0;
  }
`;

const fragmentShader = /* glsl */ `
  varying vec3 vColor;
  varying float vGlow;
  void main() {
    float d = length(gl_PointCoord - 0.5);
    float a = smoothstep(0.5, 0.0, d);
    gl_FragColor = vec4(vColor * vGlow * 0.75, a * 0.5);
  }
`;

function Particles({ count, onShapeChange }) {
  const group = useRef();
  const material = useRef();
  const { gl, viewport } = useThree();
  const state = useRef({ cur: 0, next: 1, t: 0 });
  const local = useMemo(() => new THREE.Vector3(), []);

  const geometry = useMemo(() => {
    const g = new THREE.BufferGeometry();
    const shapes = SHAPES.map((s) => s.build(COUNT));
    g.setAttribute('position', new THREE.BufferAttribute(shapes[0].slice(), 3));
    shapes.forEach((arr, i) => g.setAttribute(`aS${i}`, new THREE.BufferAttribute(arr, 3)));
    const r = new Float32Array(COUNT);
    for (let i = 0; i < COUNT; i++) r[i] = Math.random();
    g.setAttribute('aRand', new THREE.BufferAttribute(r, 1));
    g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 4);
    return g;
  }, []);

  useEffect(() => geometry.setDrawRange(0, count), [geometry, count]);
  useEffect(() => () => geometry.dispose(), [geometry]);

  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uW: { value: new THREE.Vector4(1, 0, 0, 0) },
      uChaos: { value: 0 },
      uMouse: { value: new THREE.Vector3(99, 99, 99) },
      uSize: { value: 22 },
      uPixelRatio: { value: Math.min(window.devicePixelRatio, 2) },
      uScan: { value: 0 }
    }),
    []
  );

  useFrame((three, dt) => {
    const u = material.current.uniforms;
    const s = state.current;
    u.uTime.value += dt;
    u.uPixelRatio.value = gl.getPixelRatio();

    // Morph timeline: hold → morph → hold …
    s.t += dt;
    const morphT = THREE.MathUtils.clamp((s.t - HOLD) / MORPH, 0, 1);
    const e = morphT < 0.5 ? 4 * morphT ** 3 : 1 - (-2 * morphT + 2) ** 3 / 2;
    const w = [0, 0, 0, 0];
    w[s.cur] = 1 - e;
    w[s.next] += e;
    u.uW.value.set(w[0], w[1], w[2], w[3]);
    u.uChaos.value = Math.sin(Math.PI * morphT);
    if (morphT >= 1) {
      s.cur = s.next;
      s.next = (s.next + 1) % SHAPES.length;
      s.t = 0;
      onShapeChange?.(s.cur);
    }
    u.uScan.value = Math.sin(u.uTime.value * 1.4) * 1.3;

    // Pointer in the particle group's local space.
    local.set((three.pointer.x * viewport.width) / 2, (three.pointer.y * viewport.height) / 2, 0.5);
    group.current.worldToLocal(local);
    u.uMouse.value.lerp(local, 0.2);

    // Scroll-driven: the core recedes, tilts and drifts up as you leave the hero.
    const p = THREE.MathUtils.clamp(window.scrollY / window.innerHeight, 0, 1.2);
    group.current.rotation.y += dt * (0.12 + p * 0.6);
    group.current.rotation.x = THREE.MathUtils.lerp(group.current.rotation.x, 0.25 + p * 0.8, 0.08);
    const sc = THREE.MathUtils.lerp(group.current.scale.x, 1 - p * 0.45, 0.1);
    group.current.scale.setScalar(sc);
    group.current.position.y = THREE.MathUtils.lerp(group.current.position.y, p * 1.6, 0.1);
  });

  return (
    <group ref={group}>
      <points geometry={geometry}>
        <shaderMaterial
          ref={material}
          vertexShader={vertexShader}
          fragmentShader={fragmentShader}
          uniforms={uniforms}
          transparent
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </points>
    </group>
  );
}

function Rings() {
  const group = useRef();
  useFrame((_, dt) => {
    group.current.rotation.z += dt * 0.1;
  });
  return (
    <group ref={group}>
      <Torus args={[2.55, 0.01, 12, 160]} rotation={[Math.PI / 2.3, 0, 0]}>
        <meshBasicMaterial color="#06b6d4" transparent opacity={0.45} toneMapped={false} />
      </Torus>
      <Torus args={[2.95, 0.007, 12, 160]} rotation={[Math.PI / 1.7, 0.4, 0]}>
        <meshBasicMaterial color="#6366f1" transparent opacity={0.35} toneMapped={false} />
      </Torus>
    </group>
  );
}

function CameraRig() {
  const target = useMemo(() => new THREE.Vector3(), []);
  useFrame((state) => {
    const halfFov = THREE.MathUtils.degToRad(state.camera.fov / 2);
    const aspect = state.size.width / Math.max(1, state.size.height);
    const z = Math.max(7, 3.6 / (Math.tan(halfFov) * aspect));
    target.set(state.pointer.x * 0.8, state.pointer.y * 0.5, z);
    state.camera.position.lerp(target, 0.04);
    state.camera.lookAt(0, 0, 0);
  });
  return null;
}

const isSmallScreen = () => window.matchMedia('(max-width: 768px)').matches;

export default function HeroScene({ onShapeChange }) {
  // Quality tier: drops particles, resolution and post-processing on weak devices.
  const [tier, setTier] = useState(() => (isSmallScreen() ? 1 : 2));
  const count = tier === 2 ? COUNT : tier === 1 ? 3800 : 2200;

  return (
    <Canvas
      camera={{ position: [0, 0, 7], fov: 45 }}
      dpr={tier === 2 ? [1, 1.75] : 1}
      gl={{ antialias: false, alpha: true, powerPreference: 'high-performance' }}
      style={{ width: '100%', height: '100%' }}
    >
      <PerformanceMonitor onDecline={() => setTier((t) => Math.max(0, t - 1))} flipflops={2} />
      <Particles count={count} onShapeChange={onShapeChange} />
      <Rings />
      <Sparkles count={tier ? 60 : 25} scale={[9, 6, 6]} size={2} speed={0.3} color="#5eead4" opacity={0.6} />
      <CameraRig />
      {tier > 0 && (
        <EffectComposer multisampling={0}>
          <Bloom mipmapBlur luminanceThreshold={0.28} luminanceSmoothing={0.3} intensity={0.85} radius={0.65} />
          <ChromaticAberration blendFunction={BlendFunction.NORMAL} offset={[0.0007, 0.0005]} />
          <Noise premultiply blendFunction={BlendFunction.SOFT_LIGHT} opacity={0.35} />
        </EffectComposer>
      )}
    </Canvas>
  );
}
