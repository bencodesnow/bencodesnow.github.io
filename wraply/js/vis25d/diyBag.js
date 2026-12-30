// ============================================================================
// Wraply — 2.5D Soft / Odd Gift DIY Gusseted Gift Bag (6 Steps + Done)
// Note: Step 0 (bag-tube) IS animated!
// ============================================================================

import { fmtLen } from '../data.js';
import {
  add,
  lerp,
  phase,
  rotateAroundAxis,
  fmtNum,
  fmtDims,
  makeOrthoProjector,
  makeSoftBundleSolid,
  renderScene25D
} from './engine.js';

export function calcDiyBagSheet(dims) {
  const { l, w, h } = dims;
  const baseFold = Math.round(h + 2);
  const paperW = Math.ceil(2 * (w + h) + 9);
  const paperL = Math.ceil(l + baseFold + 10);
  const tubeW = (paperW - 3) / 2;
  const bagD = baseFold;
  const bagW = Math.max(w * 0.9, tubeW - bagD);
  const bagH = Math.max(l + 6, paperL - baseFold * 0.5);
  return { paperW, paperL, baseFold, tubeW, bagW, bagD, bagH };
}

function buildStandingBagScene(dims, stepIdx, animT, unit, shapeId, isDone = false) {
  const { l, w, h } = dims;
  const { paperW, paperL, tubeW, bagW, bagD, bagH } = calcDiyBagSheet(dims);
  const cuffH = Math.max(3.5, Math.min(5.8, bagH * 0.13));

  const isStep4 = stepIdx === 4 && !isDone;
  const pTilt = isStep4 ? phase(animT, 0.0, 0.42) : 1;
  const pPop = isStep4 ? phase(animT, 0.25, 0.65) : 1;
  const pDrop = isStep4 ? phase(animT, 0.65, 1.0) : 0;

  const pPinch = isDone ? 1 : stepIdx === 5 ? phase(animT, 0.0, 0.35) : 0;
  const pCuff = isDone ? 1 : stepIdx === 5 ? phase(animT, 0.35, 0.85) : 0;

  const curW = lerp(tubeW, bagW, pPop);
  const curD = lerp(0.6, bagD, pPop);
  const hw = curW / 2;
  const hdBot = curD / 2;
  const hdTop = lerp(hdBot, 0.32, pPinch);
  const vInBot = lerp(0, bagD * 0.15, pPop);
  const vInTop = lerp(vInBot, Math.min(hw * 0.24, bagD * 0.35), pPinch);

  const zBodyTop = isStep4 ? bagH : bagH - cuffH;

  // Tilt transform for Step 4 (tilts smoothly from flat on mat to standing upright on z = 0)
  const tiltAng = (1 - pTilt) * (Math.PI / 2);
  const shiftY = (1 - pTilt) * (bagH * 0.46);
  const xf = (p) => {
    if (tiltAng < 1e-6) return p;
    const q = rotateAroundAxis(p, [0, 0, 0], [1, 0, 0], tiltAng);
    return [q[0], q[1] + shiftY, q[2] + hdBot * (1 - pTilt)];
  };

  const panels = [];
  const creases = [];
  const perimeter = [];
  const tapes = [];

  const pushPanel = (pts, opts = {}) => panels.push({ ...opts, pts: pts.map(xf) });
  const pushCrease = (a, b) => creases.push([xf(a), xf(b)]);
  const pushPerim = (a, b) => perimeter.push([xf(a), xf(b)]);

  // Key corners at base (z = 0) and body top (z = zBodyTop)
  const bFL = [-hw, hdBot, 0];
  const bFR = [hw, hdBot, 0];
  const bBR = [hw, -hdBot, 0];
  const bBL = [-hw, -hdBot, 0];
  const bML = [-hw + vInBot, 0, 0];
  const bMR = [hw - vInBot, 0, 0];

  const tFL = [-hw, hdTop, zBodyTop];
  const tFR = [hw, hdTop, zBodyTop];
  const tBR = [hw, -hdTop, zBodyTop];
  const tBL = [-hw, -hdTop, zBodyTop];
  const tML = [-hw + vInTop, 0, zBodyTop];
  const tMR = [hw - vInTop, 0, zBodyTop];

  // Bottom inside floor (Cream inside up)
  pushPanel([bBL, bBR, bFR, bFL], { layer: 0.5, side: 'cream', tag: 'bag-floor' });

  // Front wall (+Y): inward normal -Y -> Kraft outside, Cream inside
  pushPanel([bFL, bFR, tFR, tFL], { layer: 2, tint: 1.02, tag: 'bag-front' });
  // Back wall (-Y): inward normal +Y -> Kraft outside, Cream inside
  pushPanel([bBR, bBL, tBL, tBR], { layer: 1.8, tint: 0.96, tag: 'bag-back' });

  // Left V-gusset (front-left & back-left halves): inward normal -> Kraft outside, Cream inside
  pushPanel([bML, bFL, tFL, tML], { layer: 1.9, tint: 0.94, tag: 'bag-gus-LF' });
  pushPanel([bBL, bML, tML, tBL], { layer: 1.9, tint: 0.91, tag: 'bag-gus-LB' });

  // Right V-gusset (front-right split along diagonal so pinched upper fold can't flip visible lower face to Cream)
  pushPanel([bFR, bMR, tMR], { layer: 1.9, tint: 0.97, tag: 'bag-gus-RF' });
  pushPanel([bFR, tMR, tFR], { layer: 1.9, tint: 0.97, tag: 'bag-gus-RF-top' });
  pushPanel([bMR, bBR, tBR, tMR], { layer: 1.9, tint: 0.93, tag: 'bag-gus-RB' });

  // Crisp bag structural edges & V-gusset crease lines
  pushPerim(bFL, bFR);
  pushPerim(bFR, bMR);
  pushPerim(bMR, bBR);
  pushPerim(bBR, bBL);
  pushPerim(bBL, bML);
  pushPerim(bML, bFL);

  pushPerim(bFL, tFL);
  pushPerim(bFR, tFR);
  pushPerim(bBR, tBR);
  pushPerim(bBL, tBL);
  pushCrease(bML, tML);
  pushCrease(bMR, tMR);

  if (isStep4) {
    // Open bag rim perimeter
    pushPerim(tFL, tFR);
    pushPerim(tFR, tMR);
    pushPerim(tMR, tBR);
    pushPerim(tBR, tBL);
    pushPerim(tBL, tML);
    pushPerim(tML, tFL);
  } else {
    // Step 5 (bag-seal) & Done: Top cuff folding cleanly over!
    // Fold toward +Y in Step 5 so user sees seal; neatly over -Y in Done
    const foldSign = isDone ? -1 : 1;
    const wallAng = Math.PI - Math.atan2(Math.max(0, hdBot - hdTop), zBodyTop);
    const cuffAng = pCuff * wallAng;
    const hingeO = [0, hdTop * foldSign, zBodyTop];
    const axis = [-foldSign, 0, 0];

    const cL0 = [-hw, hdTop * foldSign, zBodyTop];
    const cR0 = [hw, hdTop * foldSign, zBodyTop];
    const cR1Raw = rotateAroundAxis([hw, hdTop * foldSign, zBodyTop + cuffH], hingeO, axis, cuffAng);
    const cL1Raw = rotateAroundAxis([-hw, hdTop * foldSign, zBodyTop + cuffH], hingeO, axis, cuffAng);
    // Clear the tapered front/back wall cleanly outside (yFront(z) + 0.25 / -yBack(z) - 0.25)
    const yPush = foldSign * 0.28 * pCuff;
    const cL1 = [cL1Raw[0], cL1Raw[1] + yPush, cL1Raw[2]];
    const cR1 = [cR1Raw[0], cR1Raw[1] + yPush, cR1Raw[2]];

    // Cuff outer panel (Kraft outside)
    const cuffPts = foldSign > 0 ? [cR0, cL0, cL1, cR1] : [cL0, cR0, cR1, cL1];
    pushPanel(cuffPts, {
      layer: 4.5,
      side: 'kraft',
      tint: 1.05,
      tag: 'bag-cuff'
    });
    pushCrease(tFL, tFR);
    pushCrease(tBL, tBR);
    pushPerim(cL0, cL1);
    pushPerim(cL1, cR1);
    pushPerim(cR1, cR0);

    // Final center seal tape on Step 5
    if (!isDone && animT > 0.88) {
      tapes.push({
        pos: [0, (cL1[1] + cR1[1]) / 2 + 0.35, cL1[2]],
        tangent: [1, 0, 0],
        w: 40,
        h: 15
      });
    }
  }

  // Soft plush gift bundle dropping cleanly inside during Step 4 (pDrop: 0 -> 1)
  let solidFaces = [];
  let solidEdges = [];
  if (isStep4 && animT > 0.52) {
    const giftH = Math.min(bagH * 0.62, l * 0.72);
    const giftW = Math.min(bagW * 0.84, w * 0.86);
    const giftD = Math.min(bagD * 0.8, h * 0.82);
    const zStart = bagH + giftH * 0.62;
    const zEnd = giftH * 0.52 + 0.8;
    const zCur = lerp(zStart, zEnd, pDrop);
    const softGift = makeSoftBundleSolid(giftW, giftD, giftH, {
      center: [0, 0, zCur]
    });
    solidFaces = softGift.faces;
    solidEdges = softGift.edges;
  }

  // Ground shadow
  const shadowPts = [bBL, bBR, bFR, bFL].map((p) => {
    const q = xf(p);
    return [q[0], q[1], 0];
  });

  const frameH = isStep4 ? bagH + l * 0.45 : bagH + cuffH * 0.9;
  const spanX = Math.max(tubeW * 1.4, bagW * 1.7 + bagD * 1.2);
  const spanY = Math.max(paperL * 0.88, frameH * 1.12 + bagD * 0.9);
  const proj = makeOrthoProjector(spanX, spanY, {
    cyRatio: isStep4 ? lerp(0.55, 0.74, pTilt) : 0.76,
    centerZ: isStep4 ? lerp(0, bagH * 0.14, pTilt) : bagH * 0.14
  });

  const badgeText = isDone
    ? fmtDims(shapeId, dims, unit)
    : `Sheet ${fmtNum(paperW, unit)} × ${fmtLen(paperL, unit)} · Gift ${fmtDims(shapeId, dims, unit)}`;

  return {
    proj,
    scene: {
      autoFlatShadows: false,
      shadows: [{ pts: shadowPts, ox: 6, oy: 9, blur: 17, alpha: 0.24 }],
      solidFaces,
      panels,
      solidEdges,
      creases,
      perimeter,
      tapes,
      confetti: isDone,
      badgeText
    }
  };
}

export function buildStepScene(dims, stepIdx, animT, unit = 'cm', shapeId = 'soft') {
  if (stepIdx >= 4) {
    return buildStandingBagScene(dims, stepIdx, animT, unit, shapeId, false);
  }

  const { paperW, paperL, baseFold, tubeW, bagW } = calcDiyBagSheet(dims);
  const hpW = paperW / 2;
  const hpL = paperL / 2;
  const htW = tubeW / 2;
  const hbW = bagW / 2;
  const eps = 0.18;

  const panels = [];
  const creases = [];
  const perimeter = [];
  const tapes = [];

  if (stepIdx === 0) {
    // Step 0 (bag-tube) — ANIMATED! Left & right edges fold 180° inward to overlap in center
    const aL = phase(animT, 0.0, 0.44) * Math.PI;
    const aR = phase(animT, 0.42, 0.85) * Math.PI;

    // Center panel (flat on mat, Cream inside up)
    panels.push({
      pts: [[-htW, -hpL, 0], [htW, -hpL, 0], [htW, hpL, 0], [-htW, hpL, 0]],
      layer: 0,
      tag: 'bag-center'
    });

    // Left flap folding around x = -htW
    const lLift = eps * 1.1 * Math.sin(aL / 2);
    const lO = [-htW, 0, 0];
    const lA = [-htW, -hpL, lLift];
    const lB = [-htW, hpL, lLift];
    const lC = add(rotateAroundAxis([-hpW, hpL, 0], lO, [0, 1, 0], aL), [0, 0, lLift]);
    const lD = add(rotateAroundAxis([-hpW, -hpL, 0], lO, [0, 1, 0], aL), [0, 0, lLift]);
    panels.push({ pts: [lD, lA, lB, lC], layer: 1.5, tag: 'bag-left-flap' });

    // Right flap folding around x = +htW (higher zLift so it overlaps cleanly over left!)
    const rLift = eps * 2.4 * Math.sin(aR / 2);
    const rO = [htW, 0, 0];
    const rA = [htW, -hpL, rLift];
    const rB = [htW, hpL, rLift];
    const rC = add(rotateAroundAxis([hpW, hpL, 0], rO, [0, -1, 0], aR), [0, 0, rLift]);
    const rD = add(rotateAroundAxis([hpW, -hpL, 0], rO, [0, -1, 0], aR), [0, 0, rLift]);
    panels.push({ pts: [rA, rD, rC, rB], layer: 2.8, tint: 1.03, tag: 'bag-right-flap' });

    creases.push([[-htW, -hpL, 0], [-htW, hpL, 0]], [[htW, -hpL, 0], [htW, hpL, 0]]);
    perimeter.push(
      [[-htW, -hpL, 0], [htW, -hpL, 0]],
      [[-htW, hpL, 0], [htW, hpL, 0]],
      [lA, lD],
      [lD, lC],
      [lC, lB],
      [rA, rD],
      [rD, rC],
      [rC, rB]
    );

    if (animT > 0.88) {
      tapes.push(
        { pos: [0, -hpL * 0.42, rLift + 0.25], tangent: [1, 0, 0], w: 38, h: 14 },
        { pos: [0, hpL * 0.42, rLift + 0.25], tangent: [1, 0, 0], w: 38, h: 14 }
      );
    }
  } else if (stepIdx === 1) {
    // Step 1 (bag-base-open): Bottom folds up by baseFold (0..0.42), then opens into wide hexagon (0.42..1.0)
    const pFold = phase(animT, 0.0, 0.42);
    const pOpen = phase(animT, 0.42, 1.0);
    const yFold = hpL - baseFold;

    // Upper tube body (flat Kraft side up)
    panels.push({
      pts: [[-htW, -hpL, 0.3], [htW, -hpL, 0.3], [htW, yFold, 0.3], [-htW, yFold, 0.3]],
      side: 'kraft',
      normal: [0, 0, 1],
      layer: 1,
      tag: 'tube-body'
    });
    // Back tube seam & tapes on upper portion
    creases.push([[1.4, -hpL, 0.34], [1.4, yFold - baseFold * 0.6, 0.34]]);
    tapes.push({ pos: [0, -hpL * 0.35, 0.45], tangent: [1, 0, 0], w: 36, h: 14 });
    perimeter.push(
      [[-htW, -hpL, 0.3], [htW, -hpL, 0.3]],
      [[-htW, -hpL, 0.3], [-htW, yFold, 0.3]],
      [[htW, -hpL, 0.3], [htW, yFold, 0.3]]
    );

    if (pOpen < 0.02) {
      // Phase 1: Bottom section folding 180° up onto seam side
      const ang = pFold * Math.PI;
      const zLift = 0.45 * Math.sin(ang / 2);
      const O = [0, yFold, 0.3];
      const fA = [-htW, yFold, 0.3 + zLift];
      const fB = [htW, yFold, 0.3 + zLift];
      const fC = add(rotateAroundAxis([htW, hpL, 0.3], O, [1, 0, 0], ang), [0, 0, zLift]);
      const fD = add(rotateAroundAxis([-htW, hpL, 0.3], O, [1, 0, 0], ang), [0, 0, zLift]);
      panels.push({ pts: [fA, fB, fC, fD], side: 'kraft', layer: 2.5, tint: 1.04, tag: 'base-fold' });
      creases.push([fA, fB]);
      perimeter.push([fA, fD], [fD, fC], [fC, fB]);
    } else {
      // Phase 2: Folded pocket opens & flattens smoothly into a wide hexagon with pointed side corners
      const hexHalfY = baseFold * 0.56;
      const yTop = lerp(yFold - baseFold, yFold - hexHalfY, pOpen);
      const yBot = lerp(yFold, yFold + hexHalfY, pOpen);
      const xFlat = lerp(htW, hbW, pOpen);
      const xTip = lerp(htW, hbW + baseFold * 0.72, pOpen);
      const zHex = 0.72 + Math.sin(pOpen * Math.PI) * (baseFold * 0.24);

      const hTL = [-xFlat, yTop, zHex];
      const hTR = [xFlat, yTop, zHex];
      const hMR = [xTip, yFold, 0.65];
      const hBR = [xFlat, yBot, zHex];
      const hBL = [-xFlat, yBot, zHex];
      const hML = [-xTip, yFold, 0.65];

      // Opened hexagon pocket (transitions smoothly to Cream inside!)
      const hexSide = pOpen > 0.28 ? 'cream' : 'kraft';
      panels.push({
        pts: [hTL, hTR, hMR, hBR, hBL, hML],
        side: hexSide,
        normal: [0, 0, 1],
        layer: 3,
        tag: 'base-hexagon'
      });

      // Diamond crease lines inside hexagon
      creases.push([hTL, hBL], [hTR, hBR], [hML, hMR]);
      perimeter.push([hTL, hTR], [hTR, hMR], [hMR, hBR], [hBR, hBL], [hBL, hML], [hML, hTL]);
    }
  } else if (stepIdx === 2) {
    // Step 2 (bag-base-tape): Upper & lower trapezoid flaps of hexagon fold inward & tape
    const yFold = hpL - baseFold;
    const hexHalfY = baseFold * 0.58;
    const xTip = hbW + baseFold * 0.72;
    const yTop = yFold - hexHalfY;
    const yBot = yFold + hexHalfY;
    const yHingeTop = yFold - hexHalfY * 0.46;
    const yHingeBot = yFold + hexHalfY * 0.46;
    const xHinge = lerp(hbW, xTip, 0.54);

    const pTop = phase(animT, 0.0, 0.42);
    const pBot = phase(animT, 0.42, 0.85);

    // Upper flat tube body
    panels.push({
      pts: [[-htW, -hpL, 0.3], [htW, -hpL, 0.3], [htW, yFold, 0.3], [-htW, yFold, 0.3]],
      side: 'kraft',
      normal: [0, 0, 1],
      layer: 1,
      tag: 'tube-body'
    });
    creases.push([[1.4, -hpL, 0.34], [1.4, yTop, 0.34]]);
    tapes.push({ pos: [0, -hpL * 0.38, 0.45], tangent: [1, 0, 0], w: 34, h: 13 });
    perimeter.push(
      [[-htW, -hpL, 0.3], [htW, -hpL, 0.3]],
      [[-htW, -hpL, 0.3], [-htW, yFold, 0.3]],
      [[htW, -hpL, 0.3], [htW, yFold, 0.3]]
    );

    // Static middle band of the opened cream hexagon (between yHingeTop and yHingeBot)
    const mTL = [-xHinge, yHingeTop, 0.65];
    const mTR = [xHinge, yHingeTop, 0.65];
    const mMR = [xTip, yFold, 0.65];
    const mBR = [xHinge, yHingeBot, 0.65];
    const mBL = [-xHinge, yHingeBot, 0.65];
    const mML = [-xTip, yFold, 0.65];
    panels.push({
      pts: [mTL, mTR, mMR, mBR, mBL, mML],
      side: 'cream',
      normal: [0, 0, 1],
      layer: 2,
      tag: 'hex-center'
    });
    perimeter.push([mTR, mMR], [mMR, mBR], [mBL, mML], [mML, mTL]);

    // Upper trapezoid flap folding downward 180° around y = yHingeTop
    const aTop = pTop * Math.PI;
    const topLift = 0.25 * Math.sin(aTop / 2);
    const topO = [0, yHingeTop, 0.65];
    const uA = [-xHinge, yHingeTop, 0.65 + topLift];
    const uB = [xHinge, yHingeTop, 0.65 + topLift];
    const uC = add(rotateAroundAxis([hbW, yTop - 1.1, 0.65], topO, [-1, 0, 0], aTop), [0, 0, topLift]);
    const uD = add(rotateAroundAxis([-hbW, yTop - 1.1, 0.65], topO, [-1, 0, 0], aTop), [0, 0, topLift]);
    panels.push({ pts: [uD, uC, uB, uA], layer: 3.2, tint: 1.0, tag: 'hex-top-flap' });
    creases.push([uA, uB]);
    perimeter.push([uA, uD], [uD, uC], [uC, uB]);

    // Lower trapezoid flap folding upward 180° around y = yHingeBot (overlaps upper flap)
    const aBot = pBot * Math.PI;
    const botLift = 0.55 * Math.sin(aBot / 2);
    const botO = [0, yHingeBot, 0.65];
    const lA = [-xHinge, yHingeBot, 0.65 + botLift];
    const lB = [xHinge, yHingeBot, 0.65 + botLift];
    const lC = add(rotateAroundAxis([hbW, yBot + 1.1, 0.65], botO, [1, 0, 0], aBot), [0, 0, botLift]);
    const lD = add(rotateAroundAxis([-hbW, yBot + 1.1, 0.65], botO, [1, 0, 0], aBot), [0, 0, botLift]);
    panels.push({ pts: [lA, lB, lC, lD], layer: 4.5, tint: 1.04, tag: 'hex-bot-flap' });
    creases.push([lA, lB]);
    perimeter.push([lA, lD], [lD, lC], [lC, lB]);

    // 2 base tape strips sealing the center overlap
    if (animT > 0.88) {
      tapes.push(
        { pos: [-hbW * 0.46, yFold, 1.4], tangent: [0, 1, 0], w: 34, h: 14 },
        { pos: [hbW * 0.46, yFold, 1.4], tangent: [0, 1, 0], w: 34, h: 14 }
      );
    }
  } else {
    // Step 3 (bag-gussets): Left & right outer edges fold inward (0..0.45), hold (0.45..0.55), unfold (0.55..1.0)
    const foldIn = animT <= 0.5
      ? phase(animT, 0.0, 0.45)
      : 1 - phase(animT, 0.55, 1.0);
    const gusAng = foldIn * ((165 * Math.PI) / 180);
    const yMin = -hpL;
    const yMax = hpL - baseFold * 0.55;

    // Center flat bag body (x in [-hbW, +hbW])
    panels.push({
      pts: [[-hbW, yMin, 0.3], [hbW, yMin, 0.3], [hbW, yMax, 0.3], [-hbW, yMax, 0.3]],
      side: 'kraft',
      normal: [0, 0, 1],
      layer: 1,
      tag: 'bag-gusset-mid'
    });
    creases.push([[1.4, yMin, 0.34], [1.4, yMax - baseFold * 0.5, 0.34]]);

    // Left outer strip (x in [-htW, -hbW]) hinged along x = -hbW
    const gLift = 0.28 * Math.sin(gusAng / 2);
    const gLA = [-hbW, yMin, 0.3 + gLift];
    const gLB = [-hbW, yMax, 0.3 + gLift];
    const gLC = add(rotateAroundAxis([-htW, yMax, 0.3], [-hbW, 0, 0.3], [0, 1, 0], gusAng), [0, 0, gLift]);
    const gLD = add(rotateAroundAxis([-htW, yMin, 0.3], [-hbW, 0, 0.3], [0, 1, 0], gusAng), [0, 0, gLift]);
    panels.push({ pts: [gLD, gLA, gLB, gLC], side: 'kraft', layer: 2.5, tint: 1.04, tag: 'bag-gus-L' });

    // Right outer strip (x in [hbW, htW]) hinged along x = +hbW
    const gRA = [hbW, yMin, 0.3 + gLift];
    const gRB = [hbW, yMax, 0.3 + gLift];
    const gRC = add(rotateAroundAxis([htW, yMax, 0.3], [hbW, 0, 0.3], [0, -1, 0], gusAng), [0, 0, gLift]);
    const gRD = add(rotateAroundAxis([htW, yMin, 0.3], [hbW, 0, 0.3], [0, -1, 0], gusAng), [0, 0, gLift]);
    panels.push({ pts: [gRA, gRD, gRC, gRB], side: 'kraft', layer: 2.5, tint: 1.04, tag: 'bag-gus-R' });

    // Crisp vertical gusset crease lines along x = ±hbW
    creases.push(
      { a: [-hbW, yMin, 0.36], b: [-hbW, yMax, 0.36], color: '#845930', width: 1.9, zTol: 0.25 },
      { a: [hbW, yMin, 0.36], b: [hbW, yMax, 0.36], color: '#845930', width: 1.9, zTol: 0.25 }
    );
    perimeter.push(
      [[-hbW, yMin, 0.3], [hbW, yMin, 0.3]],
      [[-hbW, yMax, 0.3], [hbW, yMax, 0.3]],
      [gLA, gLD],
      [gLD, gLC],
      [gLC, gLB],
      [gRA, gRD],
      [gRD, gRC],
      [gRC, gRB]
    );
  }

  const isWide = stepIdx === 0;
  const spanW = isWide ? paperW * 1.04 : (tubeW + baseFold * 0.9) * 1.24;
  const spanL = paperL * 1.06;
  const spanX = spanW * 0.92 + spanL * 0.56;
  const spanY = spanW * 0.36 + spanL * 0.64 + 10;

  const proj = makeOrthoProjector(spanX, spanY, { cyRatio: 0.55 });

  const badgeText =
    `Sheet ${fmtNum(paperW, unit)} × ${fmtLen(paperL, unit)} · ` +
    `Gift ${fmtDims(shapeId, dims, unit)}`;

  return {
    proj,
    scene: {
      shadows: [{
        pts: [[-htW, -hpL, 0], [htW, -hpL, 0], [htW, hpL, 0], [-htW, hpL, 0]],
        ox: 5,
        oy: 8,
        blur: 14,
        alpha: 0.18
      }],
      panels,
      creases,
      perimeter,
      tapes,
      badgeText
    }
  };
}

export function buildDoneScene(dims, unit = 'cm', shapeId = 'soft') {
  return buildStandingBagScene(dims, 5, 1, unit, shapeId, true);
}

export function renderStep(canvas, dims, stepIdx, animT, unit = 'cm', shapeId = 'soft') {
  const { proj, scene } = buildStepScene(dims, stepIdx, animT, unit, shapeId);
  renderScene25D(canvas, proj, scene);
}

export function renderDone(canvas, dims, unit = 'cm', shapeId = 'soft') {
  const { proj, scene } = buildDoneScene(dims, unit, shapeId);
  renderScene25D(canvas, proj, scene);
}
