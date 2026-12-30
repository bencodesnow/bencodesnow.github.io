// ============================================================================
// Wraply — 2.5D Pleated Cylinder Wrap (4 Steps + Done)
// ============================================================================

import { fmtLen } from '../data.js';
import {
  sub,
  add,
  mul,
  len,
  lerp,
  phase,
  rotateAroundAxis,
  fmtNum,
  fmtDims,
  makeOrthoProjector,
  makeCylinderSolid,
  renderScene25D
} from './engine.js';

export function calcCylinderSheet(dims) {
  const { d, h } = dims;
  const centerExtra = Math.min(2.2, Math.max(1.5, d * 0.15));
  const overhang = Math.round((d * 0.5 + centerExtra) * 10) / 10;
  const paperW = Math.ceil(Math.PI * d + 3.5);
  const paperL = Math.ceil(h + 2 * overhang);
  return { paperW, paperL, overhang };
}

function buildVerticalPinwheelScene(dims, stepIdx, animT, unit, shapeId, isDone = false) {
  const { d, h } = dims;
  const r = d / 2;
  const { paperW, paperL, overhang } = calcCylinderSheet(dims);
  const segs = 20;
  const numPetals = 10;
  const petalLen = Math.min(overhang, r * 1.04);
  const stepAngle = (Math.PI * 2) / numPetals;
  const baseStart = Math.PI * 0.72;

  const panels = [];
  const creases = [];
  const perimeter = [];
  const tapes = [];

  // Wrapped kraft cylinder barrel (standing at z = 0..h, aligned with petal rim vertices)
  const rWrap = r + 0.12;
  const ringBot = [];
  const ringTop = [];
  for (let i = 0; i < segs; i++) {
    const a = baseStart - (i / segs) * Math.PI * 2;
    const x = rWrap * Math.cos(a);
    const y = rWrap * Math.sin(a);
    ringBot.push([x, y, 0]);
    ringTop.push([x, y, h]);
  }

  for (let i = 0; i < segs; i++) {
    const ni = (i + 1) % segs;
    const aMid = baseStart - ((i + 0.5) / segs) * Math.PI * 2;
    panels.push({
      pts: [ringBot[i], ringBot[ni], ringTop[ni], ringTop[i]],
      side: 'kraft',
      normal: [Math.cos(aMid), Math.sin(aMid), 0],
      layer: 1,
      tint: 0.99,
      tag: `cyl-barrel-${i}`
    });
    perimeter.push([ringBot[i], ringBot[ni]]);
    creases.push([ringTop[i], ringTop[ni]]);
  }

  // Solid cylinder core recessed inside the open rim so looking into open top shows gift top
  const cyl = makeCylinderSolid(r * 0.94, h - 0.18, 'z', 20, { center: [0, 0, 0.06], zBias: 0.28 });

  // 10 radial clockwise fan-pleat petals around the top rim (z = h)
  for (let i = 0; i < numPetals; i++) {
    const aStart = baseStart - i * stepAngle;
    const aMid = aStart - stepAngle * 0.5;
    const aRim = aStart - stepAngle;
    const aEnd = aStart - stepAngle * 1.12; // slight overlap for clockwise fan pleat
    const p = isDone
      ? 1
      : phase(animT, (i / numPetals) * 0.54, (i / numPetals) * 0.54 + 0.31);
    const foldAng = p * (Math.PI / 2);

    const p0 = [rWrap * Math.cos(aStart), rWrap * Math.sin(aStart), h];
    const pMid = [rWrap * Math.cos(aMid), rWrap * Math.sin(aMid), h];
    const pRim = [rWrap * Math.cos(aRim), rWrap * Math.sin(aRim), h];
    const p1 = [rWrap * Math.cos(aEnd), rWrap * Math.sin(aEnd), h];
    const chord = sub(p1, p0);
    const chordLen = len(chord);
    const hingeU = mul(chord, 1 / chordLen);
    const rChord = rWrap * Math.cos((aStart - aEnd) * 0.5);

    // Keep pre-rotation top vertices strictly in the vertical hinge plane (tapering only
    // tangentially along hingeU & vertically in +Z) so folding 90° keeps z >= h
    const s0 = chordLen * 0.10 * p;
    const s1 = lerp(chordLen, chordLen * 0.52, p);
    const l0 = lerp(petalLen, rChord * 1.0, p);
    const l1 = lerp(petalLen, rChord * 1.04, p);
    const p0TopRaw = add(add(p0, mul(hingeU, s0)), [0, 0, l0]);
    const p1TopRaw = add(add(p0, mul(hingeU, s1)), [0, 0, l1]);

    // Keep rim hinge flush on z = h so no gap opens above barrel; stagger folded tips slightly
    const zLift = (0.03 + 0.035 * i) * p;
    const q1Top = add(rotateAroundAxis(p1TopRaw, p0, hingeU, foldAng), [0, 0, zLift]);
    const q0Top = add(rotateAroundAxis(p0TopRaw, p0, hingeU, foldAng), [0, 0, zLift]);

    // Winding: (p1 - p0) x (q0Top - p0) = inward -> Kraft outside, Cream inside
    panels.push({
      pts: [p0, pMid, pRim, p1, q1Top, q0Top],
      layer: 2 + i * 0.25,
      tint: i % 2 === 0 ? 1.02 : 0.97,
      tag: `petal-${i}`
    });
    creases.push([p0, pMid], [pMid, pRim]);
    perimeter.push([p0, q0Top], [q0Top, q1Top], [q1Top, p1]);
  }

  // Center seal tape once all 10 pleats are folded
  if (isDone || animT > 0.88) {
    tapes.push({
      pos: [0, 0, h + 0.62],
      angle: -0.38,
      w: 38,
      h: 14
    });
  }

  // Slightly higher pitch on Step 2 (looking down at base) vs Step 3 / Done (upright view)
  const pitchDeg = stepIdx === 2 && !isDone ? 46 : 38;
  const totalH = h + (isDone ? r * 0.4 : petalLen * 0.85);
  const spanX = Math.max(d * 2.5, totalH * 1.15);
  const spanY = totalH * 1.25 + d * 1.1;

  const proj = makeOrthoProjector(spanX, spanY, {
    pitchDeg,
    cyRatio: 0.72,
    centerZ: h * 0.15
  });

  const badgeText = isDone
    ? fmtDims(shapeId, dims, unit)
    : `Sheet ${fmtNum(paperL, unit)} × ${fmtLen(paperW, unit)} · Gift ${fmtDims(shapeId, dims, unit)}`;

  return {
    proj,
    scene: {
      autoFlatShadows: false,
      shadows: [{
        pts: ringBot,
        ox: 6,
        oy: 9,
        blur: 16,
        alpha: 0.24
      }],
      solidFaces: isDone ? [] : cyl.faces,
      panels,
      solidEdges: isDone ? [] : cyl.edges,
      creases,
      perimeter,
      tapes,
      confetti: isDone,
      badgeText
    }
  };
}

export function buildStepScene(dims, stepIdx, animT, unit = 'cm', shapeId = 'cylinder') {
  if (stepIdx >= 2) {
    return buildVerticalPinwheelScene(dims, stepIdx, animT, unit, shapeId, false);
  }

  const { d, h } = dims;
  const r = d / 2;
  const { paperW, paperL } = calcCylinderSheet(dims);
  const hx = paperL / 2;
  const hy = paperW / 2;
  const seamCount = h > 20 ? 2 : 1;

  const panels = [];
  const creases = [];
  const perimeter = [];
  const tapes = [];

  // Cylinder center elevation so wrapped bottom sits flush on z = 0
  const rClear = r + 0.14;
  const zC = rClear;

  let pRoll = 0;
  let uContact = r * 0.55;
  let rollExtra = 0;
  if (stepIdx === 1) {
    pRoll = phase(animT, 0.0, 0.72);
    const pAlign = phase(animT, 0.72, 0.86);
    uContact = lerp(r * 0.55, paperW, pRoll);
    rollExtra = pAlign * Math.PI * 1.12;
  }

  const yC = -hy + uContact;
  const cylRollAngle = (uContact - r * 0.55) / Math.max(r, 1) + rollExtra;
  const cyl = makeCylinderSolid(r, h, 'x', 22, {
    center: [0, yC, zC],
    rollAngle: cylRollAngle
  });

  if (stepIdx === 0) {
    // Static placement: crisp flat cream sheet + cylinder near -Y edge
    const sheetPts = [[-hx, -hy, 0], [hx, -hy, 0], [hx, hy, 0], [-hx, hy, 0]];
    panels.push({ pts: sheetPts, layer: 0, tag: 'sheet-flat' });
    perimeter.push(
      [[-hx, -hy, 0], [hx, -hy, 0]],
      [[hx, -hy, 0], [hx, hy, 0]],
      [[hx, hy, 0], [-hx, hy, 0]],
      [[-hx, hy, 0], [-hx, -hy, 0]]
    );
    // Subtle overhang alignment creases at x = ±h/2
    creases.push(
      [[-h / 2, -hy, 0], [-h / 2, hy, 0]],
      [[h / 2, -hy, 0], [h / 2, hy, 0]]
    );
  } else {
    // Step 1 (cyl-roll): Piecewise arc + tangent flat strips wrapping around cylinder
    const numSegs = 28;
    const evalProfile = (u) => {
      if (pRoll < 1 && u > uContact + 1e-6) {
        return [-hy + u, 0];
      }
      const arc = Math.max(0, uContact - u);
      const rSpiral = rClear + 0.14 * (u / (2 * Math.PI * rClear));
      const theta = arc / rClear + rollExtra;
      return [
        yC - rSpiral * Math.sin(theta),
        Math.max(0, zC - rSpiral * Math.cos(theta))
      ];
    };

    const profile = [];
    for (let i = 0; i <= numSegs; i++) {
      const u = (i / numSegs) * paperW;
      profile.push({ u, yz: evalProfile(u) });
    }

    for (let i = 0; i < numSegs; i++) {
      const [y0, z0] = profile[i].yz;
      const [y1, z1] = profile[i + 1].yz;
      const pA = [-hx, y0, z0];
      const pB = [hx, y0, z0];
      const pC = [hx, y1, z1];
      const pD = [-hx, y1, z1];
      // Slight layer increment along u so outer overlap cleanly beats inner layer
      panels.push({
        pts: [pA, pB, pC, pD],
        layer: 1 + (i / numSegs) * 1.5,
        tag: `roll-strip-${i}`
      });
      perimeter.push([pA, pD], [pB, pC]);
    }

    // Leading & trailing cut edges of the rolled sheet
    const [yf0, zf0] = profile[0].yz;
    const [yfN, zfN] = profile[numSegs].yz;
    perimeter.push([[-hx, yf0, zf0], [hx, yf0, zf0]]);
    perimeter.push([[-hx, yfN, zfN], [hx, yfN, zfN]]);

    // Seam tape strips at trailing edge once rolled & aligned
    if (animT > 0.88) {
      const tapeXs = seamCount === 2 ? [-h * 0.28, h * 0.28] : [0];
      const seamY = yC - (rClear + 0.42) * Math.sin(rollExtra);
      const seamZ = zC - (rClear + 0.42) * Math.cos(rollExtra);
      for (const tx of tapeXs) {
        tapes.push({
          pos: [tx, seamY, seamZ],
          tangent: [0, 1, 0],
          w: 36,
          h: 14
        });
      }
    }
  }

  const spanX = paperL * 0.94 + paperW * 0.56;
  const spanY = paperL * 0.36 + paperW * 0.64 + d * 1.25;
  const proj = makeOrthoProjector(spanX, spanY, { cyRatio: 0.56 });

  const badgeText =
    `Sheet ${fmtNum(paperL, unit)} × ${fmtLen(paperW, unit)} · ` +
    `Gift ${fmtDims(shapeId, dims, unit)}`;

  return {
    proj,
    scene: {
      shadows: [{ pts: cyl.footprint, ox: 5, oy: 8, blur: 15, alpha: 0.22 }],
      solidFaces: cyl.faces,
      panels,
      solidEdges: cyl.edges,
      creases,
      perimeter,
      tapes,
      badgeText
    }
  };
}

export function buildDoneScene(dims, unit = 'cm', shapeId = 'cylinder') {
  return buildVerticalPinwheelScene(dims, 3, 1, unit, shapeId, true);
}

export function renderStep(canvas, dims, stepIdx, animT, unit = 'cm', shapeId = 'cylinder') {
  const { proj, scene } = buildStepScene(dims, stepIdx, animT, unit, shapeId);
  renderScene25D(canvas, proj, scene);
}

export function renderDone(canvas, dims, unit = 'cm', shapeId = 'cylinder') {
  const { proj, scene } = buildDoneScene(dims, unit, shapeId);
  renderScene25D(canvas, proj, scene);
}
