// ============================================================================
// Wraply — Exact Rigid-Origami Crease-Pattern Engine & 2.5D Z-Buffer Renderer
// Pure ES module (zero external dependencies) for Japanese Diagonal Wrap.
// Every paper panel is a rigid flat polygon hinged along exact straight creases,
// with closed-form singularity-free kinematics for the 4 corner gussets.
// ============================================================================

import { fmtLen } from './data.js';

const W = 680;
const H = 440;

const MAT_BG = '#f3e8d7';
const MAT_GRID = '#e8dbc8';
const INK = '#3b2e25';
const ACCENT = '#c8623e';
const GOLD = '#d9a441';

export function calcDiagSquare(dims) {
  return Math.ceil((dims.l + dims.w) / Math.SQRT2 + Math.SQRT2 * dims.h + 3);
}

function ease(t) {
  const x = Math.max(0, Math.min(1, t));
  return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
}

function fmtNum(cm, unit) {
  return fmtLen(cm, unit).replace(/\s*(cm|in)$/, '');
}

// 3D vector helpers
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const mul = (a, s) => [a[0] * s, a[1] * s, a[2] * s];
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a, b) => [
  a[1] * b[2] - a[2] * b[1],
  a[2] * b[0] - a[0] * b[2],
  a[0] * b[1] - a[1] * b[0]
];
const len = (a) => Math.hypot(a[0], a[1], a[2]) || 1e-9;
const norm = (a) => mul(a, 1 / len(a));

// Rotate point P around axis (origin O, unit direction U) by angle theta (right-hand rule)
function rotateAroundAxis(P, O, U, theta) {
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

// Exact closed-form rigid-origami corner gusset vertex (singularity-free):
// Given corner C, unit wall edge vectors uA and uB (length H each),
// solves for exact diagonal crease tip P_diag = C + H*v where:
//   v . uA = 1, v . uB = 1, |v|^2 = 2
// Algebraically simplifies b*|uA x uB| = sqrt(2c / (1+c)) so as c -> 1
// (both walls 90° vertical), P_diag smoothly & continuously lands dead-flat
// flush against the designated wall along `wallTuckDir` with zero singularity.
function solveCornerDiag(C, uA, uB, H, wallTuckDir) {
  const c = Math.max(-0.999, Math.min(1, dot(uA, uB)));
  const sum = add(uA, uB);
  const cr = cross(uA, uB);
  const crLen = len(cr);

  let nVec = crLen > 1e-6 ? mul(cr, 1 / crLen) : wallTuckDir;
  if (dot(nVec, wallTuckDir) < 0) nVec = mul(nVec, -1);

  const a = 1 / (1 + c);
  const bScale = Math.sqrt(Math.max(0, (2 * c) / (1 + c)));
  const v = add(mul(sum, a), mul(nVec, bScale));
  return add(C, mul(v, H));
}

// ============================================================================
// 1. Exact Rigid-Origami Crease-Pattern Geometry Builder
// ============================================================================
export function buildRigidOrigamiState(dims, stepIdx, animT) {
  const { l, w, h } = dims;
  const hl = l / 2;
  const hw = w / 2;
  const S = calcDiagSquare(dims);
  const R = S / Math.SQRT2;
  const eps = 0.14; // Tiny physical paper thickness offset per stacked layer

  // Step-by-step fold progress for each of the 4 main flaps [0..1]
  // Each flap folds in 2 crisp stages: wall (0..0.5 -> 0..90°) then top overlap (0.5..1 -> 0..90°)
  const tF = stepIdx === 1 ? animT : stepIdx > 1 ? 1 : 0;
  const tL = stepIdx === 2 ? animT : stepIdx > 2 ? 1 : 0;
  const tR = stepIdx === 3 ? animT : stepIdx > 3 ? 1 : 0;
  const tB = stepIdx === 4 ? animT : stepIdx > 4 ? 1 : 0;

  const wallAngle = (t) => ease(Math.min(1, t * 2)) * (Math.PI / 2);
  const topAngle = (t) => ease(Math.max(0, (t - 0.5) * 2)) * (Math.PI / 2);

  const aF = wallAngle(tF);
  const bF = topAngle(tF);
  const aL = wallAngle(tL);
  const bL = topAngle(tL);
  const aR = wallAngle(tR);
  const bR = topAngle(tR);
  const aB = wallAngle(tB);
  const bB = topAngle(tB);

  const panels = []; // { pts: [[x,y,z]...], layer: number, tag: string }
  const creases = []; // [[p1, p2], ...]
  const perimeter = []; // [[p1, p2], ...]

  // Base panel underneath box (z = 0)
  const C_FL = [-hl, hw, 0];
  const C_FR = [hl, hw, 0];
  const C_BR = [hl, -hw, 0];
  const C_BL = [-hl, -hw, 0];
  panels.push({ pts: [C_BL, C_BR, C_FR, C_FL], layer: 0, tag: 'base' });

  // Transforms a point on a side's wall+top extension through its exact 2-hinge rigid fold
  function mapFlapPt(side, u, d, layerLift = 0) {
    let a;
    let b;
    let O;
    let axis;
    let outDir;
    if (side === 'front') {
      a = aF; b = bF; O = [u, hw, 0]; axis = [1, 0, 0]; outDir = [0, 1, 0];
    } else if (side === 'back') {
      a = aB; b = bB; O = [u, -hw, 0]; axis = [-1, 0, 0]; outDir = [0, -1, 0];
    } else if (side === 'left') {
      a = aL; b = bL; O = [-hl, u, 0]; axis = [0, 1, 0]; outDir = [-1, 0, 0];
    } else {
      a = aR; b = bR; O = [hl, u, 0]; axis = [0, -1, 0]; outDir = [1, 0, 0];
    }

    const Pflat = add(O, mul(outDir, d));
    const P1 = rotateAroundAxis(Pflat, O, axis, a);
    if (d <= h + 1e-4) {
      return P1;
    }
    const H_edge = rotateAroundAxis(add(O, mul(outDir, h)), O, axis, a);
    const P2 = rotateAroundAxis(P1, H_edge, axis, b);
    return add(P2, [0, 0, layerLift * (b / (Math.PI / 2))]);
  }

  // 4 main rectangular wall panels + top-overlap flaps
  const sideConfigs = [
    { side: 'front', halfSpan: hl, maxD: R - hw, layer: 1, lift: eps * 1.2 },
    { side: 'left', halfSpan: hw, maxD: R - hl, layer: 2, lift: eps * 2.4 },
    { side: 'right', halfSpan: hw, maxD: R - hl, layer: 3, lift: eps * 3.6 },
    { side: 'back', halfSpan: hl, maxD: R - hw, layer: 4, lift: eps * 4.8 }
  ];

  // Exact corner diagonal margin D = R - hl - hw where |x| + |y| = R crosses box wall extensions
  const D = Math.max(h, R - hl - hw);

  const wallEnds = {};
  const shoulderEnds = {};

  for (const cfg of sideConfigs) {
    const { side, halfSpan, maxD, layer, lift } = cfg;
    const p0L = mapFlapPt(side, -halfSpan, 0, 0);
    const p0R = mapFlapPt(side, halfSpan, 0, 0);
    const p1R = mapFlapPt(side, halfSpan, h, 0);
    const p1L = mapFlapPt(side, -halfSpan, h, 0);

    // Every flat panel has 3D normal = (0, 0, +1) (cream inside facing up when flat)
    const flipWinding = side === 'back' || side === 'right';
    const wallQuad = flipWinding ? [p0R, p0L, p1L, p1R] : [p0L, p0R, p1R, p1L];
    panels.push({ pts: wallQuad, layer, tag: `${side}-wall` });
    creases.push([p0L, p0R], [p1L, p1R]);

    wallEnds[side] = { neg: p1L, pos: p1R };

    const pTip = mapFlapPt(side, 0, maxD, lift);
    const pSL = mapFlapPt(side, -halfSpan, D, lift);
    const pSR = mapFlapPt(side, halfSpan, D, lift);
    shoulderEnds[side] = { neg: pSL, pos: pSR };

    if (D > h + 0.05) {
      const topPoly = flipWinding
        ? [p1R, p1L, pSL, pTip, pSR]
        : [p1L, p1R, pSR, pTip, pSL];
      panels.push({ pts: topPoly, layer: layer + 10, tag: `${side}-top` });
      perimeter.push([pSL, pTip], [pTip, pSR]);
    } else {
      const topTri = flipWinding ? [p1R, p1L, pTip] : [p1L, p1R, pTip];
      panels.push({ pts: topTri, layer: layer + 10, tag: `${side}-top` });
      perimeter.push([p1L, pTip], [pTip, p1R]);
    }
  }

  // 4 exact straight-edged square corner gussets
  const cornerDefs = [
    {
      name: 'FL',
      C: C_FL,
      pA: wallEnds.front.neg,
      pB: wallEnds.left.pos,
      sA: shoulderEnds.front.neg,
      sB: shoulderEnds.left.pos,
      wallTuckDir: [0, -1, 0],
      flip: true
    },
    {
      name: 'FR',
      C: C_FR,
      pA: wallEnds.front.pos,
      pB: wallEnds.right.pos,
      sA: shoulderEnds.front.pos,
      sB: shoulderEnds.right.pos,
      wallTuckDir: [0, -1, 0],
      flip: false
    },
    {
      name: 'BL',
      C: C_BL,
      pA: wallEnds.back.neg,
      pB: wallEnds.left.neg,
      sA: shoulderEnds.back.neg,
      sB: shoulderEnds.left.neg,
      wallTuckDir: [1, 0, 0],
      flip: false
    },
    {
      name: 'BR',
      C: C_BR,
      pA: wallEnds.back.pos,
      pB: wallEnds.right.neg,
      sA: shoulderEnds.back.pos,
      sB: shoulderEnds.right.neg,
      wallTuckDir: [-1, 0, 0],
      flip: true
    }
  ];

  for (const cd of cornerDefs) {
    const uA = norm(sub(cd.pA, cd.C));
    const uB = norm(sub(cd.pB, cd.C));
    const pMid = solveCornerDiag(cd.C, uA, uB, D / 2, cd.wallTuckDir);

    const tA1 = cd.flip ? [cd.C, cd.pA, pMid] : [cd.C, pMid, cd.pA];
    const tB1 = cd.flip ? [cd.C, pMid, cd.pB] : [cd.C, cd.pB, pMid];
    panels.push({ pts: tA1, layer: 0.4, tag: `gusset-${cd.name}-A1` });
    panels.push({ pts: tB1, layer: 0.4, tag: `gusset-${cd.name}-B1` });

    if (D > h + 0.05) {
      const tA2 = cd.flip ? [cd.pA, cd.sA, pMid] : [cd.pA, pMid, cd.sA];
      const tB2 = cd.flip ? [cd.pB, pMid, cd.sB] : [cd.pB, cd.sB, pMid];
      panels.push({ pts: tA2, layer: 0.45, tag: `gusset-${cd.name}-A2` });
      panels.push({ pts: tB2, layer: 0.45, tag: `gusset-${cd.name}-B2` });
    }

    creases.push([cd.C, cd.pA], [cd.C, cd.pB], [cd.C, pMid]);
    perimeter.push([cd.sA, pMid], [pMid, cd.sB]);
  }

  const tipFront = mapFlapPt('front', 0, R - hw, eps * 1.4);
  const tipBack = mapFlapPt('back', 0, R - hw, eps * 5.0);

  return {
    S,
    R,
    panels,
    creases,
    perimeter,
    showFrontTape: (stepIdx === 1 && animT > 0.88) || (stepIdx >= 2 && stepIdx < 4),
    showBackTape: stepIdx === 4 && animT > 0.88,
    tipFront,
    tipBack
  };
}

// ============================================================================
// Shared Isometric Projection, Cutting Mat & Z-Buffer Helpers
// ============================================================================
function makeOrthoProjector(dims, spanRadius, cyRatio = 0.55) {
  const yaw = (32 * Math.PI) / 180;
  const pitch = (38 * Math.PI) / 180;
  const cosY = Math.cos(yaw);
  const sinY = Math.sin(yaw);
  const cosP = Math.cos(pitch);
  const sinP = Math.sin(pitch);

  const spanX = spanRadius * 2.15;
  const spanY = spanRadius * 1.48 + dims.h * 1.15;
  const scale = Math.min((W * 0.86) / spanX, (H * 0.82) / spanY);
  const cx = W * 0.5;
  const cy = H * cyRatio;

  return (p) => {
    const [x, y, z] = p;
    const rx = x * cosY - y * sinY;
    const ry = x * sinY + y * cosY;
    return {
      x: cx + rx * scale,
      y: cy + (ry * sinP - z * cosP) * scale,
      // Smaller z = closer to camera (for Z-buffer)
      z: -(ry * cosP + z * sinP)
    };
  };
}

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
  return (p3a, p3b, color, lineWidth, zTol = 0.14) => {
    const samples = 24;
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

// ============================================================================
// 2. Crisp 2.5D Isometric Per-Pixel Z-Buffer Step Renderer
// ============================================================================
export function renderRigidOrigamiCanvas(canvas, dims, stepIdx, animT, unit = 'cm') {
  if (!canvas) return;
  if (canvas.width !== W || canvas.height !== H) {
    canvas.width = W;
    canvas.height = H;
  }
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const origami = buildRigidOrigamiState(dims, stepIdx, animT);
  const proj = makeOrthoProjector(dims, origami.R, 0.55);

  // 1. Cutting-mat background + soft grounded drop shadow on the mat
  drawCuttingMat(ctx);

  // Soft sheet shadow for panels lying flat on the table (z ~ 0)
  for (const panel of origami.panels) {
    let maxZ = 0;
    for (const pt of panel.pts) {
      if (pt[2] > maxZ) maxZ = pt[2];
    }
    if (maxZ <= 0.4) {
      drawSoftPolygonShadow(ctx, panel.pts.map(proj), 4, 6, 12, 0.14);
    }
  }

  // Slightly deeper contact shadow right under the box footprint
  const { l, w, h } = dims;
  const hl = l / 2;
  const hw = w / 2;
  const baseQuad2 = [
    [-hl, -hw, 0],
    [hl, -hw, 0],
    [hl, hw, 0],
    [-hl, hw, 0]
  ].map(proj);
  drawSoftPolygonShadow(ctx, baseQuad2, 5, 8, 16, 0.22);

  // Capture mat + shadow into pixel buffer for exact per-pixel Z-buffer rasterization
  const img = ctx.getImageData(0, 0, W, H);
  const data = img.data;
  const zbuf = new Float32Array(W * H).fill(1e9);
  const rasterTri = createRasterizer(data, zbuf);

  // 2. Rasterize rigid 3D gift box (slightly recessed so flush walls win cleanly)
  const boxFaces = [
    [[[-hl, -hw, h], [hl, -hw, h], [hl, hw, h], [-hl, hw, h]], [236, 217, 194]],
    [[[-hl, hw, 0], [hl, hw, 0], [hl, hw, h], [-hl, hw, h]], [216, 186, 152]],
    [[[hl, hw, 0], [hl, -hw, 0], [hl, -hw, h], [hl, hw, h]], [199, 166, 128]],
    [[[-hl, -hw, 0], [-hl, hw, 0], [-hl, hw, h], [-hl, -hw, h]], [193, 159, 122]],
    [[[hl, -hw, 0], [-hl, -hw, 0], [-hl, -hw, h], [hl, -hw, h]], [190, 155, 118]]
  ];
  for (const [quad, [r, g, b]] of boxFaces) {
    const q = quad.map(proj);
    rasterTri(q[0], q[1], q[2], r, g, b, 0.28);
    rasterTri(q[0], q[2], q[3], r, g, b, 0.28);
  }

  // 3. Rasterize all rigid-origami paper panels
  const lx = -0.42;
  const ly = 0.34;
  const lz = 0.84;

  for (const panel of origami.panels) {
    const pts3 = panel.pts;
    const pts2 = pts3.map(proj);

    // Compute true 3D normal from first triangle
    const a = pts3[0];
    const b = pts3[1];
    const c = pts3[2];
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

    // Screen-space winding determines Kraft (outside) vs Cream (inside) automatically
    const cross2D =
      (pts2[1].x - pts2[0].x) * (pts2[2].y - pts2[0].y) -
      (pts2[1].y - pts2[0].y) * (pts2[2].x - pts2[0].x);
    const isKraft = cross2D < 0;
    if (isKraft) {
      nx = -nx;
      ny = -ny;
      nz = -nz;
    }

    const ndotl = Math.max(0.1, nx * lx + ny * ly + nz * lz);
    const shade = 0.78 + 0.25 * ndotl;

    // Subtle warm tint variation between top/wall/gusset layers so seams read crisply
    const layerTint = panel.tag.includes('back-top')
      ? 1.05
      : panel.tag.includes('gusset')
        ? 0.94
        : 1.0;
    const r = Math.min(255, Math.round((isKraft ? 210 : 251) * shade * layerTint));
    const g = Math.min(255, Math.round((isKraft ? 168 : 244) * shade * layerTint));
    const bl = Math.min(255, Math.round((isKraft ? 119 : 231) * shade * layerTint));

    // Tiny deterministic z-bias by fold layer so neatly stacked flaps never Z-fight
    const zBias = -panel.layer * 0.012;
    for (let k = 1; k < pts2.length - 1; k++) {
      rasterTri(pts2[0], pts2[k], pts2[k + 1], r, g, bl, zBias);
    }
  }

  ctx.putImageData(img, 0, 0);

  // 4. Depth-tested crisp ink crease lines & perimeter edges (24 samples/seg)
  const drawVisibleSeg = makeVisibleSegDrawer(ctx, proj, zbuf);

  const boxEdges = [
    [[-hl, hw, 0], [hl, hw, 0]],
    [[hl, hw, 0], [hl, -hw, 0]],
    [[-hl, hw, h], [hl, hw, h]],
    [[hl, hw, h], [hl, -hw, h]],
    [[hl, -hw, h], [-hl, -hw, h]],
    [[-hl, -hw, h], [-hl, hw, h]],
    [[-hl, hw, 0], [-hl, hw, h]],
    [[hl, hw, 0], [hl, hw, h]],
    [[hl, -hw, 0], [hl, -hw, h]]
  ];
  for (const [a, b] of boxEdges) {
    drawVisibleSeg(a, b, 'rgba(118, 84, 52, 0.55)', 1.3, 0.14);
  }

  for (const [a, b] of origami.creases) {
    drawVisibleSeg(a, b, 'rgba(130, 88, 48, 0.72)', 1.4, 0.14);
  }
  for (const [a, b] of origami.perimeter) {
    drawVisibleSeg(a, b, '#845930', 2.0, 0.32);
  }

  // 5. Tape strips
  const drawTape = (pt3) => {
    const p = proj([pt3[0], pt3[1], pt3[2] + 0.25]);
    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.rotate(-0.46);
    ctx.fillStyle = 'rgba(247, 230, 173, 0.94)';
    ctx.strokeStyle = '#c7a44d';
    ctx.lineWidth = 1.4;
    ctx.fillRect(-20, -7.5, 40, 15);
    ctx.strokeRect(-20, -7.5, 40, 15);
    ctx.restore();
  };
  if (origami.showFrontTape) drawTape(origami.tipFront);
  if (origami.showBackTape) drawTape(origami.tipBack);

  // 6. Bottom-left dimension pill (unit-aware via fmtLen)
  const badgeText =
    `Sheet ${fmtNum(origami.S, unit)} × ${fmtLen(origami.S, unit)} · ` +
    `Box ${fmtNum(dims.l, unit)} × ${fmtNum(dims.w, unit)} × ${fmtLen(dims.h, unit)}`;

  ctx.save();
  ctx.font = '700 11.5px "Segoe UI", -apple-system, BlinkMacSystemFont, sans-serif';
  const pillW = Math.max(248, Math.ceil(ctx.measureText(badgeText).width) + 28);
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
  ctx.fillText(badgeText, pillX + pillW / 2, pillY + pillH / 2);
  ctx.restore();
}

// ============================================================================
// 3. Finished "All Wrapped!" Isometric Renderer (Flipped Right-Side Up)
// ============================================================================
export function renderRigidOrigamiDone(canvas, dims, unit = 'cm') {
  if (!canvas) return;
  if (canvas.width !== W || canvas.height !== H) {
    canvas.width = W;
    canvas.height = H;
  }
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const { l, w, h } = dims;
  const hl = l / 2;
  const hw = w / 2;
  const boxRadius = Math.hypot(hl, hw) * 1.38;
  const proj = makeOrthoProjector(dims, boxRadius, 0.52);

  // 1. Cutting-mat background + soft drop shadow under the finished gift
  drawCuttingMat(ctx);

  const baseQuad2 = [
    [-hl, -hw, 0],
    [hl, -hw, 0],
    [hl, hw, 0],
    [-hl, hw, 0]
  ].map(proj);
  drawSoftPolygonShadow(ctx, baseQuad2, 6, 10, 18, 0.24);

  // 2. Rasterize neatly wrapped right-side-up kraft box (all seams hidden underneath!)
  const img = ctx.getImageData(0, 0, W, H);
  const data = img.data;
  const zbuf = new Float32Array(W * H).fill(1e9);
  const rasterTri = createRasterizer(data, zbuf);

  const lx = -0.42;
  const ly = 0.34;
  const lz = 0.84;

  const wrappedFaces = [
    // Seamless warm kraft top face (normal +z)
    { pts: [[-hl, -hw, h], [hl, -hw, h], [hl, hw, h], [-hl, hw, h]], n: [0, 0, 1], tint: 1.04 },
    // Front wall (normal +y)
    { pts: [[-hl, hw, 0], [hl, hw, 0], [hl, hw, h], [-hl, hw, h]], n: [0, 1, 0], tint: 1.0 },
    // Right wall (normal +x)
    { pts: [[hl, hw, 0], [hl, -hw, 0], [hl, -hw, h], [hl, hw, h]], n: [1, 0, 0], tint: 0.96 },
    // Left wall (normal -x)
    { pts: [[-hl, -hw, 0], [-hl, hw, 0], [-hl, hw, h], [-hl, -hw, h]], n: [-1, 0, 0], tint: 0.96 },
    // Back wall (normal -y)
    { pts: [[hl, -hw, 0], [-hl, -hw, 0], [-hl, -hw, h], [hl, -hw, h]], n: [0, -1, 0], tint: 0.94 }
  ];

  for (const face of wrappedFaces) {
    const [nx, ny, nz] = face.n;
    const ndotl = Math.max(0.1, nx * lx + ny * ly + nz * lz);
    const shade = (0.78 + 0.25 * ndotl) * face.tint;
    const r = Math.min(255, Math.round(210 * shade));
    const g = Math.min(255, Math.round(168 * shade));
    const bl = Math.min(255, Math.round(119 * shade));
    const q = face.pts.map(proj);
    rasterTri(q[0], q[1], q[2], r, g, bl, 0);
    rasterTri(q[0], q[2], q[3], r, g, bl, 0);
  }

  ctx.putImageData(img, 0, 0);

  // 3. Crisp outer wrapped box edges + subtle corner highlights
  const drawVisibleSeg = makeVisibleSegDrawer(ctx, proj, zbuf);
  const boxEdges = [
    [[-hl, hw, 0], [hl, hw, 0]],
    [[hl, hw, 0], [hl, -hw, 0]],
    [[-hl, hw, h], [hl, hw, h]],
    [[hl, hw, h], [hl, -hw, h]],
    [[hl, -hw, h], [-hl, -hw, h]],
    [[-hl, -hw, h], [-hl, hw, h]],
    [[-hl, hw, 0], [-hl, hw, h]],
    [[hl, hw, 0], [hl, hw, h]],
    [[hl, -hw, 0], [hl, -hw, h]]
  ];
  for (const [a, b] of boxEdges) {
    drawVisibleSeg(a, b, '#845930', 2.0, 0.25);
  }

  // Subtle crisp diagonal corner highlights on top corners & soft sunlit edge sheen
  const cornerLen = Math.min(hl, hw) * 0.26;
  const cornerHighlights = [
    [[-hl, hw - cornerLen, h], [-hl + cornerLen, hw, h]],
    [[hl - cornerLen, hw, h], [hl, hw - cornerLen, h]],
    [[hl, -hw + cornerLen, h], [hl - cornerLen, -hw, h]],
    [[-hl + cornerLen, -hw, h], [-hl, -hw + cornerLen, h]]
  ];
  for (const [a, b] of cornerHighlights) {
    drawVisibleSeg(a, b, 'rgba(132, 89, 48, 0.34)', 1.5, 0.25);
  }

  // Soft sunlit specular rim along the top-back-left edge of the seamless kraft top
  const rimInset = Math.min(hl, hw) * 0.14;
  drawVisibleSeg(
    [-hl + rimInset, -hw + rimInset, h],
    [hl - rimInset, -hw + rimInset, h],
    'rgba(255, 252, 245, 0.44)',
    2.2,
    0.25
  );

  // 4. Celebratory terracotta & gold confetti dots matching illustrations2d.js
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

  // 5. Caption & subtle dimension pill
  ctx.save();
  ctx.fillStyle = INK;
  ctx.font = '700 15px "Segoe UI", -apple-system, BlinkMacSystemFont, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('All wrapped and ready to give!', W / 2, H - 30);

  const dimLabel = `${fmtNum(dims.l, unit)} × ${fmtNum(dims.w, unit)} × ${fmtLen(dims.h, unit)}`;
  ctx.font = '700 11px "Segoe UI", -apple-system, BlinkMacSystemFont, sans-serif';
  const pillW = Math.max(120, Math.ceil(ctx.measureText(dimLabel).width) + 24);
  ctx.beginPath();
  ctx.roundRect(18, H - 38, pillW, 22, 11);
  ctx.fillStyle = '#fffdf9';
  ctx.fill();
  ctx.strokeStyle = 'rgba(120, 92, 66, 0.22)';
  ctx.lineWidth = 1;
  ctx.stroke();
  ctx.fillStyle = '#68594e';
  ctx.fillText(dimLabel, 18 + pillW / 2, H - 27);
  ctx.restore();
}
