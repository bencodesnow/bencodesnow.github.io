// ============================================================================
// Wraply — 2.5D DIY Folded Paper Envelope (Rotated-Square 4-Triangle Fold)
// 4 Steps + Done. Zero external dependencies.
// ============================================================================

import { fmtLen } from '../data.js';
import {
  add,
  lerp,
  phase,
  rotateAroundAxis,
  fmtNum,
  makeOrthoProjector,
  renderScene25D
} from './engine.js';

export function calcEnvelopeSquare(dims) {
  const S = Math.ceil((dims.w + dims.h) / Math.SQRT2 + 2.5);
  const R = S / Math.SQRT2;
  return { S, R };
}

function fmtEnvelopeDims(dims, unit = 'cm') {
  return `Envelope ${fmtNum(dims.w, unit)} × ${fmtLen(dims.h, unit)}`;
}

function pushDashedRect(target, hw, hh, z, color, width = 1.6) {
  const pushDashedSeg = (a, b, count) => {
    for (let i = 0; i < count; i++) {
      const f0 = i / count;
      const f1 = (i + 0.56) / count;
      target.push({
        a: [lerp(a[0], b[0], f0), lerp(a[1], b[1], f0), z],
        b: [lerp(a[0], b[0], f1), lerp(a[1], b[1], f1), z],
        color,
        width,
        zTol: 0.25,
        samples: 8
      });
    }
  };
  pushDashedSeg([-hw, -hh, z], [hw, -hh, z], 7);
  pushDashedSeg([hw, -hh, z], [hw, hh, z], 5);
  pushDashedSeg([hw, hh, z], [-hw, hh, z], 7);
  pushDashedSeg([-hw, hh, z], [-hw, -hh, z], 5);
}

export function buildStepScene(dims, stepIdx, animT, unit = 'cm') {
  const { w, h } = dims;
  const hw = w / 2;
  const hh = h / 2;
  const { S, R } = calcEnvelopeSquare(dims);
  const m = Math.max(0.05, R - hw - hh);

  // Layer z heights when folded flat (strictly monotonic 0.11 spacing -> zero Z-fighting and clean depth separation)
  const zCard = 0.11;
  const zL = 0.22;
  const zR = 0.33;
  const zB = 0.44;
  const zT = 0.55;

  // Fold angles by step
  let angL = 0;
  let angR = 0;
  let angB = 0;
  let angT = 0;

  if (stepIdx === 1) {
    angL = phase(animT, 0.0, 0.52) * Math.PI;
    angR = phase(animT, 0.42, 1.0) * Math.PI;
  } else if (stepIdx === 2) {
    angL = Math.PI;
    angR = Math.PI;
    angB = phase(animT, 0.0, 0.85) * Math.PI;
  } else if (stepIdx >= 3) {
    angL = Math.PI;
    angR = Math.PI;
    angB = Math.PI;
    angT = phase(animT, 0.32, 0.86) * Math.PI;
  }

  // Exact rigid 180-degree hinge transforms (all lift toward +Z for 0 < theta < pi)
  const xfLeft = (p) => {
    const q = rotateAroundAxis(p, [-hw, 0, 0], [0, 1, 0], angL);
    return [q[0], q[1], q[2] + zL * (angL / Math.PI)];
  };

  const xfRight = (p) => {
    const q = rotateAroundAxis(p, [hw, 0, 0], [0, -1, 0], angR);
    return [q[0], q[1], q[2] + zR * (angR / Math.PI)];
  };

  const xfBottom = (p) => {
    const q = rotateAroundAxis(p, [0, hh, 0], [1, 0, 0], angB);
    return [q[0], q[1], q[2] + zB * (angB / Math.PI)];
  };

  const xfTop = (p) => {
    const q = rotateAroundAxis(p, [0, -hh, 0], [-1, 0, 0], angT);
    return [q[0], q[1], q[2] + zT * (angT / Math.PI)];
  };

  // Corner triangles follow their side flap first, then double-fold cleanly inside the bottom/top flap
  const xfBL = (p) => {
    const p1 = rotateAroundAxis(p, [-hw, 0, 0], [0, 1, 0], angL);
    if (angB <= 1e-6) {
      return [p1[0], p1[1], p1[2] + zL * (angL / Math.PI)];
    }
    const p2 = rotateAroundAxis(p1, [0, hh, 0], [1, 0, 0], angB);
    const dN = lerp(zL, 0.05, angB / Math.PI);
    return add(p2, [0, -Math.sin(angB) * dN, Math.cos(angB) * dN + zB * (angB / Math.PI)]);
  };

  const xfBR = (p) => {
    const p1 = rotateAroundAxis(p, [hw, 0, 0], [0, -1, 0], angR);
    if (angB <= 1e-6) {
      return [p1[0], p1[1], p1[2] + zR * (angR / Math.PI)];
    }
    const p2 = rotateAroundAxis(p1, [0, hh, 0], [1, 0, 0], angB);
    const dN = lerp(zR, 0.08, angB / Math.PI);
    return add(p2, [0, -Math.sin(angB) * dN, Math.cos(angB) * dN + zB * (angB / Math.PI)]);
  };

  const xfTL = (p) => {
    const p1 = rotateAroundAxis(p, [-hw, 0, 0], [0, 1, 0], angL);
    if (angT <= 1e-6) {
      return [p1[0], p1[1], p1[2] + zL * (angL / Math.PI)];
    }
    const p2 = rotateAroundAxis(p1, [0, -hh, 0], [-1, 0, 0], angT);
    const dN = lerp(zL, 0.05, angT / Math.PI);
    return add(p2, [0, Math.sin(angT) * dN, Math.cos(angT) * dN + zT * (angT / Math.PI)]);
  };

  const xfTR = (p) => {
    const p1 = rotateAroundAxis(p, [hw, 0, 0], [0, -1, 0], angR);
    if (angT <= 1e-6) {
      return [p1[0], p1[1], p1[2] + zR * (angR / Math.PI)];
    }
    const p2 = rotateAroundAxis(p1, [0, -hh, 0], [-1, 0, 0], angT);
    const dN = lerp(zR, 0.08, angT / Math.PI);
    return add(p2, [0, Math.sin(angT) * dN, Math.cos(angT) * dN + zT * (angT / Math.PI)]);
  };

  const panels = [];
  const creases = [];
  const perimeter = [];
  const tapes = [];

  // 1. Center envelope body rectangle (flat on z = 0, Cream up)
  const cTL = [-hw, -hh, 0];
  const cTR = [hw, -hh, 0];
  const cBR = [hw, hh, 0];
  const cBL = [-hw, hh, 0];
  panels.push({ pts: [cTL, cTR, cBR, cBL], layer: 0, zBias: 0, tag: 'center' });

  // 2. Left main flap (pentagon inside y in [-hh, hh], x <= -hw)
  const lRaw = [[-hw, -hh, 0], [-hw, hh, 0], [-hw - m, hh, 0], [-R, 0, 0], [-hw - m, -hh, 0]];
  const lPts = lRaw.map(xfLeft);
  panels.push({ pts: lPts, layer: 1, zBias: 0, tint: 0.98, tag: 'left-flap' });

  // 3. Right main flap (pentagon inside y in [-hh, hh], x >= hw)
  const rRaw = [[hw, -hh, 0], [hw + m, -hh, 0], [R, 0, 0], [hw + m, hh, 0], [hw, hh, 0]];
  const rPts = rRaw.map(xfRight);
  panels.push({ pts: rPts, layer: 2, zBias: 0, tint: 1.0, tag: 'right-flap' });

  // 4. Bottom main flap (pentagon inside x in [-hw, hw], y >= hh)
  const bRaw = [[-hw, hh, 0], [hw, hh, 0], [hw, hh + m, 0], [0, R, 0], [-hw, hh + m, 0]];
  const bPts = bRaw.map(xfBottom);
  panels.push({ pts: bPts, layer: 4, zBias: 0, tint: 1.02, tag: 'bottom-flap' });

  // 5. Top main flap (pentagon inside x in [-hw, hw], y <= -hh)
  const tRaw = [[-hw, -hh, 0], [-hw, -hh - m, 0], [0, -R, 0], [hw, -hh - m, 0], [hw, -hh, 0]];
  const tPts = tRaw.map(xfTop);
  panels.push({ pts: tPts, layer: 6, zBias: 0, tint: 1.05, tag: 'top-flap' });

  // 6. Four m x m corner triangles (complete the exact 45-deg diamond when flat,
  //    then tuck cleanly inside the bottom/top flaps as those close)
  const blRaw = [[-hw, hh, 0], [-hw, hh + m, 0], [-hw - m, hh, 0]];
  const brRaw = [[hw, hh, 0], [hw + m, hh, 0], [hw, hh + m, 0]];
  const tlRaw = [[-hw, -hh, 0], [-hw - m, -hh, 0], [-hw, -hh - m, 0]];
  const trRaw = [[hw, -hh, 0], [hw, -hh - m, 0], [hw + m, -hh, 0]];

  const blPts = blRaw.map(xfBL);
  const brPts = brRaw.map(xfBR);
  const tlPts = tlRaw.map(xfTL);
  const trPts = trRaw.map(xfTR);

  if (angB < Math.PI * 0.98) {
    panels.push({
      pts: blPts,
      layer: angB > 1e-4 ? 3.2 : 1,
      zBias: 0,
      tint: 0.98,
      tag: 'corner-bl'
    });
    panels.push({
      pts: brPts,
      layer: angB > 1e-4 ? 3.0 : 2,
      zBias: 0,
      tint: 1.0,
      tag: 'corner-br'
    });
  }

  if (angT < Math.PI * 0.98) {
    panels.push({
      pts: tlPts,
      layer: angT > 1e-4 ? 5.2 : 1,
      zBias: 0,
      tint: 0.98,
      tag: 'corner-tl'
    });
    panels.push({
      pts: trPts,
      layer: angT > 1e-4 ? 5.0 : 2,
      zBias: 0,
      tint: 1.0,
      tag: 'corner-tr'
    });
  }

  const liftPt = (p, dz = 0.045) => [p[0], p[1], p[2] + dz];

  // Optional slim pale stationery card sliding into the open pocket in Step 3 (t: 0..0.32)
  if (stepIdx === 3) {
    const pCard = phase(animT, 0.0, 0.32);
    const hcw = hw * 0.86;
    const hch = hh * 0.82;
    const cardCy = lerp(-hh - hch * 0.62, 0, pCard);
    const cardPts = [
      [-hcw, cardCy - hch, zCard],
      [hcw, cardCy - hch, zCard],
      [hcw, cardCy + hch, zCard],
      [-hcw, cardCy + hch, zCard]
    ];
    panels.push({
      pts: cardPts,
      rgb: [246, 239, 226],
      normal: [0, 0, 1],
      layer: 0.5,
      zBias: 0,
      noShadow: true,
      tag: 'insert-card'
    });
    // Card border & subtle note lines while visible above the pocket
    if (pCard < 0.99) {
      const cardEdge = 'rgba(132, 96, 62, 0.58)';
      const zCardLine = zCard + 0.045;
      perimeter.push(
        { a: liftPt(cardPts[0]), b: liftPt(cardPts[1]), color: cardEdge, width: 1.5, zTol: 0.06 },
        { a: liftPt(cardPts[1]), b: liftPt(cardPts[2]), color: cardEdge, width: 1.5, zTol: 0.06 },
        { a: liftPt(cardPts[2]), b: liftPt(cardPts[3]), color: cardEdge, width: 1.5, zTol: 0.06 },
        { a: liftPt(cardPts[3]), b: liftPt(cardPts[0]), color: cardEdge, width: 1.5, zTol: 0.06 }
      );
      const lineY1 = cardCy - hch * 0.34;
      const lineY2 = cardCy - hch * 0.02;
      creases.push(
        { a: [-hcw * 0.58, lineY1, zCardLine], b: [hcw * 0.58, lineY1, zCardLine], color: 'rgba(160, 126, 92, 0.45)', width: 1.2, zTol: 0.06 },
        { a: [-hcw * 0.42, lineY2, zCardLine], b: [hcw * 0.42, lineY2, zCardLine], color: 'rgba(160, 126, 92, 0.45)', width: 1.2, zTol: 0.06 }
      );
    }
  }

  // Creases & card guide outline
  const pushCrease = (a, b) => creases.push({ a: liftPt(a), b: liftPt(b), zTol: 0.06 });
  if (stepIdx === 0) {
    // Dashed center card guide on flat diamond
    pushDashedRect(creases, hw, hh, 0.04, 'rgba(184, 92, 56, 0.72)', 1.7);
  } else {
    // Envelope hinge creases
    pushCrease(lPts[0], lPts[1]);
    pushCrease(rPts[0], rPts[4]);
    pushCrease(bPts[0], bPts[1]);
    pushCrease(tPts[0], tPts[4]);
  }

  // Crisp outer & folded flap perimeters (tight zTol prevents X-ray bleed across thin Kraft layers)
  const pushPerim = (a, b) => perimeter.push({ a: liftPt(a), b: liftPt(b), zTol: 0.09 });

  // Left flap outer edges
  pushPerim(lPts[2], lPts[3]);
  pushPerim(lPts[3], lPts[4]);
  if (angL > 0.05) {
    pushPerim(lPts[0], lPts[1]);
  }
  if (angB < 0.05) {
    pushPerim(blPts[1], blPts[2]);
    if (angL > 0.05) pushPerim(blPts[0], blPts[1]);
  }
  if (angT < 0.05) {
    pushPerim(tlPts[1], tlPts[2]);
    if (angL > 0.05) pushPerim(tlPts[0], tlPts[2]);
  }

  // Right flap outer edges
  pushPerim(rPts[1], rPts[2]);
  pushPerim(rPts[2], rPts[3]);
  if (angR > 0.05) {
    pushPerim(rPts[0], rPts[4]);
  }
  if (angB < 0.05) {
    pushPerim(brPts[1], brPts[2]);
    if (angR > 0.05) pushPerim(brPts[0], brPts[2]);
  }
  if (angT < 0.05) {
    pushPerim(trPts[1], trPts[2]);
    if (angR > 0.05) pushPerim(trPts[0], trPts[1]);
  }

  // Bottom flap outer edges
  pushPerim(bPts[1], bPts[2]);
  pushPerim(bPts[2], bPts[3]);
  pushPerim(bPts[3], bPts[4]);
  pushPerim(bPts[4], bPts[0]);
  if (angB > 0.05) {
    pushPerim(bPts[0], bPts[1]);
  }

  // Top flap outer edges
  pushPerim(tPts[0], tPts[1]);
  pushPerim(tPts[1], tPts[2]);
  pushPerim(tPts[2], tPts[3]);
  pushPerim(tPts[3], tPts[4]);
  if (angT > 0.05) {
    pushPerim(tPts[0], tPts[4]);
  }

  // Lower seam tape strips (2 strips on left & right diagonal bottom seams, visible after Step 2 t > 0.88)
  if ((stepIdx === 2 && animT > 0.88) || stepIdx >= 3) {
    const f = 0.28;
    const tipY = 2 * hh - R;
    const seamLx = lerp(-hw, 0, f);
    const seamLy = lerp(hh - m, tipY, f);
    const seamRx = lerp(hw, 0, f);
    const seamRy = seamLy;
    tapes.push(
      { pos: [seamLx, seamLy, zB + 0.08], tangent: [1, 1, 0], w: 30, h: 12 },
      { pos: [seamRx, seamRy, zB + 0.08], tangent: [-1, 1, 0], w: 30, h: 12 }
    );
  }

  // Final seal tape strip on top flap tip (Step 3 t > 0.88)
  if (stepIdx === 3 && animT > 0.88) {
    const topTipY = -2 * hh + R;
    tapes.push({
      pos: [0, topTipY, zT + 0.1],
      tangent: [1, 0, 0],
      w: 34,
      h: 13
    });
  }

  // Grounded shadow follows the diamond footprint at Step 0 and shrinks to envelope footprint once closed
  const shadowPts =
    stepIdx === 0
      ? [[-R, 0, 0], [0, -R, 0], [R, 0, 0], [0, R, 0]]
      : [[-hw, -hh, 0], [hw, -hh, 0], [hw, hh, 0], [-hw, hh, 0]];

  const spanX = R * 2.12;
  const spanY = R * 1.62;
  const proj = makeOrthoProjector(spanX, spanY, { cyRatio: 0.57 });

  const badgeText =
    `Sheet ${fmtNum(S, unit)} × ${fmtLen(S, unit)} · ${fmtEnvelopeDims(dims, unit)}`;

  return {
    proj,
    scene: {
      autoFlatShadows: stepIdx <= 2,
      shadows: [{ pts: shadowPts, ox: 5, oy: 7, blur: 14, alpha: 0.18 }],
      panels,
      creases,
      perimeter,
      tapes,
      badgeText
    }
  };
}

export function buildDoneScene(dims, unit = 'cm') {
  const { w, h } = dims;
  const hw = w / 2;
  const hh = h / 2;
  const { R } = calcEnvelopeSquare(dims);
  const m = Math.max(0.05, R - hw - hh);

  const leftTipX = R - 2 * hw;
  const rightTipX = 2 * hw - R;
  const botTipY = 2 * hh - R;
  const topTipY = -2 * hh + R;

  const boxRadius = Math.hypot(hw, hh) * 1.32;
  const proj = makeOrthoProjector(boxRadius * 2.18, boxRadius * 1.54, {
    cyRatio: 0.54
  });

  const zDoneL = 0.11;
  const zDoneR = 0.22;
  const zDoneB = 0.33;
  const zDoneT = 0.44;
  const doneLift = 0.045;

  const panels = [
    // Underlying kraft envelope body (prevents any center hairline gap)
    {
      pts: [[-hw, -hh, 0], [hw, -hh, 0], [hw, hh, 0], [-hw, hh, 0]],
      side: 'kraft',
      normal: [0, 0, 1],
      tint: 0.94,
      layer: 0,
      zBias: 0,
      tag: 'done-base'
    },
    // Folded left side flap
    {
      pts: [[-hw, -hh, zDoneL], [-hw + m, -hh, zDoneL], [leftTipX, 0, zDoneL], [-hw + m, hh, zDoneL], [-hw, hh, zDoneL]],
      side: 'kraft',
      normal: [0, 0, 1],
      tint: 0.97,
      layer: 1,
      zBias: 0,
      tag: 'done-left'
    },
    // Folded right side flap
    {
      pts: [[hw, -hh, zDoneR], [hw, hh, zDoneR], [hw - m, hh, zDoneR], [rightTipX, 0, zDoneR], [hw - m, -hh, zDoneR]],
      side: 'kraft',
      normal: [0, 0, 1],
      tint: 0.99,
      layer: 2,
      zBias: 0,
      tag: 'done-right'
    },
    // Folded bottom triangle pocket flap
    {
      pts: [[-hw, hh, zDoneB], [-hw, hh - m, zDoneB], [0, botTipY, zDoneB], [hw, hh - m, zDoneB], [hw, hh, zDoneB]],
      side: 'kraft',
      normal: [0, 0, 1],
      tint: 1.02,
      layer: 3,
      zBias: 0,
      tag: 'done-bottom'
    },
    // Overlapping top triangle seal flap
    {
      pts: [[-hw, -hh, zDoneT], [hw, -hh, zDoneT], [hw, -hh + m, zDoneT], [0, topTipY, zDoneT], [-hw, -hh + m, zDoneT]],
      side: 'kraft',
      normal: [0, 0, 1],
      tint: 1.07,
      layer: 4,
      zBias: 0,
      tag: 'done-top'
    }
  ];

  const zTopLine = zDoneT + doneLift;
  const zBotLine = zDoneB + doneLift;
  const zLeftLine = zDoneL + doneLift;
  const zRightLine = zDoneR + doneLift;

  const perimeter = [
    // Outer envelope rectangle
    { a: [-hw, -hh, zTopLine], b: [hw, -hh, zTopLine], zTol: 0.09 },
    { a: [hw, -hh, zTopLine], b: [hw, hh, zTopLine], zTol: 0.09 },
    { a: [hw, hh, zTopLine], b: [-hw, hh, zTopLine], zTol: 0.09 },
    { a: [-hw, hh, zTopLine], b: [-hw, -hh, zTopLine], zTol: 0.09 },
    // Bottom triangle seam
    { a: [-hw, hh - m, zBotLine], b: [0, botTipY, zBotLine], zTol: 0.09 },
    { a: [hw, hh - m, zBotLine], b: [0, botTipY, zBotLine], zTol: 0.09 },
    // Top triangle overlapping flap
    { a: [-hw, -hh + m, zTopLine], b: [0, topTipY, zTopLine], zTol: 0.09 },
    { a: [hw, -hh + m, zTopLine], b: [0, topTipY, zTopLine], zTol: 0.09 }
  ];

  const creases = [
    { a: [-hw + m, hh, zLeftLine], b: [leftTipX, 0, zLeftLine], zTol: 0.06 },
    { a: [-hw + m, -hh, zLeftLine], b: [leftTipX, 0, zLeftLine], zTol: 0.06 },
    { a: [hw - m, hh, zRightLine], b: [rightTipX, 0, zRightLine], zTol: 0.06 },
    { a: [hw - m, -hh, zRightLine], b: [rightTipX, 0, zRightLine], zTol: 0.06 }
  ];

  const f = 0.28;
  const seamLx = lerp(-hw, 0, f);
  const seamLy = lerp(hh - m, botTipY, f);
  const seamRx = lerp(hw, 0, f);

  const tapes = [
    { pos: [seamLx, seamLy, zDoneB + 0.06], tangent: [1, 1, 0], w: 32, h: 12 },
    { pos: [seamRx, seamLy, zDoneB + 0.06], tangent: [-1, 1, 0], w: 32, h: 12 },
    { pos: [0, topTipY, zDoneT + 0.06], tangent: [1, 0, 0], w: 36, h: 14 }
  ];

  return {
    proj,
    scene: {
      autoFlatShadows: false,
      shadows: [{
        pts: [[-hw, -hh, 0], [hw, -hh, 0], [hw, hh, 0], [-hw, hh, 0]],
        ox: 6,
        oy: 9,
        blur: 16,
        alpha: 0.22
      }],
      panels,
      creases,
      perimeter,
      tapes,
      confetti: true,
      badgeText: fmtEnvelopeDims(dims, unit)
    }
  };
}

export function renderStep(canvas, dims, stepIdx, animT, unit = 'cm', shapeId = 'envelope') {
  const { proj, scene } = buildStepScene(dims, stepIdx, animT, unit, shapeId);
  renderScene25D(canvas, proj, scene);
}

export function renderDone(canvas, dims, unit = 'cm', shapeId = 'envelope') {
  const { proj, scene } = buildDoneScene(dims, unit, shapeId);
  renderScene25D(canvas, proj, scene);
}
