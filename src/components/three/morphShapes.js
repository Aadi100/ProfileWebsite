// Procedural point clouds the hero particles morph between. Each returns Float32Array(count * 3).

const rand = (a, b) => a + Math.random() * (b - a);

/** Systems core: a fibonacci shell with a sprinkle of interior points. */
export function coreShape(count) {
  const out = new Float32Array(count * 3);
  const golden = Math.PI * (3 - Math.sqrt(5));
  for (let i = 0; i < count; i++) {
    const inner = Math.random() < 0.28;
    const y = 1 - (i / (count - 1)) * 2;
    const rad = Math.sqrt(1 - y * y);
    const t = golden * i;
    const r = inner ? rand(0.3, 1.4) : 1.75 + rand(-0.05, 0.05);
    out.set([Math.cos(t) * rad * r, y * r, Math.sin(t) * rad * r], i * 3);
  }
  return out;
}

/** IoT hardware: circuit traces (Manhattan routes) between chips, on a tilted board. */
export function circuitShape(count) {
  const out = new Float32Array(count * 3);
  const W = 4.2, H = 3;
  const chips = [
    [-1.2, 0.5, 0.9, 0.7],
    [1.1, -0.4, 1.1, 0.8],
    [0.1, 1.05, 0.6, 0.45],
    [-0.6, -0.95, 0.7, 0.5]
  ];
  const step = 0.3;
  const traces = Array.from({ length: 46 }, () => {
    const sx = Math.round(rand(-W / 2, W / 2) / step) * step;
    const sy = Math.round(rand(-H / 2, H / 2) / step) * step;
    const ex = Math.round(rand(-W / 2, W / 2) / step) * step;
    const ey = Math.round(rand(-H / 2, H / 2) / step) * step;
    return [sx, sy, ex, ey];
  });
  const tilt = -0.55;
  const ct = Math.cos(tilt), st = Math.sin(tilt);
  for (let i = 0; i < count; i++) {
    let x, y;
    const pick = Math.random();
    if (pick < 0.3) {
      // Chip outline
      const [cx, cy, w, h] = chips[i % chips.length];
      const per = Math.random() * 2 * (w + h);
      if (per < w) { x = cx - w / 2 + per; y = cy - h / 2; }
      else if (per < w + h) { x = cx + w / 2; y = cy - h / 2 + (per - w); }
      else if (per < 2 * w + h) { x = cx + w / 2 - (per - w - h); y = cy + h / 2; }
      else { x = cx - w / 2; y = cy + h / 2 - (per - 2 * w - h); }
    } else if (pick < 0.38) {
      // Via pads at trace ends
      const [sx, sy] = traces[i % traces.length];
      const a = Math.random() * Math.PI * 2;
      x = sx + Math.cos(a) * 0.05; y = sy + Math.sin(a) * 0.05;
    } else {
      // L-shaped trace
      const [sx, sy, ex, ey] = traces[i % traces.length];
      const lx = Math.abs(ex - sx), ly = Math.abs(ey - sy);
      const d = Math.random() * (lx + ly);
      if (d < lx) { x = sx + Math.sign(ex - sx) * d; y = sy; }
      else { x = ex; y = sy + Math.sign(ey - sy) * (d - lx); }
    }
    const z = rand(-0.02, 0.02);
    out.set([x, y * ct - z * st, y * st + z * ct], i * 3);
  }
  return out;
}

/** Biometrics: fingerprint ridges on a gently domed surface. */
export function fingerprintShape(count) {
  const out = new Float32Array(count * 3);
  const rings = 20;
  for (let i = 0; i < count; i++) {
    const k = i % rings;
    const a = 0.12 + k * 0.085;
    const b = a * 1.32;
    let th = Math.random() * Math.PI * 2;
    // Open the lower loops for a realistic whorl/loop pattern
    if (k > 12 && th > 4.2 && th < 5.2) th += 1.1;
    const wobble = 0.035 * Math.sin(th * 5 + k * 0.7) + 0.02 * Math.sin(th * 11 - k);
    const x = Math.cos(th) * (a + wobble);
    const y = Math.sin(th) * (b + wobble) + 0.1;
    const z = 0.35 - 0.16 * (x * x + y * y);
    out.set([x, y, z], i * 3);
  }
  return out;
}

/** Applied AI: a layered neural network, nodes plus weighted edges. */
export function neuralShape(count) {
  const out = new Float32Array(count * 3);
  const layers = [4, 6, 7, 6, 3];
  const xs = layers.map((_, i) => -2.1 + (i * 4.2) / (layers.length - 1));
  const nodes = layers.map((n, li) =>
    Array.from({ length: n }, (_, j) => [xs[li], (j - (n - 1) / 2) * 0.55, rand(-0.35, 0.35)])
  );
  for (let i = 0; i < count; i++) {
    if (Math.random() < 0.3) {
      const layer = nodes[i % nodes.length];
      const [nx, ny, nz] = layer[Math.floor(Math.random() * layer.length)];
      const u = Math.random() * Math.PI * 2, v = Math.acos(rand(-1, 1)), r = Math.cbrt(Math.random()) * 0.09;
      out.set([nx + r * Math.sin(v) * Math.cos(u), ny + r * Math.sin(v) * Math.sin(u), nz + r * Math.cos(v)], i * 3);
    } else {
      const li = Math.floor(Math.random() * (layers.length - 1));
      const a = nodes[li][Math.floor(Math.random() * nodes[li].length)];
      const b = nodes[li + 1][Math.floor(Math.random() * nodes[li + 1].length)];
      const t = Math.random();
      out.set([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t], i * 3);
    }
  }
  return out;
}

export const SHAPES = [
  { key: 'core', label: 'Systems Core', build: coreShape },
  { key: 'circuit', label: 'IoT Hardware', build: circuitShape },
  { key: 'fingerprint', label: 'Biometric Identity', build: fingerprintShape },
  { key: 'neural', label: 'Applied AI', build: neuralShape }
];
