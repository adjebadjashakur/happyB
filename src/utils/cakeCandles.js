/**
 * Configuration unique des 20 bougies du gâteau :
 * - 18 petites bougies (6 sur l'anneau intérieur r=0.42, 12 sur l'anneau extérieur r=0.58)
 * - 2 grandes bougies dorées « 2 » et « 0 » au centre
 * Total = 20 flammes interactives.
 *
 * Les mêmes positions servent :
 * 1) à la scène Three.js (corps des bougies + flammes + fumée) ;
 * 2) au calque interactif placé sur le PNG détouré gateau.png (même caméra perspective).
 */

/**
 * Caméra unique partagée par la scène 3D, le PNG détouré (gateau.png, 800×1000)
 * et le calque HTML de flammes. Le cadre de la scène est en ratio 4:5 (aspect = W/H = 0.8).
 */
export const CAKE_CAMERA = {
  position: [0.0, 8.5, 10.5],
  target: [0.0, 1.45, 0.0],
  fovDeg: 30.0,
  aspect: 0.8,
};

export const CAKE_TOP_Y = 3.1;

const rawCandles = [];

for (let i = 0; i < 6; i += 1) {
  const a = ((30 + i * 60) * Math.PI) / 180;
  rawCandles.push({
    id: `candle-${rawCandles.length + 1}`,
    kind: 'slim',
    x: Math.cos(a) * 0.42,
    z: Math.sin(a) * 0.42,
    height: 0.44,
    variant: i % 2,
  });
}

for (let i = 0; i < 12; i += 1) {
  const a = ((15 + i * 30) * Math.PI) / 180;
  rawCandles.push({
    id: `candle-${rawCandles.length + 1}`,
    kind: 'slim',
    x: Math.cos(a) * 0.58,
    z: Math.sin(a) * 0.58,
    height: 0.44,
    variant: (i + 1) % 2,
  });
}

rawCandles.push({ id: 'num-2', kind: 'num2', x: -0.25, z: 0.0, height: 0.76, variant: 0, label: '2' });
rawCandles.push({ id: 'num-0', kind: 'num0', x: 0.25, z: 0.0, height: 0.76, variant: 0, label: '0' });

export const CANDLES = rawCandles.map((c, index) => {
  let wickTopY;
  if (c.kind === 'slim') wickTopY = CAKE_TOP_Y + c.height + 0.036;
  else if (c.kind === 'num2') wickTopY = CAKE_TOP_Y + 0.7625;
  else wickTopY = CAKE_TOP_Y + 0.7525;

  const flameY = wickTopY + 0.055; // centre de la flamme juste au-dessus de la mèche

  return {
    ...c,
    index,
    number: index + 1,
    baseY: CAKE_TOP_Y,
    wickTopY,
    flameY,
  };
});

export const NUM_2_POINTS = [
  [-0.1, 0.54],
  [-0.07, 0.66],
  [0.0, 0.71],
  [0.08, 0.68],
  [0.11, 0.58],
  [0.06, 0.46],
  [-0.11, 0.06],
  [-0.11, 0.02],
  [0.12, 0.02],
];

/** Projection d'un point 3D vers (x%, y%) dans le cadre CAKE_CAMERA.aspect (4:5). */
export function projectCakePoint(x, y, z) {
  const [px, py, pz] = CAKE_CAMERA.position;
  const [tx, ty, tz] = CAKE_CAMERA.target;

  let fx = tx - px;
  let fy = ty - py;
  let fz = tz - pz;
  const fl = Math.hypot(fx, fy, fz);
  fx /= fl;
  fy /= fl;
  fz /= fl;

  // right = normalize(cross(forward, (0,1,0))) = normalize((-fz, 0, fx))
  let rx = -fz;
  let rz = fx;
  const rl = Math.hypot(rx, rz);
  rx /= rl;
  rz /= rl;
  const ry = 0;

  // camera up = cross(right, forward)
  const ux = ry * fz - rz * fy;
  const uy = rz * fx - rx * fz;
  const uz = rx * fy - ry * fx;

  const dx = x - px;
  const dy = y - py;
  const dz = z - pz;

  const xc = dx * rx + dy * ry + dz * rz;
  const yc = dx * ux + dy * uy + dz * uz;
  const zc = dx * fx + dy * fy + dz * fz;

  const t = Math.tan((CAKE_CAMERA.fovDeg * Math.PI) / 360);
  const aspect = CAKE_CAMERA.aspect || 1;
  const ndcX = xc / (zc * t * aspect);
  const ndcY = yc / (zc * t);

  return {
    xPct: (ndcX + 1) * 50,
    yPct: (1 - ndcY) * 50,
    depth: zc,
  };
}

/** Points d'ancrage pour le calque HTML : bas de la flamme posé sur le haut de la mèche. */
export const CANDLES_OVERLAY = CANDLES.map((c) => {
  const base = projectCakePoint(c.x, c.wickTopY, c.z);
  const tip = projectCakePoint(c.x, c.wickTopY + 0.14, c.z);
  return {
    ...c,
    xPct: base.xPct,
    yPct: base.yPct,
    flameHeightPct: base.yPct - tip.yPct,
    depth: base.depth,
  };
}).sort((a, b) => b.depth - a.depth); // du plus éloigné au plus proche
