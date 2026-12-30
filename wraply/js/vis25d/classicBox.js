// ============================================================================
// Wraply — 2.5D Classic Crisp-Corner Box Wrap (6 Steps + Done)
// ============================================================================

import { fmtLen } from '../data.js';
import {
  add,
  mul,
  lerp,
  phase,
  rotateAroundAxis,
  fmtNum,
  fmtDims,
  makeOrthoProjector,
  makeBoxSolid,
  renderScene25D
} from './engine.js';

export function calcClassicBoxSheet(dims) {
  const { l, w, h } = dims;
  const paperW = Math.ceil(2 * (w + h) + 4);
  const endOverhang = Math.max(4, Math.round(h * 0.75 * 10) / 10);
  const paperL = Math.ceil(l + 2 * endOverhang);
  return { paperW, paperL, endOverhang };
}

export function buildStepScene(dims, stepIdx, animT, unit = 'cm', shapeId = 'box') {
  const { l, w, h } = dims;
  const hw = w / 2;
  const hl = l / 2;
  const { paperW, paperL, endOverhang } = calcClassicBoxSheet(dims);
  // Guard slim gifts (h = 2-4 cm) and narrow boxes so folded flaps stay inside [0, h] and never invert
  const ext = Math.min(endOverhang, Math.max(h * 0.92, h - 0.15), hw * 1.45);
  const sideTopReach = paperW / 2 - hw - h; // reaches across top past center (~w/2 + 2)
  const seamCount = l > 20 ? 2 : 1;
  const eps = 0.14;

  // Global box rotation/flip in Step 5
  let rotZ = 0;
  let flipY = 0;
  let liftZ = 0;
  if (stepIdx === 5) {
    rotZ = phase(animT, 0, 0.24) * Math.PI;
    flipY = phase(animT, 0.74, 1.0) * Math.PI;
    liftZ = Math.sin(flipY) * (hw * 0.62);
  }

  const xf = (p) => {
    let q = p;
    if (rotZ > 1e-6) {
      q = rotateAroundAxis(q, [0, 0, 0], [0, 0, 1], rotZ);
    }
    if (flipY > 1e-6) {
      q = rotateAroundAxis(q, [0, 0, h / 2], [0, 1, 0], flipY);
      q = [q[0], q[1], q[2] + liftZ];
    }
    return q;
  };

  const xfVec = (v) => {
    const o = xf([0, 0, 0]);
    const e = xf(v);
    return [e[0] - o[0], e[1] - o[1], e[2] - o[2]];
  };

  const panels = [];
  const creases = [];
  const perimeter = [];
  const tapes = [];

  const pushPanel = (pts, opts = {}) => {
    panels.push({ ...opts, pts: pts.map(xf) });
  };
  const pushCrease = (a, b) => creases.push([xf(a), xf(b)]);
  const pushPerim = (a, b) => perimeter.push([xf(a), xf(b)]);

  // Side wrap kinematics (Step 0 = flat, Step 1 = animated, Steps 2..5 = wrapped)
  let aL = 0;
  let bL = 0;
  let aR = 0;
  let bR = 0;
  if (stepIdx === 1) {
    aL = phase(animT, 0.0, 0.24) * (Math.PI / 2);
    bL = phase(animT, 0.24, 0.48) * (Math.PI / 2);
    aR = phase(animT, 0.48, 0.68) * (Math.PI / 2);
    bR = phase(animT, 0.68, 0.88) * (Math.PI / 2);
  } else if (stepIdx >= 2) {
    aL = Math.PI / 2;
    bL = Math.PI / 2;
    aR = Math.PI / 2;
    bR = Math.PI / 2;
  }

  // Helper: map a point on left or right wrap strip at Y coordinate y and outward distance d
  function mapSidePt(side, y, d, topLift = 0) {
    const isLeft = side === 'left';
    const O = [isLeft ? -hw : hw, y, 0];
    const outDir = isLeft ? [-1, 0, 0] : [1, 0, 0];
    const axis = isLeft ? [0, 1, 0] : [0, -1, 0];
    const a = isLeft ? aL : aR;
    const b = isLeft ? bL : bR;

    const pFlat = add(O, mul(outDir, d));
    const p1 = rotateAroundAxis(pFlat, O, axis, a);
    if (d <= h + 1e-4) return p1;
    const hingeTop = rotateAroundAxis(add(O, mul(outDir, h)), O, axis, a);
    const p2 = rotateAroundAxis(p1, hingeTop, axis, b);
    return add(p2, [0, 0, topLift * (b / (Math.PI / 2))]);
  }

  // 1. Central body (y in [-hl, +hl]) always wrapped around the box
  const yBodyMin = stepIdx <= 1 ? -hl - ext : -hl;
  const yBodyMax = stepIdx <= 1 ? hl + ext : hl;

  // Base panel underneath box (normal +Z -> cream inside up when flat)
  pushPanel(
    [[-hw, yBodyMin, 0], [hw, yBodyMin, 0], [hw, yBodyMax, 0], [-hw, yBodyMax, 0]],
    { layer: 0, tag: 'base' }
  );

  // Left wall & top overlap
  const lw0 = mapSidePt('left', yBodyMin, 0);
  const lw1 = mapSidePt('left', yBodyMax, 0);
  const lw2 = mapSidePt('left', yBodyMax, h);
  const lw3 = mapSidePt('left', yBodyMin, h);
  pushPanel([lw3, lw0, lw1, lw2], { layer: 1, tag: 'left-wall' });

  const lt0 = mapSidePt('left', yBodyMin, h, eps * 1.1);
  const lt1 = mapSidePt('left', yBodyMax, h, eps * 1.1);
  const lt2 = mapSidePt('left', yBodyMax, h + sideTopReach, eps * 1.1);
  const lt3 = mapSidePt('left', yBodyMin, h + sideTopReach, eps * 1.1);
  pushPanel([lt3, lt0, lt1, lt2], { layer: 2, tag: 'left-top' });

  // Right wall & top overlap (slightly higher layer so it overlaps left cleanly)
  const rw0 = mapSidePt('right', yBodyMin, 0);
  const rw1 = mapSidePt('right', yBodyMax, 0);
  const rw2 = mapSidePt('right', yBodyMax, h);
  const rw3 = mapSidePt('right', yBodyMin, h);
  pushPanel([rw0, rw3, rw2, rw1], { layer: 1.5, tag: 'right-wall' });

  const rt0 = mapSidePt('right', yBodyMin, h, eps * 2.5);
  const rt1 = mapSidePt('right', yBodyMax, h, eps * 2.5);
  const rt2 = mapSidePt('right', yBodyMax, h + sideTopReach, eps * 2.5);
  const rt3 = mapSidePt('right', yBodyMin, h + sideTopReach, eps * 2.5);
  pushPanel([rt0, rt3, rt2, rt1], { layer: 3, tint: 1.03, tag: 'right-top' });

  // Body creases & outer cut edges
  pushCrease(lw0, lw1);
  pushCrease(lw3, lw2);
  pushCrease(rw0, rw1);
  pushCrease(rw3, rw2);
  pushPerim(lt3, lt2);
  pushPerim(rt3, rt2);
  if (stepIdx <= 1) {
    // Open ends of flat/wrapping sheet
    pushPerim([-hw, yBodyMin, 0], [hw, yBodyMin, 0]);
    pushPerim([-hw, yBodyMax, 0], [hw, yBodyMax, 0]);
    pushPerim(lw0, lw3);
    pushPerim(lw3, lt3);
    pushPerim(lw1, lw2);
    pushPerim(lw2, lt2);
    pushPerim(rw0, rw3);
    pushPerim(rw3, rt3);
    pushPerim(rw1, rw2);
    pushPerim(rw2, rt2);
    if (stepIdx === 0) {
      pushCrease([-hw, -hl, 0], [hw, -hl, 0]);
      pushCrease([-hw, hl, 0], [hw, hl, 0]);
    }
  }

  // Seam tape on top of box (after Step 1 finishes, stays visible until flipped upside-down in Step 5)
  const showSeamTape = (stepIdx === 1 && animT > 0.88) || stepIdx >= 2;
  if (showSeamTape) {
    const seamX = hw - sideTopReach; // overlapping edge of right flap (just left of center)
    const seamYs = seamCount === 2 ? [-hl * 0.42, hl * 0.42] : [0];
    for (const sy of seamYs) {
      tapes.push({
        pos: xf([seamX, sy, h + eps * 2.8 + 0.16]),
        tangent: xfVec([1, 0, 0]),
        w: 36,
        h: 14,
        depthTest: stepIdx === 5
      });
    }
  }

  // 2. End-fold kinematics for Steps 2..5 (both +Y and -Y ends)
  function addEndFold(signY, pTop, pWing, pBot, showEndTape) {
    const yEdge = signY * hl;
    const inset = Math.min(hw * 0.72, ext * 0.62);
    const aTop = pTop * (Math.PI / 2);
    const aBot = pBot * (Math.PI / 2);
    const endLift1 = signY * (eps * 1.1);
    const endLift2 = signY * (eps * 2.2);
    const endLift3 = signY * (eps * 3.4);

    // Top trapezoid flap: hinges from horizontal (z = h) down 90° flat onto y = yEdge
    const topAxis = signY > 0 ? [-1, 0, 0] : [1, 0, 0];
    const topO = [0, yEdge, h];
    const curInset = inset * pTop;
    const topRimZ = h + eps * (2.2 - 1.4 * pTop);
    const tA0 = [-hw, yEdge, topRimZ];
    const tB0 = [hw, yEdge, topRimZ];
    const tC0 = rotateAroundAxis([hw - curInset, yEdge + signY * ext, h], topO, topAxis, aTop);
    const tD0 = rotateAroundAxis([-hw + curInset, yEdge + signY * ext, h], topO, topAxis, aTop);
    const tA = [tA0[0], yEdge + endLift1 * pTop, tA0[2]];
    const tB = [tB0[0], yEdge + endLift1 * pTop, tB0[2]];
    const tC = [tC0[0], tC0[1] + endLift1 * pTop, tC0[2]];
    const tD = [tD0[0], tD0[1] + endLift1 * pTop, tD0[2]];

    // Winding so Kraft faces UP when horizontal and OUT (+signY) when folded down
    const topQuad = signY > 0 ? [tB, tA, tD, tC] : [tA, tB, tC, tD];
    pushPanel(topQuad, { layer: 4, tint: 0.99, tag: `end-${signY}-top` });
    pushCrease(tA, tB);
    pushCrease(tA, tD);
    pushCrease(tB, tC);
    pushPerim(tD, tC);

    // Bottom trapezoid flap: stays full width [-hw, +hw] throughout Step 3 (botInset = 0),
    // tapers smoothly during Step 4 (pWing: 0 -> 1), and folds 90° up in Step 5 (pBot: 0 -> 1)
    const botAxis = signY > 0 ? [1, 0, 0] : [-1, 0, 0];
    const botO = [0, yEdge, 0];
    const botInset = inset * pWing;
    const bA = [-hw, yEdge + endLift3 * pBot, 0];
    const bB = [hw, yEdge + endLift3 * pBot, 0];
    const bC0 = rotateAroundAxis([hw - botInset, yEdge + signY * ext, 0], botO, botAxis, aBot);
    const bD0 = rotateAroundAxis([-hw + botInset, yEdge + signY * ext, 0], botO, botAxis, aBot);
    const bC = [bC0[0], bC0[1] + endLift3 * pBot, bC0[2]];
    const bD = [bD0[0], bD0[1] + endLift3 * pBot, bD0[2]];

    // Winding so flat at z=0 has normal +Z (Cream inside up) -> folded up has Kraft facing out
    const botQuad = signY > 0 ? [bA, bB, bC, bD] : [bB, bA, bD, bC];
    pushPanel(botQuad, { layer: 6.5, tint: 1.04, tag: `end-${signY}-bot` });
    pushCrease(bA, bB);
    pushCrease(bA, bD);
    pushCrease(bB, bC);
    pushPerim(bD, bC);

    // Side wings (Left -hw and Right +hw) — continuous two-triangle rigid fold:
    // - Step 3 (pTop: 0 -> 1, pWing = 0): bottom edge stays anchored at (±hw, yEdge..yEdge+signY*ext, 0)
    //   coincident with the bottom floor sheet (zero floor gap); upper triangle flares outward in ±X
    //   and drops toward z = h - ext while bridged to the top flap by the connecting gusset.
    // - Step 4 (pWing: 0 -> 1): wing swings smoothly 0° -> 90° inward flush against y = yEdge;
    //   wBotOut stays strictly inside botQuad's footprint for inset <= 0.62 * ext (no extra bottom gusset needed).
    const wingAngle = pWing * (Math.PI / 2);
    const wingLen = lerp(ext, Math.min(ext, hw * 0.94), pWing);
    const wingTipZTarget = Math.max(h * 0.34, h - ext * 0.72);
    const wingTipZ = lerp(h, wingTipZTarget, pTop);
    // Bounded so the flared upper-wing triangle keeps N · V_cam < 0 (Kraft outer face) under the 32°/38° ortho camera
    const flareMax = (0.28 * ext * wingTipZTarget) / (0.68 * h + 0.62 * ext);
    const curFlare = flareMax * pTop * (1 - pWing);

    for (const side of [-1, 1]) {
      const sx = side * hw;
      const hingeO = [sx, yEdge, 0];
      // Positive wingAngle swings inward toward x = 0
      const axisZ = [0, 0, side * signY > 0 ? 1 : -1];

      const wBotIn = [sx, yEdge + endLift2 * pWing, 0];
      const wTopIn = [sx, yEdge + endLift2 * pWing, h];
      const rawBotOut = [sx, yEdge + signY * wingLen, 0];
      const rawTopOut = [sx + side * curFlare, yEdge + signY * wingLen, wingTipZ];

      const wBotOut0 = rotateAroundAxis(rawBotOut, hingeO, axisZ, wingAngle);
      const wTopOut0 = rotateAroundAxis(rawTopOut, hingeO, axisZ, wingAngle);
      const wBotOut = [wBotOut0[0], wBotOut0[1] + endLift2 * pWing, wBotOut0[2]];
      const wTopOut = [wTopOut0[0], wTopOut0[1] + endLift2 * pWing, wTopOut0[2]];

      // Split side wall along diagonal crease (wTopIn -> wBotOut) into lower & upper triangles.
      // Winding so outer side of box wall is Kraft (cross2D < 0 when facing out).
      const flipW = side * signY > 0;
      const wingLowPts = flipW
        ? [wBotIn, wTopIn, wBotOut]
        : [wBotIn, wBotOut, wTopIn];
      const wingUpPts = flipW
        ? [wTopIn, wTopOut, wBotOut]
        : [wTopIn, wBotOut, wTopOut];
      pushPanel(wingLowPts, { layer: 5, tint: 0.96, tag: `end-${signY}-wing-low-${side}` });
      pushPanel(wingUpPts, { layer: 5, tint: 0.94, tag: `end-${signY}-wing-up-${side}` });

      pushCrease(wBotIn, wTopIn);
      if (pTop > 0.001 || pWing > 0.001) pushCrease(wTopIn, wBotOut);
      pushCrease(wBotIn, wBotOut);
      pushCrease(wTopIn, wTopOut);
      pushPerim(wTopOut, wBotOut);

      // Connecting top gusset triangle between top flap and upper wing while top folds (before wings tuck)
      if (pTop > 0.001 && pWing < 0.95) {
        const topCorner = side < 0 ? tD : tC;
        const gPts = flipW
          ? [wTopIn, topCorner, wTopOut]
          : [wTopIn, wTopOut, topCorner];
        pushPanel(gPts, { layer: 3.6, tint: 0.92, tag: `end-${signY}-gusset-${side}` });
        perimeter.push({ a: xf(topCorner), b: xf(wTopOut), zTol: 0.06 });
      }
    }

    if (showEndTape) {
      const tipZ = Math.min(h * 0.84, ext * 0.94);
      tapes.push({
        pos: xf([0, yEdge + signY * (eps * 3.8 + 0.18), tipZ]),
        tangent: xfVec([1, 0, 0]),
        w: 36,
        h: 14,
        depthTest: stepIdx === 5
      });
    }
  }

  if (stepIdx >= 2) {
    // +Y front end state
    const fTop = stepIdx === 2 ? phase(animT, 0, 1) : 1;
    const fWing = stepIdx === 3 ? phase(animT, 0, 1) : stepIdx > 3 ? 1 : 0;
    const fBot = stepIdx === 4 ? phase(animT, 0, 0.86) : stepIdx > 4 ? 1 : 0;
    const fTape = (stepIdx === 4 && animT > 0.88) || stepIdx > 4;
    addEndFold(1, fTop, fWing, fBot, fTape);

    // -Y back end state (open until Step 5 rotates it forward!)
    const bTop = stepIdx === 5 ? phase(animT, 0.24, 0.40) : 0;
    const bWing = stepIdx === 5 ? phase(animT, 0.40, 0.56) : 0;
    const bBot = stepIdx === 5 ? phase(animT, 0.56, 0.70) : 0;
    const bTape = stepIdx === 5 && animT > 0.70;
    addEndFold(-1, bTop, bWing, bBot, bTape);
  }

  const box = makeBoxSolid(w, l, h, 0, xf);

  // Choose comfortable camera framing per step (zoom closer once sides wrap)
  const isSheetWide = stepIdx <= 1;
  const spanW = isSheetWide ? paperW * 1.06 : (w + ext * 1.7) * 1.28;
  const spanL = isSheetWide ? paperL * 1.04 : (l + ext * 2.15) * 1.18;
  const spanX = spanW * 0.92 + spanL * 0.58;
  const spanY = spanW * 0.36 + spanL * 0.62 + h * 1.35;

  const proj = makeOrthoProjector(spanX, spanY, {
    cyRatio: stepIdx >= 2 ? 0.56 : 0.55
  });

  const badgeText =
    `Sheet ${fmtNum(paperW, unit)} × ${fmtLen(paperL, unit)} · ` +
    `Box ${fmtDims(shapeId, dims, unit)}`;

  return {
    proj,
    scene: {
      shadows: [{ pts: box.footprint.map((p) => [p[0], p[1], 0]), ox: 5, oy: 8, blur: 16, alpha: 0.22 }],
      solidFaces: box.faces,
      panels,
      solidEdges: box.edges,
      creases,
      perimeter,
      tapes,
      badgeText
    }
  };
}

export function buildDoneScene(dims, unit = 'cm', shapeId = 'box') {
  const { l, w, h } = dims;
  const hw = w / 2;
  const hl = l / 2;
  const { endOverhang } = calcClassicBoxSheet(dims);
  const ext = Math.min(h * 0.78, endOverhang);
  const inset = Math.min(hw * 0.72, ext * 0.62);

  const boxRadius = Math.hypot(hw, hl) * 1.36;
  const proj = makeOrthoProjector(boxRadius * 2.15, boxRadius * 1.48 + h * 1.18, {
    cyRatio: 0.54
  });

  // Seamless right-side-up kraft box (seam hidden underneath!)
  const panels = [
    { pts: [[-hw, -hl, h], [hw, -hl, h], [hw, hl, h], [-hw, hl, h]], side: 'kraft', normal: [0, 0, 1], tint: 1.04, layer: 1 },
    { pts: [[-hw, hl, 0], [hw, hl, 0], [hw, hl, h], [-hw, hl, h]], side: 'kraft', normal: [0, 1, 0], tint: 0.99, layer: 1 },
    { pts: [[hw, hl, 0], [hw, -hl, 0], [hw, -hl, h], [hw, hl, h]], side: 'kraft', normal: [1, 0, 0], tint: 0.96, layer: 1 },
    { pts: [[-hw, -hl, 0], [-hw, hl, 0], [-hw, hl, h], [-hw, -hl, h]], side: 'kraft', normal: [-1, 0, 0], tint: 0.96, layer: 1 },
    { pts: [[hw, -hl, 0], [-hw, -hl, 0], [-hw, -hl, h], [hw, -hl, h]], side: 'kraft', normal: [0, -1, 0], tint: 0.94, layer: 1 },
    // Crisp folded end triangle on visible +Y end (flipped right-side up, so tip points down from top edge)
    {
      pts: [[-hw, hl + 0.08, h], [hw, hl + 0.08, h], [hw - inset, hl + 0.08, h - ext], [-hw + inset, hl + 0.08, h - ext]],
      side: 'kraft',
      normal: [0, 1, 0],
      tint: 1.03,
      layer: 2
    }
  ];

  const perimeter = [
    [[-hw, hl, 0], [hw, hl, 0]],
    [[hw, hl, 0], [hw, -hl, 0]],
    [[-hw, hl, h], [hw, hl, h]],
    [[hw, hl, h], [hw, -hl, h]],
    [[hw, -hl, h], [-hw, -hl, h]],
    [[-hw, -hl, h], [-hw, hl, h]],
    [[-hw, hl, 0], [-hw, hl, h]],
    [[hw, hl, 0], [hw, hl, h]],
    [[hw, -hl, 0], [hw, -hl, h]]
  ];

  const creases = [
    [[-hw, hl + 0.1, h], [-hw + inset, hl + 0.1, h - ext]],
    [[hw, hl + 0.1, h], [hw - inset, hl + 0.1, h - ext]],
    [[-hw + inset, hl + 0.1, h - ext], [hw - inset, hl + 0.1, h - ext]],
    [[-hw, hl + 0.1, 0], [-hw + inset, hl + 0.1, ext * 0.55]],
    [[hw, hl + 0.1, 0], [hw - inset, hl + 0.1, ext * 0.55]]
  ];

  const rimInset = Math.min(hw, hl) * 0.14;
  const highlights = [
    {
      a: [-hw + rimInset, -hl + rimInset, h],
      b: [hw - rimInset, -hl + rimInset, h],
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
        pts: [[-hw, -hl, 0], [hw, -hl, 0], [hw, hl, 0], [-hw, hl, 0]],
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
