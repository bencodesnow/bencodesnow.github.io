// ============================================================================
// Wraply — 2.5D Round Gift Gathered Bouquet Wrap (5 Steps + Done)
// ============================================================================

import { fmtLen } from '../data.js';
import {
  COLORS,
  clamp01,
  lerp,
  phase,
  fmtNum,
  fmtDims,
  makeOrthoProjector,
  makeSphereSolid,
  renderScene25D
} from './engine.js';

export function calcBouquetSquare(dims) {
  const d = dims.d || 18;
  return Math.ceil(Math.PI * d + 12);
}

function buildBouquetGeometry(dims, liftX, liftY, cinch, fluff, collarProgress, showAnchorTape) {
  const d = dims.d || 18;
  const r = d / 2;
  const rp = r + 0.28;
  const side = calcBouquetSquare(dims);
  const phiMax = Math.PI * 0.84;
  const rNeck = r * 0.26;
  const zNeck = r - rp * Math.cos(phiMax);

  const N_ANG = 16;
  const rings = [0, 0.24, 0.48, 0.72, 0.88, 1.0];

  const evalPt = (theta, s) => {
    const rEdge =
      (side / Math.SQRT2) / (Math.abs(Math.cos(theta)) + Math.abs(Math.sin(theta)));
    const dist = s * rEdge;

    const wx = Math.pow(Math.abs(Math.cos(theta)), 1.5);
    const uLift = lerp(liftX * (0.16 + 0.84 * wx), 1, liftY);
    const phiCap = phiMax * uLift;
    const arcCap = phiCap * rp;

    let rad;
    let z;
    if (dist <= arcCap + 1e-6) {
      const phi = dist / rp;
      const frac = phiMax > 1e-4 ? phi / phiMax : 0;
      const pleatWave = 1 - 0.11 * cinch * frac * frac * (0.5 + 0.5 * Math.cos(8 * theta));
      const neckTarget = rNeck / Math.max(0.01, rp * Math.sin(phiMax));
      const cinchShrink = lerp(1, neckTarget, cinch * frac * frac * frac);
      rad = rp * Math.sin(phi) * pleatWave * cinchShrink;
      z = Math.max(0, r - rp * Math.cos(phi));
    } else {
      const rem = dist - arcCap;
      const tCrown = clamp01((uLift - 0.62) / 0.38);
      const remEff = rem * lerp(1.0, 0.56, tCrown);

      const rAtCap = rp * Math.sin(phiCap);
      const rStart = lerp(rAtCap, rNeck, tCrown * cinch);
      const zStart = Math.max(0, r - rp * Math.cos(phiCap));

      const baseFlare = lerp(0.42, 0.22, cinch);
      const fluffedFlare = 0.9 + 0.16 * Math.sin(4 * theta);
      const flare = lerp(baseFlare, fluffedFlare, fluff);

      let dirR = lerp(Math.max(0.06, Math.cos(phiCap)), Math.sin(flare), tCrown);
      let dirZ = lerp(Math.sin(phiCap), Math.cos(flare), tCrown);
      const dLen = Math.hypot(dirR, dirZ) || 1;
      dirR /= dLen;
      dirZ /= dLen;

      const crownFrac = Math.min(1, remEff / Math.max(1, r));
      const ruffleR = (0.35 + 0.9 * fluff) * cinch * crownFrac * (r * 0.11) * Math.cos(8 * theta);
      const ruffleZ = fluff * crownFrac * (r * 0.09) * Math.sin(4 * theta);

      rad = Math.max(rNeck * 0.72, rStart + remEff * dirR + ruffleR);
      z = Math.max(0, zStart + remEff * dirZ + ruffleZ);
    }

    return [rad * Math.cos(theta), rad * Math.sin(theta), z];
  };

  // Evaluate polar grid
  const grid = [];
  for (let j = 0; j < rings.length; j++) {
    const row = [];
    for (let k = 0; k < N_ANG; k++) {
      const theta = (k / N_ANG) * Math.PI * 2;
      row.push(evalPt(theta, rings[j]));
    }
    grid.push(row);
  }

  const panels = [];
  const creases = [];
  const perimeter = [];
  const tapes = [];

  for (let k = 0; k < N_ANG; k++) {
    const nk = (k + 1) % N_ANG;
    // Inner fan triangle around center pole
    panels.push({
      pts: [grid[0][k], grid[1][k], grid[1][nk]],
      layer: 1,
      tint: k % 2 === 0 ? 1.0 : 0.98,
      tag: `bouquet-core-${k}`
    });

    for (let j = 1; j < rings.length - 1; j++) {
      const tint = j >= 3 ? (k % 2 === 0 ? 1.03 : 0.96) : (k % 2 === 0 ? 1.0 : 0.98);
      panels.push({
        pts: [grid[j][k], grid[j + 1][k], grid[j + 1][nk], grid[j][nk]],
        layer: 1 + j * 0.15,
        tint,
        tag: `bouquet-r${j}-${k}`
      });
    }

    // Outer cut perimeter edge
    const last = rings.length - 1;
    perimeter.push([grid[last][k], grid[last][nk]]);

    // Subtle radial pleat crease lines on alternating rays once lifting begins
    if (liftX > 0.05 && k % 2 === 0) {
      creases.push([grid[2][k], grid[3][k]]);
      creases.push([grid[3][k], grid[4][k]]);
      creases.push([grid[4][k], grid[5][k]]);
    }
  }

  // Subtle anti-roll tape loop mark in Step 0
  if (showAnchorTape) {
    tapes.push({
      pos: [r * 0.45, r * 0.45, 0.15],
      angle: -0.45,
      w: 28,
      h: 12
    });
  }

  // 3D wrap-around golden tape collar around pinched neck (Steps 3, 4, Done)
  if (collarProgress > 0.02) {
    const collarSegs = 16;
    const activeSegs = Math.max(1, Math.round(collarProgress * collarSegs));
    const rCollar = rNeck + 0.45;
    const halfBand = Math.max(0.55, r * 0.085);
    const zBot = zNeck - halfBand;
    const zTop = zNeck + halfBand;

    for (let i = 0; i < activeSegs; i++) {
      const a0 = (i / collarSegs) * Math.PI * 2 + Math.PI * 0.2;
      const a1 = ((i + 1) / collarSegs) * Math.PI * 2 + Math.PI * 0.2;
      const aMid = (a0 + a1) / 2;
      const p0 = [rCollar * Math.cos(a0), rCollar * Math.sin(a0), zBot];
      const p1 = [rCollar * Math.cos(a1), rCollar * Math.sin(a1), zBot];
      const p2 = [rCollar * Math.cos(a1), rCollar * Math.sin(a1), zTop];
      const p3 = [rCollar * Math.cos(a0), rCollar * Math.sin(a0), zTop];
      panels.push({
        pts: [p0, p1, p2, p3],
        rgb: COLORS.TAPE_RGB,
        normal: [Math.cos(aMid), Math.sin(aMid), 0],
        layer: 8,
        zBias: -0.18,
        noShadow: true,
        tag: `neck-tape-${i}`
      });
      perimeter.push(
        { a: p0, b: p1, color: COLORS.TAPE_STROKE, width: 1.3, zTol: 0.28 },
        { a: p3, b: p2, color: COLORS.TAPE_STROKE, width: 1.3, zTol: 0.28 }
      );
    }
  }

  return { side, r, panels, creases, perimeter, tapes };
}

export function buildStepScene(dims, stepIdx, animT, unit = 'cm', shapeId = 'sphere') {
  const d = dims.d || 18;
  const r = d / 2;

  let liftX = 0;
  let liftY = 0;
  let cinch = 0;
  let fluff = 0;
  let collarProgress = 0;

  if (stepIdx === 1) {
    liftX = phase(animT, 0, 1);
  } else if (stepIdx === 2) {
    liftX = 1;
    liftY = phase(animT, 0, 1);
    cinch = 0.22 * phase(animT, 0.5, 1);
  } else if (stepIdx === 3) {
    liftX = 1;
    liftY = 1;
    cinch = lerp(0.22, 1, phase(animT, 0, 0.6));
    collarProgress = phase(animT, 0.55, 1.0);
  } else if (stepIdx >= 4) {
    liftX = 1;
    liftY = 1;
    cinch = 1;
    fluff = phase(animT, 0, 1);
    collarProgress = 1;
  }

  const geo = buildBouquetGeometry(
    dims,
    liftX,
    liftY,
    cinch,
    fluff,
    collarProgress,
    stepIdx === 0
  );

  // Only rasterize interior sphere while sheet is still open (Steps 0..2); saves triangles in 3..4
  const sphere = makeSphereSolid(r, 7, 12, { center: [0, 0, r] });
  const showSphere = stepIdx <= 2;

  // Frame comfortably: wide on flat Steps 0..1, zoomed nicely on gathered bouquet Steps 2..4
  const isFlat = stepIdx <= 1;
  const diagSpan = geo.side * Math.SQRT2;
  const spanX = isFlat ? diagSpan * 1.08 : Math.max(d * 3.0, geo.side * 0.86);
  const spanY = isFlat ? diagSpan * 0.78 + d * 1.15 : Math.max(d * 2.55, geo.side * 0.76);
  const proj = makeOrthoProjector(spanX, spanY, {
    cyRatio: isFlat ? 0.58 : 0.74,
    centerZ: isFlat ? r * 0.25 : r * 0.42
  });

  const badgeText =
    `Sheet ${fmtNum(geo.side, unit)} × ${fmtLen(geo.side, unit)} · ` +
    `Gift ${fmtDims(shapeId, dims, unit)}`;

  return {
    proj,
    scene: {
      shadows: [{ pts: sphere.footprint, ox: 5, oy: 8, blur: 16, alpha: 0.24 }],
      solidFaces: showSphere ? sphere.faces : [],
      panels: geo.panels,
      solidEdges: showSphere ? sphere.edges : [],
      creases: geo.creases,
      perimeter: geo.perimeter,
      tapes: geo.tapes,
      badgeText
    }
  };
}

export function buildDoneScene(dims, unit = 'cm', shapeId = 'sphere') {
  const d = dims.d || 18;
  const r = d / 2;
  const geo = buildBouquetGeometry(dims, 1, 1, 1, 1, 1, false);
  const sphere = makeSphereSolid(r, 6, 12, { center: [0, 0, r] });

  const proj = makeOrthoProjector(
    Math.max(d * 2.9, geo.side * 0.84),
    Math.max(d * 2.45, geo.side * 0.72),
    {
      cyRatio: 0.74,
      centerZ: r * 0.42
    }
  );

  return {
    proj,
    scene: {
      autoFlatShadows: false,
      shadows: [{ pts: sphere.footprint, ox: 6, oy: 9, blur: 18, alpha: 0.26 }],
      panels: geo.panels,
      creases: geo.creases,
      perimeter: geo.perimeter,
      tapes: geo.tapes,
      confetti: true,
      badgeText: fmtDims(shapeId, dims, unit)
    }
  };
}

export function renderStep(canvas, dims, stepIdx, animT, unit = 'cm', shapeId = 'sphere') {
  const { proj, scene } = buildStepScene(dims, stepIdx, animT, unit, shapeId);
  renderScene25D(canvas, proj, scene);
}

export function renderDone(canvas, dims, unit = 'cm', shapeId = 'sphere') {
  const { proj, scene } = buildDoneScene(dims, unit, shapeId);
  renderScene25D(canvas, proj, scene);
}
