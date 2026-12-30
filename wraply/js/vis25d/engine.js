// ============================================================================
// Wraply — Shared 2.5D Isometric Z-Buffer Engine & 3D Primitive Builders
// Zero external dependencies. Reusable Z-buffer for silky 60fps animations.
// ============================================================================

import { fmtLen } from '../data.js';

export const W = 680;
export const H = 440;

export const MAT_BG = '#f3e8d7';
export const MAT_GRID = '#e8dbc8';
export const INK = '#3b2e25';
export const INK_MUTED = '#68594e';
export const ACCENT = '#c8623e';
export const GOLD = '#d9a441';

export const COLORS = {
  MAT_BG,
  MAT_GRID,
  INK,
  INK_MUTED,
  ACCENT,
  GOLD,
  KRAFT_RGB: [210, 168, 119],
  CREAM_RGB: [251, 244, 231],
  GIFT_RGB: [224, 194, 160],
  SOFT_RGB: [204, 157, 110],
  TAPE_RGB: [247, 230, 173],
  EDGE_BOX: 'rgba(118, 84, 52, 0.55)',
  CREASE: 'rgba(130, 88, 48, 0.72)',
  PERIMETER: '#845930',
  TAPE_FILL: 'rgba(247, 230, 173, 0.94)',
  TAPE_STROKE: '#c7a44d'
};

// Key light direction for isometric shading
const LIGHT_X = -0.42;
const LIGHT_Y = 0.34;
const LIGHT_Z = 0.84;

// Single module-scoped Z-buffer reused across frames (avoids ~1.2 MB alloc/frame)
const sharedZBuf = new Float32Array(W * H);

// ============================================================================
// 3D Vector & Animation Helpers
// ============================================================================
export const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
export const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
export const mul = (a, s) => [a[0] * s, a[1] * s, a[2] * s];
export const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
export const cross = (a, b) => [
  a[1] * b[2] - a[2] * b[1],
  a[2] * b[0] - a[0] * b[2],
  a[0] * b[1] - a[1] * b[0]
];
export const len = (a) => Math.hypot(a[0], a[1], a[2]) || 1e-9;
export const norm = (a) => mul(a, 1 / len(a));

export function clamp01(t) {
  return Math.max(0, Math.min(1, t));
}

export function ease(t) {
  const x = clamp01(t);
  return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
}

export function phase(t, a, b) {
  if (b <= a) return t >= b ? 1 : 0;
  return ease(clamp01((t - a) / (b - a)));
}

export function lerp(a, b, t) {
  return a + (b - a) * t;
}

export function lerp3(a, b, t) {
  return [
    a[0] + (b[0] - a[0]) * t,
    a[1] + (b[1] - a[1]) * t,
    a[2] + (b[2] - a[2]) * t
  ];
}

// Rotate point P around axis (origin O, unit direction U) by angle theta (right-hand rule)
export function rotateAroundAxis(P, O, U, theta) {
  if (Math.abs(theta) < 1e-9) return [P[0], P[1], P[2]];
  const v = sub(P, O);
  const c = Math.cos(theta);
  const s = Math.sin(theta);
  const uDotV = dot(U, v);
  const uCrossV = cross(U, v);
  return [
    O[0] + v[0] * c + uCrossV[0] * s + U[0] * uDotV * (1 - c),
    O[1] + v[1] * c + uCrossV[1] * s + U[1] * uDotV * (1 - c),
    O[2] + v[2] * c + uCrossV[2] * s + U[2] * uDotV * (1 - c)
  ];
}

export function fmtNum(cm, unit) {
  return fmtLen(cm, unit).replace(/\s*(cm|in)$/, '');
}

export function fmtDims(shapeId, dims, unit = 'cm') {
  if (shapeId === 'sphere') {
    return `Ø ${fmtLen(dims.d, unit)}`;
  }
  if (shapeId === 'cylinder') {
    return `Ø ${fmtNum(dims.d, unit)} × ${fmtLen(dims.h, unit)}`;
  }
  return `${fmtNum(dims.l, unit)} × ${fmtNum(dims.w, unit)} × ${fmtLen(dims.h, unit)}`;
}

// ============================================================================
// Orthographic Isometric Projector
// ============================================================================
export function makeOrthoProjector(spanX, spanY, opts = {}) {
  const yawDeg = opts.yawDeg ?? (opts.yaw !== undefined ? null : 32);
  const pitchDeg = opts.pitchDeg ?? (opts.pitch !== undefined ? null : 38);
  const yaw = opts.yaw !== undefined ? opts.yaw : (yawDeg * Math.PI) / 180;
  const pitch = opts.pitch !== undefined ? opts.pitch : (pitchDeg * Math.PI) / 180;
  const cyRatio = opts.cyRatio ?? 0.55;
  const cxRatio = opts.cxRatio ?? 0.5;
  const padX = opts.padX ?? opts.padding ?? 0.86;
  const padY = opts.padY ?? opts.padding ?? 0.82;
  const centerX = opts.centerX ?? 0;
  const centerY = opts.centerY ?? 0;
  const centerZ = opts.centerZ ?? 0;

  const cosY = Math.cos(yaw);
  const sinY = Math.sin(yaw);
  const cosP = Math.cos(pitch);
  const sinP = Math.sin(pitch);

  const safeSpanX = Math.max(1, spanX);
  const safeSpanY = Math.max(1, spanY);
  const scale = Math.min((W * padX) / safeSpanX, (H * padY) / safeSpanY);
  const cx = W * cxRatio;
  const cy = H * cyRatio;

  const proj = (p) => {
    const x = p[0] - centerX;
    const y = p[1] - centerY;
    const z = p[2] - centerZ;
    const rx = x * cosY - y * sinY;
    const ry = x * sinY + y * cosY;
    return {
      x: cx + rx * scale,
      y: cy + (ry * sinP - z * cosP) * scale,
      // Smaller z = closer to camera (for Z-buffer)
      z: -(ry * cosP + z * sinP)
    };
  };
  proj.scale = scale;
  return proj;
}

// ============================================================================
// Reusable 3D Solid Primitive Builders
// ============================================================================

/**
 * Axis-aligned 3D rectangular box centered in X/Y on [0,0], resting at z = offsetZ.
 * Optional transformPt(p) applies rotation/translation to all vertices.
 */
export function makeBoxSolid(sizeX, sizeY, sizeZ, offsetZ = 0, transformPt = null) {
  const hx = sizeX / 2;
  const hy = sizeY / 2;
  const z0 = offsetZ;
  const z1 = offsetZ + sizeZ;
  const xf = transformPt || ((p) => p);

  const rawFaces = [
    // Top (+Z)
    { pts: [[-hx, -hy, z1], [hx, -hy, z1], [hx, hy, z1], [-hx, hy, z1]], color: [236, 217, 194] },
    // Front (+Y)
    { pts: [[-hx, hy, z0], [hx, hy, z0], [hx, hy, z1], [-hx, hy, z1]], color: [216, 186, 152] },
    // Right (+X)
    { pts: [[hx, hy, z0], [hx, -hy, z0], [hx, -hy, z1], [hx, hy, z1]], color: [199, 166, 128] },
    // Left (-X)
    { pts: [[-hx, -hy, z0], [-hx, hy, z0], [-hx, hy, z1], [-hx, -hy, z1]], color: [193, 159, 122] },
    // Back (-Y)
    { pts: [[hx, -hy, z0], [-hx, -hy, z0], [-hx, -hy, z1], [hx, -hy, z1]], color: [190, 155, 118] },
    // Bottom (-Z)
    { pts: [[-hx, hy, z0], [hx, hy, z0], [hx, -hy, z0], [-hx, -hy, z0]], color: [184, 150, 114] }
  ];

  const faces = rawFaces.map((f) => ({
    pts: f.pts.map(xf),
    color: f.color,
    zBias: 0.28
  }));

  const rawEdges = [
    [[-hx, hy, z0], [hx, hy, z0]],
    [[hx, hy, z0], [hx, -hy, z0]],
    [[hx, -hy, z0], [-hx, -hy, z0]],
    [[-hx, -hy, z0], [-hx, hy, z0]],
    [[-hx, hy, z1], [hx, hy, z1]],
    [[hx, hy, z1], [hx, -hy, z1]],
    [[hx, -hy, z1], [-hx, -hy, z1]],
    [[-hx, -hy, z1], [-hx, hy, z1]],
    [[-hx, hy, z0], [-hx, hy, z1]],
    [[hx, hy, z0], [hx, hy, z1]],
    [[hx, -hy, z0], [hx, -hy, z1]],
    [[-hx, -hy, z0], [-hx, -hy, z1]]
  ];
  const edges = rawEdges.map(([a, b]) => [xf(a), xf(b)]);

  const footprint = [
    [-hx, -hy, z0],
    [hx, -hy, z0],
    [hx, hy, z0],
    [-hx, hy, z0]
  ].map(xf);

  return { faces, edges, footprint };
}

/**
 * Faceted 3D cylinder along 'x' (horizontal) or 'z' (vertical).
 * For axis='x', centered at `center` (typically [0, yC, r]).
 * For axis='z', centered horizontally at `center[0..1]` with bottom at `center[2]`.
 */
export function makeCylinderSolid(
  r,
  length,
  axis = 'x',
  segs = 22,
  opts = {}
) {
  const center = opts.center || (axis === 'x' ? [0, 0, r] : [0, 0, 0]);
  const rollAngle = opts.rollAngle || 0;
  const baseRgb = opts.baseRgb || COLORS.GIFT_RGB;
  const zBias = opts.zBias ?? 0.28;
  const includeCaps = opts.includeCaps !== false;

  const faces = [];
  const edges = [];
  const ringA = [];
  const ringB = [];

  for (let i = 0; i < segs; i++) {
    const a = (i / segs) * Math.PI * 2 + rollAngle;
    const ca = Math.cos(a);
    const sa = Math.sin(a);
    if (axis === 'x') {
      ringA.push([center[0] - length / 2, center[1] + r * ca, center[2] + r * sa]);
      ringB.push([center[0] + length / 2, center[1] + r * ca, center[2] + r * sa]);
    } else {
      ringA.push([center[0] + r * ca, center[1] + r * sa, center[2]]);
      ringB.push([center[0] + r * ca, center[1] + r * sa, center[2] + length]);
    }
  }

  for (let i = 0; i < segs; i++) {
    const ni = (i + 1) % segs;
    const aMid = ((i + 0.5) / segs) * Math.PI * 2 + rollAngle;
    const normal =
      axis === 'x'
        ? [0, Math.cos(aMid), Math.sin(aMid)]
        : [Math.cos(aMid), Math.sin(aMid), 0];

    faces.push({
      pts: [ringA[i], ringB[i], ringB[ni], ringA[ni]],
      baseRgb,
      normal,
      zBias
    });

    edges.push([ringA[i], ringA[ni]]);
    edges.push([ringB[i], ringB[ni]]);
  }

  if (includeCaps) {
    const capCenterA =
      axis === 'x'
        ? [center[0] - length / 2, center[1], center[2]]
        : [center[0], center[1], center[2]];
    const capCenterB =
      axis === 'x'
        ? [center[0] + length / 2, center[1], center[2]]
        : [center[0], center[1], center[2] + length];
    const normA = axis === 'x' ? [-1, 0, 0] : [0, 0, -1];
    const normB = axis === 'x' ? [1, 0, 0] : [0, 0, 1];

    for (let i = 0; i < segs; i++) {
      const ni = (i + 1) % segs;
      faces.push({
        pts: [capCenterA, ringA[ni], ringA[i]],
        baseRgb,
        normal: normA,
        tint: 1.03,
        zBias
      });
      faces.push({
        pts: [capCenterB, ringB[i], ringB[ni]],
        baseRgb,
        normal: normB,
        tint: 1.04,
        zBias
      });
    }
  }

  // Grounded shadow footprint
  let footprint;
  if (axis === 'x') {
    const hx = length / 2;
    const hy = r * 0.85;
    footprint = [
      [center[0] - hx, center[1] - hy, 0],
      [center[0] + hx, center[1] - hy, 0],
      [center[0] + hx, center[1] + hy, 0],
      [center[0] - hx, center[1] + hy, 0]
    ];
  } else {
    footprint = ringA.map((p) => [p[0], p[1], 0]);
  }

  return { faces, edges, footprint };
}

/**
 * Faceted 3D sphere resting at z = 0 by default (center = [0, 0, r]).
 */
export function makeSphereSolid(r, lat = 8, lon = 14, opts = {}) {
  const center = opts.center || [0, 0, r];
  const baseRgb = opts.baseRgb || COLORS.GIFT_RGB;
  const zBias = opts.zBias ?? 0.28;

  const faces = [];
  const edges = [];

  const pt = (iLat, iLon) => {
    const phi = (iLat / lat) * Math.PI; // 0 (bottom) .. pi (top)
    const theta = (iLon / lon) * Math.PI * 2;
    const sp = Math.sin(phi);
    const cp = Math.cos(phi);
    return [
      center[0] + r * sp * Math.cos(theta),
      center[1] + r * sp * Math.sin(theta),
      center[2] - r * cp
    ];
  };

  for (let i = 0; i < lat; i++) {
    for (let j = 0; j < lon; j++) {
      const nj = (j + 1) % lon;
      const p00 = pt(i, j);
      const p01 = pt(i, nj);
      const p11 = pt(i + 1, nj);
      const p10 = pt(i + 1, j);

      const phiMid = ((i + 0.5) / lat) * Math.PI;
      const thetaMid = ((j + 0.5) / lon) * Math.PI * 2;
      const normal = [
        Math.sin(phiMid) * Math.cos(thetaMid),
        Math.sin(phiMid) * Math.sin(thetaMid),
        -Math.cos(phiMid)
      ];

      if (i === 0) {
        faces.push({ pts: [p00, p10, p11], baseRgb, normal, zBias });
      } else if (i === lat - 1) {
        faces.push({ pts: [p00, p10, p01], baseRgb, normal, zBias });
      } else {
        faces.push({ pts: [p00, p10, p11, p01], baseRgb, normal, zBias });
      }
    }
  }

  // Subtle equator ring for visual depth cue
  const eqLat = Math.round(lat / 2);
  for (let j = 0; j < lon; j++) {
    edges.push([pt(eqLat, j), pt(eqLat, (j + 1) % lon)]);
  }

  const footprint = [];
  for (let j = 0; j < 14; j++) {
    const a = (j / 14) * Math.PI * 2;
    footprint.push([center[0] + r * 0.72 * Math.cos(a), center[1] + r * 0.72 * Math.sin(a), 0]);
  }

  return { faces, edges, footprint };
}

/**
 * Plump rounded soft-gift bundle (plushie / folded sweater pillow shape).
 * Centered at `center` (defaults to [0, 0, sizeZ / 2]).
 */
export function makeSoftBundleSolid(sizeX, sizeY, sizeZ, opts = {}) {
  const center = opts.center || [0, 0, sizeZ / 2];
  const baseRgb = opts.baseRgb || COLORS.SOFT_RGB;
  const zBias = opts.zBias ?? 0.24;
  const lat = 7;
  const lon = 12;

  const rx = sizeX / 2;
  const ry = sizeY / 2;
  const rz = sizeZ / 2;
  // Soft superellipsoid power (< 1 makes plush rounded pillow corners)
  const spow = (v, p) => Math.sign(v) * Math.pow(Math.abs(v), p);

  const pt = (iLat, iLon) => {
    const phi = (iLat / lat) * Math.PI;
    const theta = (iLon / lon) * Math.PI * 2;
    const sp = Math.sin(phi);
    const cp = Math.cos(phi);
    const nx = sp * Math.cos(theta);
    const ny = sp * Math.sin(theta);
    const nz = -cp;
    // Slight plush pinch near waist for an endearing soft-bundle silhouette
    const waist = 1 + 0.06 * Math.cos(2 * phi);
    return [
      center[0] + rx * spow(nx, 0.82) * waist,
      center[1] + ry * spow(ny, 0.82) * waist,
      center[2] + rz * spow(nz, 0.84)
    ];
  };

  const faces = [];
  const edges = [];

  for (let i = 0; i < lat; i++) {
    for (let j = 0; j < lon; j++) {
      const nj = (j + 1) % lon;
      const p00 = pt(i, j);
      const p01 = pt(i, nj);
      const p11 = pt(i + 1, nj);
      const p10 = pt(i + 1, j);

      const phiMid = ((i + 0.5) / lat) * Math.PI;
      const thetaMid = ((j + 0.5) / lon) * Math.PI * 2;
      const normal = norm([
        (Math.sin(phiMid) * Math.cos(thetaMid)) / Math.max(rx, 1),
        (Math.sin(phiMid) * Math.sin(thetaMid)) / Math.max(ry, 1),
        -Math.cos(phiMid) / Math.max(rz, 1)
      ]);

      if (i === 0) {
        faces.push({ pts: [p00, p10, p11], baseRgb, normal, zBias });
      } else if (i === lat - 1) {
        faces.push({ pts: [p00, p10, p01], baseRgb, normal, zBias });
      } else {
        faces.push({ pts: [p00, p10, p11, p01], baseRgb, normal, zBias });
      }
    }
  }

  // Soft decorative tie-band/seam around middle
  const midLat = Math.floor(lat / 2);
  for (let j = 0; j < lon; j++) {
    edges.push([pt(midLat, j), pt(midLat, (j + 1) % lon)]);
  }

  return { faces, edges };
}

// ============================================================================
// Core 2.5D Isometric Scene Renderer
// ============================================================================
function drawCuttingMat(ctx) {
  ctx.fillStyle = MAT_BG;
  ctx.fillRect(0, 0, W, H);

  ctx.beginPath();
  for (let x = 0; x < W; x += 24) {
    ctx.moveTo(x + 0.5, 0);
    ctx.lineTo(x + 0.5, H);
  }
  for (let y = 0; y < H; y += 24) {
    ctx.moveTo(0, y + 0.5);
    ctx.lineTo(W, y + 0.5);
  }
  ctx.strokeStyle = MAT_GRID;
  ctx.lineWidth = 1;
  ctx.stroke();
}

function drawSoftPolygonShadow(ctx, pts2, offsetX, offsetY, blur, alpha) {
  if (!pts2 || pts2.length < 3) return;
  ctx.save();
  ctx.shadowColor = `rgba(68, 46, 28, ${alpha})`;
  ctx.shadowBlur = blur;
  ctx.shadowOffsetX = offsetX;
  ctx.shadowOffsetY = offsetY;
  ctx.fillStyle = `rgba(68, 46, 28, ${alpha * 0.55})`;
  ctx.beginPath();
  ctx.moveTo(pts2[0].x, pts2[0].y);
  for (let i = 1; i < pts2.length; i++) {
    ctx.lineTo(pts2[i].x, pts2[i].y);
  }
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function createRasterizer(data, zbuf) {
  return (p0, p1, p2, r, g, b, zBias = 0) => {
    const minX = Math.max(0, Math.floor(Math.min(p0.x, p1.x, p2.x)));
    const maxX = Math.min(W - 1, Math.ceil(Math.max(p0.x, p1.x, p2.x)));
    const minY = Math.max(0, Math.floor(Math.min(p0.y, p1.y, p2.y)));
    const maxY = Math.min(H - 1, Math.ceil(Math.max(p0.y, p1.y, p2.y)));
    const area = (p1.x - p0.x) * (p2.y - p0.y) - (p1.y - p0.y) * (p2.x - p0.x);
    if (Math.abs(area) < 1e-4) return;
    const invA = 1 / area;

    for (let py = minY; py <= maxY; py++) {
      for (let px = minX; px <= maxX; px++) {
        const cx = px + 0.5;
        const cy = py + 0.5;
        const w0 = ((p1.x - cx) * (p2.y - cy) - (p1.y - cy) * (p2.x - cx)) * invA;
        const w1 = ((p2.x - cx) * (p0.y - cy) - (p2.y - cy) * (p0.x - cx)) * invA;
        const w2 = 1 - w0 - w1;
        if (w0 >= -1e-4 && w1 >= -1e-4 && w2 >= -1e-4) {
          const z = w0 * p0.z + w1 * p1.z + w2 * p2.z + zBias;
          const pidx = py * W + px;
          if (z < zbuf[pidx]) {
            zbuf[pidx] = z;
            const o = pidx * 4;
            data[o] = r;
            data[o + 1] = g;
            data[o + 2] = b;
            data[o + 3] = 255;
          }
        }
      }
    }
  };
}

function makeVisibleSegDrawer(ctx, proj, zbuf) {
  return (p3a, p3b, color, lineWidth, zTol = 0.14, samples = 24) => {
    ctx.strokeStyle = color;
    ctx.lineWidth = lineWidth;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    let drawing = false;
    ctx.beginPath();
    for (let s = 0; s <= samples; s++) {
      const f = s / samples;
      const p = proj([
        p3a[0] + (p3b[0] - p3a[0]) * f,
        p3a[1] + (p3b[1] - p3a[1]) * f,
        p3a[2] + (p3b[2] - p3a[2]) * f
      ]);
      const px = Math.round(p.x);
      const py = Math.round(p.y);
      const visible =
        px >= 0 && px < W && py >= 0 && py < H && p.z <= zbuf[py * W + px] + zTol;
      if (visible) {
        if (!drawing) {
          ctx.moveTo(p.x, p.y);
          drawing = true;
        } else {
          ctx.lineTo(p.x, p.y);
        }
      } else {
        drawing = false;
      }
    }
    ctx.stroke();
  };
}

function computePolygonTriNormal(pts3, pts2) {
  let bestArea2 = -1;
  let bestK = 1;
  for (let k = 1; k < pts3.length - 1; k++) {
    const a2 = Math.abs(
      (pts2[k].x - pts2[0].x) * (pts2[k + 1].y - pts2[0].y) -
      (pts2[k].y - pts2[0].y) * (pts2[k + 1].x - pts2[0].x)
    );
    if (a2 > bestArea2) {
      bestArea2 = a2;
      bestK = k;
    }
  }
  const a = pts3[0];
  const b = pts3[bestK];
  const c = pts3[bestK + 1];
  const ux = b[0] - a[0];
  const uy = b[1] - a[1];
  const uz = b[2] - a[2];
  const vx = c[0] - a[0];
  const vy = c[1] - a[1];
  const vz = c[2] - a[2];
  let nx = uy * vz - uz * vy;
  let ny = uz * vx - ux * vz;
  let nz = ux * vy - uy * vx;
  const nLen = Math.hypot(nx, ny, nz) || 1;
  nx /= nLen;
  ny /= nLen;
  nz /= nLen;

  const cross2D =
    (pts2[bestK].x - pts2[0].x) * (pts2[bestK + 1].y - pts2[0].y) -
    (pts2[bestK].y - pts2[0].y) * (pts2[bestK + 1].x - pts2[0].x);

  return { nx, ny, nz, cross2D };
}

function drawConfetti(ctx) {
  ctx.save();
  ctx.fillStyle = ACCENT;
  ctx.globalAlpha = 0.74;
  const dots = [
    [136, 98, 6.5],
    [548, 108, 7.5],
    [156, 294, 5.5],
    [526, 286, 5.5]
  ];
  for (const [cx, cy, rad] of dots) {
    ctx.beginPath();
    ctx.arc(cx, cy, rad, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.fillStyle = GOLD;
  ctx.globalAlpha = 0.84;
  const squares = [
    [182, 72, 11, (25 * Math.PI) / 180],
    [492, 78, 11, (-20 * Math.PI) / 180],
    [562, 198, 8.5, (18 * Math.PI) / 180],
    [118, 194, 8.5, (-28 * Math.PI) / 180]
  ];
  for (const [cx, cy, size, rot] of squares) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(rot);
    ctx.beginPath();
    ctx.roundRect(-size / 2, -size / 2, size, size, 2.5);
    ctx.fill();
    ctx.restore();
  }
  ctx.restore();
}

function drawDimensionPill(ctx, text) {
  if (!text) return;
  ctx.save();
  ctx.font = '700 11.5px "Segoe UI", -apple-system, BlinkMacSystemFont, sans-serif';
  const pillW = Math.max(120, Math.ceil(ctx.measureText(text).width) + 28);
  const pillX = 18;
  const pillY = H - 36;
  const pillH = 24;

  ctx.beginPath();
  ctx.roundRect(pillX, pillY, pillW, pillH, 12);
  ctx.fillStyle = '#fffdf9';
  ctx.fill();
  ctx.strokeStyle = 'rgba(120, 92, 66, 0.22)';
  ctx.lineWidth = 1;
  ctx.stroke();

  ctx.fillStyle = INK;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, pillX + pillW / 2, pillY + pillH / 2);
  ctx.restore();
}

function drawTapeStrip(ctx, proj, zbuf, tape) {
  if (tape.pts && tape.pts.length >= 3) {
    // 3D quad tape strip (drawn with stroke after optional center depth test)
    const pts2 = tape.pts.map(proj);
    if (tape.depthTest) {
      let cx = 0;
      let cy = 0;
      let cz = 0;
      for (const p of pts2) {
        cx += p.x;
        cy += p.y;
        cz += p.z;
      }
      cx /= pts2.length;
      cy /= pts2.length;
      cz /= pts2.length;
      const px = Math.round(cx);
      const py = Math.round(cy);
      const zTol = tape.zTol ?? 0.65;
      if (px >= 0 && px < W && py >= 0 && py < H && cz > zbuf[py * W + px] + zTol) {
        return;
      }
    }
    ctx.save();
    ctx.fillStyle = COLORS.TAPE_FILL;
    ctx.strokeStyle = COLORS.TAPE_STROKE;
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.moveTo(pts2[0].x, pts2[0].y);
    for (let i = 1; i < pts2.length; i++) {
      ctx.lineTo(pts2[i].x, pts2[i].y);
    }
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();
    return;
  }

  const pos = tape.pos;
  if (!pos) return;
  const p = proj(pos);
  if (tape.depthTest) {
    const px = Math.round(p.x);
    const py = Math.round(p.y);
    const zTol = tape.zTol ?? 0.65;
    if (px >= 0 && px < W && py >= 0 && py < H && p.z > zbuf[py * W + px] + zTol) {
      return;
    }
  }

  let angle = tape.angle ?? -0.46;
  if (tape.tangent) {
    const p2 = proj(add(pos, tape.tangent));
    angle = Math.atan2(p2.y - p.y, p2.x - p.x);
  }
  const tw = tape.w ?? 40;
  const th = tape.h ?? 15;

  ctx.save();
  ctx.translate(p.x, p.y);
  ctx.rotate(angle);
  ctx.fillStyle = COLORS.TAPE_FILL;
  ctx.strokeStyle = COLORS.TAPE_STROKE;
  ctx.lineWidth = 1.4;
  ctx.fillRect(-tw / 2, -th / 2, tw, th);
  ctx.strokeRect(-tw / 2, -th / 2, tw, th);
  ctx.restore();
}

export function renderScene25D(canvas, proj, scene) {
  if (!canvas) return;
  if (canvas.width !== W || canvas.height !== H) {
    canvas.width = W;
    canvas.height = H;
  }
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  // 1. Cutting-mat background
  drawCuttingMat(ctx);

  // 2. Soft grounded polygon shadows
  if (scene.autoFlatShadows !== false && scene.panels) {
    for (const panel of scene.panels) {
      if (panel.noShadow) continue;
      let maxZ = -1e9;
      for (const pt of panel.pts) {
        if (pt[2] > maxZ) maxZ = pt[2];
      }
      if (maxZ <= 0.45 && maxZ >= -0.45) {
        drawSoftPolygonShadow(ctx, panel.pts.map(proj), 4, 6, 12, 0.14);
      }
    }
  }
  if (scene.shadows) {
    for (const sh of scene.shadows) {
      drawSoftPolygonShadow(
        ctx,
        sh.pts.map(proj),
        sh.ox ?? 5,
        sh.oy ?? 8,
        sh.blur ?? 16,
        sh.alpha ?? 0.22
      );
    }
  }

  // 3. Per-pixel Z-buffered rasterization using reused module-scoped Z-buffer
  const img = ctx.getImageData(0, 0, W, H);
  const data = img.data;
  sharedZBuf.fill(1e9);
  const rasterTri = createRasterizer(data, sharedZBuf);

  // 3a. Gift solid faces
  if (scene.solidFaces) {
    for (const face of scene.solidFaces) {
      const pts3 = face.pts;
      if (!pts3 || pts3.length < 3) continue;
      const pts2 = pts3.map(proj);
      let r;
      let g;
      let b;
      if (face.color) {
        [r, g, b] = face.color;
      } else {
        const base = face.baseRgb || COLORS.GIFT_RGB;
        let nx;
        let ny;
        let nz;
        if (face.normal) {
          [nx, ny, nz] = face.normal;
        } else {
          const nInfo = computePolygonTriNormal(pts3, pts2);
          nx = nInfo.nx;
          ny = nInfo.ny;
          nz = nInfo.nz;
          if (nInfo.cross2D < 0) {
            nx = -nx;
            ny = -ny;
            nz = -nz;
          }
        }
        const ndotl = Math.max(0.12, nx * LIGHT_X + ny * LIGHT_Y + nz * LIGHT_Z);
        const shade = (0.76 + 0.26 * ndotl) * (face.tint ?? 1);
        r = Math.min(255, Math.round(base[0] * shade));
        g = Math.min(255, Math.round(base[1] * shade));
        b = Math.min(255, Math.round(base[2] * shade));
      }
      const zBias = face.zBias ?? 0.28;
      for (let k = 1; k < pts2.length - 1; k++) {
        rasterTri(pts2[0], pts2[k], pts2[k + 1], r, g, b, zBias);
      }
    }
  }

  // 3b. Two-sided paper panels (Kraft outside / Cream inside)
  if (scene.panels) {
    for (const panel of scene.panels) {
      const pts3 = panel.pts;
      if (!pts3 || pts3.length < 3) continue;
      const pts2 = pts3.map(proj);
      const { nx: rawNx, ny: rawNy, nz: rawNz, cross2D } = computePolygonTriNormal(pts3, pts2);

      let nx = rawNx;
      let ny = rawNy;
      let nz = rawNz;
      if (panel.normal) {
        [nx, ny, nz] = panel.normal;
      } else if (cross2D < 0) {
        nx = -nx;
        ny = -ny;
        nz = -nz;
      }

      const ndotl = Math.max(0.1, nx * LIGHT_X + ny * LIGHT_Y + nz * LIGHT_Z);
      let r;
      let g;
      let bl;
      if (panel.rgb) {
        const shade = (0.86 + 0.16 * ndotl) * (panel.tint ?? 1);
        r = Math.min(255, Math.round(panel.rgb[0] * shade));
        g = Math.min(255, Math.round(panel.rgb[1] * shade));
        bl = Math.min(255, Math.round(panel.rgb[2] * shade));
      } else {
        const isKraft =
          panel.side === 'kraft'
            ? true
            : panel.side === 'cream'
              ? false
              : cross2D < 0;
        const shade = 0.78 + 0.25 * ndotl;
        const tint = panel.tint ?? 1.0;
        const base = isKraft ? COLORS.KRAFT_RGB : COLORS.CREAM_RGB;
        r = Math.min(255, Math.round(base[0] * shade * tint));
        g = Math.min(255, Math.round(base[1] * shade * tint));
        bl = Math.min(255, Math.round(base[2] * shade * tint));
      }

      const zBias = panel.zBias !== undefined ? panel.zBias : -(panel.layer ?? 0) * 0.012;
      for (let k = 1; k < pts2.length - 1; k++) {
        rasterTri(pts2[0], pts2[k], pts2[k + 1], r, g, bl, zBias);
      }
    }
  }

  ctx.putImageData(img, 0, 0);

  // 4. Depth-tested edges, creases, perimeters & highlights
  const drawVisibleSeg = makeVisibleSegDrawer(ctx, proj, sharedZBuf);

  const drawSegList = (list, defColor, defWidth, defZTol) => {
    if (!list) return;
    for (const seg of list) {
      if (Array.isArray(seg)) {
        drawVisibleSeg(seg[0], seg[1], defColor, defWidth, defZTol);
      } else if (seg && seg.a && seg.b) {
        drawVisibleSeg(
          seg.a,
          seg.b,
          seg.color ?? defColor,
          seg.width ?? defWidth,
          seg.zTol ?? defZTol,
          seg.samples ?? 24
        );
      }
    }
  };

  drawSegList(scene.solidEdges, COLORS.EDGE_BOX, 1.3, 0.14);
  drawSegList(scene.creases, COLORS.CREASE, 1.4, 0.14);
  drawSegList(scene.perimeter, COLORS.PERIMETER, 2.0, 0.32);
  drawSegList(scene.highlights, 'rgba(255, 252, 245, 0.44)', 2.0, 0.25);

  // 5. Depth-aware tape strips
  if (scene.tapes) {
    for (const tape of scene.tapes) {
      drawTapeStrip(ctx, proj, sharedZBuf, tape);
    }
  }

  // 6. Optional celebratory confetti (Done views)
  if (scene.confetti) {
    drawConfetti(ctx);
  }

  // 7. Bottom-left live unit-aware dimension pill
  drawDimensionPill(ctx, scene.badgeText);
}
