// ============================================================================
// Wraply — 2.5D Japanese Diagonal Wrap (Naname-Tsutsumi)
// Exact closed-form rigid-origami solver for box/diagonal & flat/diagonal.
// ============================================================================

import { fmtLen } from '../data.js';
import {
  sub,
  add,
  mul,
  dot,
  cross,
  len,
  norm,
  rotateAroundAxis,
  ease,
  fmtNum,
  fmtDims,
  makeOrthoProjector,
  makeBoxSolid,
  renderScene25D
} from './engine.js';

export function calcDiagSquare(dims) {
  return Math.ceil((dims.l + dims.w) / Math.SQRT2 + Math.SQRT2 * dims.h + 3);
}

// Exact closed-form rigid-origami corner gusset vertex (singularity-free)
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

export function buildRigidOrigamiState(dims, stepIdx, animT) {
  const { l, w, h } = dims;
  const hl = l / 2;
  const hw = w / 2;
  const S = calcDiagSquare(dims);
  const R = S / Math.SQRT2;
  const eps = 0.14;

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

  const panels = [];
  const creases = [];
  const perimeter = [];

  const C_FL = [-hl, hw, 0];
  const C_FR = [hl, hw, 0];
  const C_BR = [hl, -hw, 0];
  const C_BL = [-hl, -hw, 0];
  panels.push({ pts: [C_BL, C_BR, C_FR, C_FL], layer: 0, tag: 'base' });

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

  const sideConfigs = [
    { side: 'front', halfSpan: hl, maxD: R - hw, layer: 1, lift: eps * 1.2 },
    { side: 'left', halfSpan: hw, maxD: R - hl, layer: 2, lift: eps * 2.4 },
    { side: 'right', halfSpan: hw, maxD: R - hl, layer: 3, lift: eps * 3.6 },
    { side: 'back', halfSpan: hl, maxD: R - hw, layer: 4, lift: eps * 4.8 }
  ];

  const D = Math.max(h, R - hl - hw);
  const wallEnds = {};
  const shoulderEnds = {};

  for (const cfg of sideConfigs) {
    const { side, halfSpan, maxD, layer, lift } = cfg;
    const p0L = mapFlapPt(side, -halfSpan, 0, 0);
    const p0R = mapFlapPt(side, halfSpan, 0, 0);
    const p1R = mapFlapPt(side, halfSpan, h, 0);
    const p1L = mapFlapPt(side, -halfSpan, h, 0);

    const flipWinding = side === 'back' || side === 'right';
    const wallQuad = flipWinding ? [p0R, p0L, p1L, p1R] : [p0L, p0R, p1R, p1L];
    panels.push({ pts: wallQuad, layer, tag: `${side}-wall` });
    creases.push([p0L, p0R], [p1L, p1R]);

    wallEnds[side] = { neg: p1L, pos: p1R };

    const pTip = mapFlapPt(side, 0, maxD, lift);
    const pSL = mapFlapPt(side, -halfSpan, D, lift);
    const pSR = mapFlapPt(side, halfSpan, D, lift);
    shoulderEnds[side] = { neg: pSL, pos: pSR };

    const tint = side === 'back' ? 1.05 : 1.0;
    if (D > h + 0.05) {
      const topPoly = flipWinding
        ? [p1R, p1L, pSL, pTip, pSR]
        : [p1L, p1R, pSR, pTip, pSL];
      panels.push({ pts: topPoly, layer: layer + 10, tint, tag: `${side}-top` });
      perimeter.push([pSL, pTip], [pTip, pSR]);
    } else {
      const topTri = flipWinding ? [p1R, p1L, pTip] : [p1L, p1R, pTip];
      panels.push({ pts: topTri, layer: layer + 10, tint, tag: `${side}-top` });
      perimeter.push([p1L, pTip], [pTip, p1R]);
    }
  }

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
    panels.push({ pts: tA1, layer: 0.4, tint: 0.94, tag: `gusset-${cd.name}-A1` });
    panels.push({ pts: tB1, layer: 0.4, tint: 0.94, tag: `gusset-${cd.name}-B1` });

    if (D > h + 0.05) {
      const tA2 = cd.flip ? [cd.pA, cd.sA, pMid] : [cd.pA, pMid, cd.sA];
      const tB2 = cd.flip ? [cd.pB, pMid, cd.sB] : [cd.pB, cd.sB, pMid];
      panels.push({ pts: tA2, layer: 0.45, tint: 0.94, tag: `gusset-${cd.name}-A2` });
      panels.push({ pts: tB2, layer: 0.45, tint: 0.94, tag: `gusset-${cd.name}-B2` });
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

export function buildStepScene(dims, stepIdx, animT, unit = 'cm', shapeId = 'box') {
  const origami = buildRigidOrigamiState(dims, stepIdx, animT);
  const spanX = origami.R * 2.15;
  const spanY = origami.R * 1.48 + dims.h * 1.15;
  const proj = makeOrthoProjector(spanX, spanY, { cyRatio: 0.55 });

  const box = makeBoxSolid(dims.l, dims.w, dims.h, 0);
  const tapes = [];
  if (origami.showFrontTape) {
    tapes.push({ pos: [origami.tipFront[0], origami.tipFront[1], origami.tipFront[2] + 0.25], angle: -0.46 });
  }
  if (origami.showBackTape) {
    tapes.push({ pos: [origami.tipBack[0], origami.tipBack[1], origami.tipBack[2] + 0.25], angle: -0.46 });
  }

  const giftLabel = shapeId === 'flat' ? 'Gift' : 'Box';
  const badgeText =
    `Sheet ${fmtNum(origami.S, unit)} × ${fmtLen(origami.S, unit)} · ` +
    `${giftLabel} ${fmtDims(shapeId, dims, unit)}`;

  return {
    proj,
    scene: {
      shadows: [{ pts: box.footprint, ox: 5, oy: 8, blur: 16, alpha: 0.22 }],
      solidFaces: box.faces,
      panels: origami.panels,
      solidEdges: box.edges,
      creases: origami.creases,
      perimeter: origami.perimeter,
      tapes,
      badgeText
    }
  };
}

export function buildDoneScene(dims, unit = 'cm', shapeId = 'box') {
  const { l, w, h } = dims;
  const hl = l / 2;
  const hw = w / 2;
  const boxRadius = Math.hypot(hl, hw) * 1.38;
  const proj = makeOrthoProjector(boxRadius * 2.15, boxRadius * 1.48 + h * 1.15, {
    cyRatio: 0.54
  });

  const panels = [
    { pts: [[-hl, -hw, h], [hl, -hw, h], [hl, hw, h], [-hl, hw, h]], side: 'kraft', normal: [0, 0, 1], tint: 1.04, layer: 1 },
    { pts: [[-hl, hw, 0], [hl, hw, 0], [hl, hw, h], [-hl, hw, h]], side: 'kraft', normal: [0, 1, 0], tint: 1.0, layer: 1 },
    { pts: [[hl, hw, 0], [hl, -hw, 0], [hl, -hw, h], [hl, hw, h]], side: 'kraft', normal: [1, 0, 0], tint: 0.96, layer: 1 },
    { pts: [[-hl, -hw, 0], [-hl, hw, 0], [-hl, hw, h], [-hl, -hw, h]], side: 'kraft', normal: [-1, 0, 0], tint: 0.96, layer: 1 },
    { pts: [[hl, -hw, 0], [-hl, -hw, 0], [-hl, -hw, h], [hl, -hw, h]], side: 'kraft', normal: [0, -1, 0], tint: 0.94, layer: 1 }
  ];

  const perimeter = [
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

  const cornerLen = Math.min(hl, hw) * 0.26;
  const creases = [
    { a: [-hl, hw - cornerLen, h], b: [-hl + cornerLen, hw, h], color: 'rgba(132, 89, 48, 0.34)', width: 1.5, zTol: 0.25 },
    { a: [hl - cornerLen, hw, h], b: [hl, hw - cornerLen, h], color: 'rgba(132, 89, 48, 0.34)', width: 1.5, zTol: 0.25 },
    { a: [hl, -hw + cornerLen, h], b: [hl - cornerLen, -hw, h], color: 'rgba(132, 89, 48, 0.34)', width: 1.5, zTol: 0.25 },
    { a: [-hl + cornerLen, -hw, h], b: [-hl, -hw + cornerLen, h], color: 'rgba(132, 89, 48, 0.34)', width: 1.5, zTol: 0.25 }
  ];

  const rimInset = Math.min(hl, hw) * 0.14;
  const highlights = [
    {
      a: [-hl + rimInset, -hw + rimInset, h],
      b: [hl - rimInset, -hw + rimInset, h],
      color: 'rgba(255, 252, 245, 0.44)',
      width: 2.2,
      zTol: 0.25
    }
  ];

  return {
    proj,
    scene: {
      autoFlatShadows: false,
      shadows: [{
        pts: [[-hl, -hw, 0], [hl, -hw, 0], [hl, hw, 0], [-hl, hw, 0]],
        ox: 6,
        oy: 10,
        blur: 18,
        alpha: 0.24
      }],
      panels,
      creases,
      perimeter,
      highlights,
      confetti: true,
      badgeText: fmtDims(shapeId, dims, unit)
    }
  };
}

export function renderStep(canvas, dims, stepIdx, animT, unit = 'cm', shapeId = 'box') {
  const { proj, scene } = buildStepScene(dims, stepIdx, animT, unit, shapeId);
  renderScene25D(canvas, proj, scene);
}

export function renderDone(canvas, dims, unit = 'cm', shapeId = 'box') {
  const { proj, scene } = buildDoneScene(dims, unit, shapeId);
  renderScene25D(canvas, proj, scene);
}
