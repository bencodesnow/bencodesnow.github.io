// ============================================================================
// Wraply — Gift Shapes, Accurate Paper Math, Pre-Cut Tape & Step Scripts
// All internal dimensions are stored in centimeters (cm).
// ============================================================================

export const PAPER_PATTERNS = [
  {
    id: 'kraft',
    name: 'Warm Kraft',
    base: '#cfa87a',
    accent: '#b48b5c',
    pattern: 'speckle'
  }
];

export const SHAPES = {
  box: {
    id: 'box',
    name: 'Box',
    fullName: 'Rectangular Box',
    subtitle: 'Shoes, games, gadgets',
    iconSvg: `<svg viewBox="0 0 40 40" width="36" height="36" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round">
      <path d="M7 14 L20 8 L33 14 L20 20 Z" fill="currentColor" fill-opacity="0.14"/>
      <path d="M7 14 V27 L20 33 V20"/>
      <path d="M33 14 V27 L20 33"/>
    </svg>`,
    sizePresets: {
      S: { l: 14, w: 10, h: 6 },
      M: { l: 26, w: 18, h: 10 },
      L: { l: 40, w: 28, h: 16 }
    }
  },
  cylinder: {
    id: 'cylinder',
    name: 'Cylinder',
    fullName: 'Cylinder or Bottle',
    subtitle: 'Bottles, mugs, candles',
    iconSvg: `<svg viewBox="0 0 40 40" width="36" height="36" fill="none" stroke="currentColor" stroke-width="2">
      <ellipse cx="20" cy="11" rx="10" ry="4.5" fill="currentColor" fill-opacity="0.14"/>
      <path d="M10 11 V29 C10 31.5 14.5 33.5 20 33.5 C25.5 33.5 30 31.5 30 29 V11"/>
    </svg>`,
    sizePresets: {
      S: { d: 8, h: 11 },
      M: { d: 9, h: 22 },
      L: { d: 13, h: 32 }
    }
  },
  flat: {
    id: 'flat',
    name: 'Flat / Slim',
    fullName: 'Flat or Slim Gift',
    subtitle: 'Books, clothing, vinyl',
    iconSvg: `<svg viewBox="0 0 40 40" width="36" height="36" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round">
      <path d="M6 19 L20 12 L34 19 L20 26 Z" fill="currentColor" fill-opacity="0.14"/>
      <path d="M6 19 V23 L20 30 L34 23 V19"/>
    </svg>`,
    sizePresets: {
      S: { l: 18, w: 13, h: 2 },
      M: { l: 24, w: 17, h: 3.5 },
      L: { l: 33, w: 28, h: 4 }
    }
  },
  sphere: {
    id: 'sphere',
    name: 'Round',
    fullName: 'Round Gift',
    subtitle: 'Balls, ornaments, bowls',
    iconSvg: `<svg viewBox="0 0 40 40" width="36" height="36" fill="none" stroke="currentColor" stroke-width="2">
      <circle cx="20" cy="20" r="12" fill="currentColor" fill-opacity="0.14"/>
      <ellipse cx="20" cy="20" rx="12" ry="4.5" stroke-dasharray="3 2.5"/>
    </svg>`,
    sizePresets: {
      S: { d: 10 },
      M: { d: 18 },
      L: { d: 24 }
    }
  },
  soft: {
    id: 'soft',
    name: 'Custom Gift Bag',
    fullName: 'Custom Gift Bag',
    subtitle: 'Plushies, odd items',
    iconSvg: `<svg viewBox="0 0 40 40" width="36" height="36" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round">
      <path d="M8 8 H24 V14.5 H8 Z" fill="currentColor" fill-opacity="0.14"/>
      <path d="M8 14.5 V33 H24 V14.5"/>
      <path d="M24 8 L28 10 L32 29.5 L24 33" fill="currentColor" fill-opacity="0.14"/>
      <path d="M26.4 13.5 L28 31.2" stroke-width="1.5"/>
      <path d="M16 12.8 V16.4" stroke-width="1.8"/>
    </svg>`,
    sizePresets: {
      S: { l: 16, w: 13, h: 8 },
      M: { l: 24, w: 18, h: 13 },
      L: { l: 34, w: 25, h: 17 }
    }
  },
  envelope: {
    id: 'envelope',
    name: 'Envelope',
    fullName: 'Envelope',
    subtitle: 'Cards, cash, letters',
    iconSvg: `<svg viewBox="0 0 40 40" width="36" height="36" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round">
      <rect x="6" y="10" width="28" height="20" rx="2.5" fill="currentColor" fill-opacity="0.14"/>
      <path d="M7 11 L20 22 L33 11"/>
      <path d="M7 29 L15 21" stroke-width="1.6"/>
      <path d="M33 29 L25 21" stroke-width="1.6"/>
    </svg>`,
    sizePresets: {
      S: { w: 12, h: 9 },
      M: { w: 16, h: 11.5 },
      L: { w: 22, h: 16 }
    }
  }
};

export const SHAPE_DIM_FIELDS = {
  box: [
    { key: 'l', label: 'Length', minCm: 4, maxCm: 100 },
    { key: 'w', label: 'Width', minCm: 4, maxCm: 80 },
    { key: 'h', label: 'Height', minCm: 2, maxCm: 60 }
  ],
  cylinder: [
    { key: 'd', label: 'Diameter', minCm: 3, maxCm: 40 },
    { key: 'h', label: 'Height', minCm: 4, maxCm: 70 }
  ],
  flat: [
    { key: 'l', label: 'Length', minCm: 6, maxCm: 80 },
    { key: 'w', label: 'Width', minCm: 6, maxCm: 70 },
    { key: 'h', label: 'Thickness', minCm: 0.5, maxCm: 15 }
  ],
  sphere: [
    { key: 'd', label: 'Diameter', minCm: 4, maxCm: 50 }
  ],
  soft: [
    { key: 'l', label: 'Height', minCm: 8, maxCm: 70 },
    { key: 'w', label: 'Width', minCm: 6, maxCm: 60 },
    { key: 'h', label: 'Depth', minCm: 4, maxCm: 35 }
  ],
  envelope: [
    { key: 'w', label: 'Width', minCm: 5, maxCm: 50 },
    { key: 'h', label: 'Height', minCm: 5, maxCm: 40 }
  ]
};

export function clampCustomDims(shapeId, dims = {}) {
  const safeShapeId = SHAPE_DIM_FIELDS[shapeId] ? shapeId : 'box';
  const fields = SHAPE_DIM_FIELDS[safeShapeId];
  const fallback = SHAPES[safeShapeId].sizePresets.M;
  const out = {};

  for (const field of fields) {
    const rawVal = dims && typeof dims === 'object' ? dims[field.key] : undefined;
    if (rawVal === undefined || rawVal === null || rawVal === '') {
      out[field.key] = fallback[field.key];
      continue;
    }
    const num = Number(rawVal);
    if (!Number.isFinite(num)) {
      out[field.key] = fallback[field.key];
      continue;
    }
    const clamped = Math.min(field.maxCm, Math.max(field.minCm, num));
    out[field.key] = Math.round(clamped * 1000) / 1000;
  }

  return out;
}

// ============================================================================
// Unit Formatting Helpers
// ============================================================================
export function fmtLen(cm, unit = 'cm') {
  if (unit === 'in') {
    const inches = cm / 2.54;
    return `${inches < 10 ? inches.toFixed(1) : Math.round(inches)} in`;
  }
  const rounded = cm < 25 && Math.abs(cm - Math.round(cm)) > 1e-6 ? cm.toFixed(1) : Math.round(cm);
  return `${rounded} cm`;
}

export function fmtSheet(wCm, lCm, unit = 'cm') {
  if (unit === 'in') {
    const wIn = Math.round((wCm / 2.54) * 2) / 2;
    const lIn = Math.round((lCm / 2.54) * 2) / 2;
    return `${wIn} × ${lIn} in`;
  }
  return `${Math.round(wCm)} × ${Math.round(lCm)} cm`;
}

function fmtTapeCallout(count, lengthCm, unit) {
  const len = fmtLen(lengthCm, unit);
  return `${count} × ${len} ${count === 1 ? 'strip' : 'strips'}`;
}

// ============================================================================
// Wrapping Styles Registry (Extensible per shape)
// ============================================================================
export const WRAP_STYLES = {
  box: [
    {
      id: 'classic',
      name: 'Classic Wrap',
      badge: 'Traditional',
      desc: 'Hidden bottom seam with folded triangular ends.'
    },
    {
      id: 'diagonal',
      name: 'Japanese Diagonal',
      badge: 'Less paper & tape',
      desc: 'Square sheet wrapped at 45° using 2 strips of tape.'
    }
  ],
  cylinder: [
    {
      id: 'pleated',
      name: 'Pleated Cylinder',
      badge: 'Classic',
      desc: 'Overlapping fan pleats flattened at both ends.'
    }
  ],
  flat: [
    {
      id: 'classic',
      name: 'Classic Wrap',
      badge: 'Traditional',
      desc: 'Hidden bottom seam with folded triangular ends.'
    },
    {
      id: 'diagonal',
      name: 'Japanese Diagonal',
      badge: 'Less paper & tape',
      desc: 'Square sheet wrapped at 45° using 2 strips of tape.'
    }
  ],
  sphere: [
    {
      id: 'bouquet',
      name: 'Gathered Bouquet',
      badge: 'Classic',
      desc: 'Gathered paper tied at the neck with a fanned top.'
    }
  ],
  soft: [
    {
      id: 'bag',
      name: 'DIY Gusseted Bag',
      badge: 'Classic',
      desc: 'Folded standing gift bag for soft or odd items.'
    }
  ],
  envelope: [
    {
      id: 'envelope',
      name: 'Folded Envelope',
      badge: 'Classic',
      desc: 'Square sheet folded into a symmetric 4-triangle envelope.'
    }
  ]
};

export function getStylesForShape(shapeId) {
  return WRAP_STYLES[shapeId] || WRAP_STYLES.box;
}

export function getDefaultStyleId(shapeId) {
  return getStylesForShape(shapeId)[0].id;
}

// ============================================================================
// Master Wrapping Plan Builder (Unit-Aware & Style-Aware)
// ============================================================================
export function buildWrapPlan(shapeId, dims, unit = 'cm', styleId = null) {
  const styles = getStylesForShape(shapeId);
  const activeStyle = styles.some((s) => s.id === styleId) ? styleId : styles[0].id;

  if (activeStyle === 'diagonal' && (shapeId === 'box' || shapeId === 'flat')) {
    return buildJapaneseDiagonalPlan(dims, unit, shapeId);
  }

  switch (shapeId) {
    case 'cylinder':
      return buildPleatedCylinderPlan(dims, unit);
    case 'flat':
      return buildClassicBoxPlan(dims, unit, 'flat');
    case 'envelope':
      return buildEnvelopePlan(dims, unit);
    case 'sphere':
      return buildBouquetSpherePlan(dims, unit);
    case 'soft':
      return buildDiyBagPlan(dims, unit);
    case 'box':
    default:
      return buildClassicBoxPlan(dims, unit, 'box');
  }
}

// ----------------------------------------------------------------------------
// 1. BOX & FLAT / SLIM - Classic Wrap (Top-First -> Wings -> Bottom Up)
// Blueprint & Stage 3 both orient paperW (wrap-around) HORIZONTALLY.
// ----------------------------------------------------------------------------
function buildClassicBoxPlan(dims, unit, shapeId = 'box') {
  const { l, w, h } = dims;
  const paperW = Math.ceil(2 * (w + h) + 4); // Horizontal wrap-around girth
  const endOverhang = Math.max(4, Math.round(h * 0.75 * 10) / 10);
  const paperL = Math.ceil(l + 2 * endOverhang); // Vertical length + both ends
  const seamCount = l > 20 ? 2 : 1;
  const seamLen = l > 28 ? 5 : 4;
  const endLen = w > 22 ? 5 : 4;
  const giftWord = shapeId === 'flat' ? 'flat gift' : 'box';

  const tapeStrips = [];
  for (let i = 0; i < seamCount; i++) {
    tapeStrips.push({ id: `seam-${i}`, lengthCm: seamLen });
  }
  tapeStrips.push(
    { id: 'end-1', lengthCm: endLen },
    { id: 'end-2', lengthCm: endLen }
  );

  return {
    paper: {
      horizCm: paperW,
      vertCm: paperL,
      placement: shapeId === 'flat' ? 'flat' : 'box',
      note: 'Cut one rectangular sheet and lay it pattern side down.'
    },
    tapeStrips,
    steps: [
      {
        id: 'place',
        anim: 'box-place',
        title: `Center the ${giftWord} face-down`,
        desc: `Set the ${giftWord} upside-down in the center of the sheet with the ${fmtLen(paperW, unit)} edge across and the longer sides running top to bottom.`,
        tapeNeeded: null,
        tapeCount: 0
      },
      {
        id: 'sides',
        anim: 'box-sides',
        title: 'Wrap the sides and tape',
        desc: `Pull the left edge tightly over the ${giftWord}, then bring the right edge over to overlap in the center. Fold the raw overlapping edge under by ${fmtLen(1, unit)} for a clean seam and tape it down.`,
        tapeNeeded: fmtTapeCallout(seamCount, seamLen, unit),
        tapeCount: seamCount
      },
      {
        id: 'top-flap',
        anim: 'box-top-flap',
        title: 'Fold the top flap down',
        desc: `At one open end, fold the top flap straight down flat against the ${giftWord} and crease the top edge. Two triangular side wings will form on the left and right.`,
        tapeNeeded: null,
        tapeCount: 0
      },
      {
        id: 'wings',
        anim: 'box-wings',
        title: 'Fold both side wings inward',
        desc: `Press the left and right triangular wings flat against the ${giftWord} end, creasing sharply along both vertical edges.`,
        tapeNeeded: null,
        tapeCount: 0
      },
      {
        id: 'bottom-flap',
        anim: 'box-bottom-flap',
        title: 'Fold the bottom triangle up and tape',
        desc: `Fold the remaining bottom triangle straight up over the wings so it lies flat against the ${giftWord} end, then tape the tip.`,
        tapeNeeded: fmtTapeCallout(1, endLen, unit),
        tapeCount: 1
      },
      {
        id: 'end2',
        anim: 'box-end2',
        title: 'Repeat on the other end and flip',
        desc: `Turn the ${giftWord} around and repeat the same three folds (top down, wings in, bottom up) and tape shut. Flip the ${giftWord} right-side up so the seam sits underneath.`,
        tapeNeeded: fmtTapeCallout(1, endLen, unit),
        tapeCount: 1
      }
    ]
  };
}

// ----------------------------------------------------------------------------
// 2. CYLINDER - Pleated Cylinder Wrap
// Blueprint & Step 1 both orient cylinder HORIZONTALLY near the top edge.
// ----------------------------------------------------------------------------
function buildPleatedCylinderPlan(dims, unit) {
  const { d, h } = dims;
  const centerExtra = Math.min(2.2, Math.max(1.5, d * 0.15));
  const overhang = Math.round((d * 0.5 + centerExtra) * 10) / 10;
  const paperW = Math.ceil(Math.PI * d + 3.5); // Roll distance (vertical on blueprint)
  const paperL = Math.ceil(h + 2 * overhang); // Horizontal length on blueprint
  const seamCount = h > 20 ? 2 : 1;
  const endLen = d >= 11 ? 5 : 4;

  const tapeStrips = [];
  for (let i = 0; i < seamCount; i++) {
    tapeStrips.push({ id: `cyl-seam-${i}`, lengthCm: 4 });
  }
  tapeStrips.push(
    { id: 'cyl-base', lengthCm: endLen },
    { id: 'cyl-top', lengthCm: endLen }
  );

  return {
    paper: {
      horizCm: paperL,
      vertCm: paperW,
      placement: 'cylinder',
      note: 'Cut one rectangular sheet and lay it pattern side down.'
    },
    tapeStrips,
    steps: [
      {
        id: 'cyl-place',
        anim: 'cyl-place',
        title: 'Align the cylinder near the top edge',
        desc: `Set the cylinder horizontally near the top edge with ${fmtLen(overhang, unit)} of paper extending past each end. Hold the leading edge straight against the side.`,
        tapeNeeded: null,
        tapeCount: 0
      },
      {
        id: 'cyl-roll',
        anim: 'cyl-roll',
        title: 'Roll tightly and tape the seam',
        desc: `Roll the cylinder tightly down the sheet, keeping both ends aligned so the paper stays straight. Pull taut with a ${fmtLen(3, unit)} overlap and tape the lengthwise seam flat.`,
        tapeNeeded: fmtTapeCallout(seamCount, 4, unit),
        tapeCount: seamCount
      },
      {
        id: 'cyl-base',
        anim: 'cyl-base',
        title: 'Pleat and flatten the bottom',
        desc: 'Stand the cylinder upside-down. Fold small overlapping fan pleats clockwise around the rim, press the base flat against the table so it sits level, and tape the center.',
        tapeNeeded: fmtTapeCallout(1, endLen, unit),
        tapeCount: 1
      },
      {
        id: 'cyl-top',
        anim: 'cyl-top',
        title: 'Pleat and seal the top',
        desc: 'Stand the cylinder upright. Fold the same clockwise overlapping pleats around the top rim and seal the center with tape.',
        tapeNeeded: fmtTapeCallout(1, endLen, unit),
        tapeCount: 1
      }
    ]
  };
}

// ----------------------------------------------------------------------------
// 3. ENVELOPE - DIY Folded Paper Envelope (Rotated Square, 4-Triangle Fold)
// S = ceil((w + h) / sqrt(2) + 2.5)
// ----------------------------------------------------------------------------
function buildEnvelopePlan(dims, unit) {
  const { w, h } = dims;
  const side = Math.ceil((w + h) / Math.SQRT2 + 2.5);

  const tapeStrips = [
    { id: 't1', lengthCm: 4 },
    { id: 't2', lengthCm: 4 },
    { id: 't3', lengthCm: 4 }
  ];

  return {
    paper: {
      horizCm: side,
      vertCm: side,
      placement: 'envelope-diamond',
      note: `Cut a ${fmtLen(side, unit)} square and lay it pattern side down.`
    },
    tapeStrips,
    steps: [
      {
        id: 'env-place',
        anim: 'env-place',
        title: 'Place sheet at 45°',
        desc: 'Rotate the square sheet like a diamond, pattern side down, and center your card or note horizontally.',
        tapeNeeded: null,
        tapeCount: 0
      },
      {
        id: 'env-sides',
        anim: 'env-sides',
        title: 'Fold left and right corners in',
        desc: 'Fold both side triangles inward along the left and right edges of your item so the tips meet near the center.',
        tapeNeeded: null,
        tapeCount: 0
      },
      {
        id: 'env-bottom',
        anim: 'env-bottom',
        title: 'Fold bottom corner up and tape',
        desc: 'Fold the bottom triangle up over the side flaps to form the pocket and tape both lower seams.',
        tapeNeeded: fmtTapeCallout(2, 4, unit),
        tapeCount: 2
      },
      {
        id: 'env-seal',
        anim: 'env-seal',
        title: 'Insert item and seal top flap',
        desc: 'Slip your item into the pocket, fold the top triangle down, and seal the tip with tape.',
        tapeNeeded: fmtTapeCallout(1, 4, unit),
        tapeCount: 1
      }
    ]
  };
}

// ----------------------------------------------------------------------------
// 4. ROUND - Gathered Bouquet Wrap
// Fixed square formula: Math.ceil(Math.PI * d + 12) so mid-edges always close.
// Uses 1 short anti-roll anchor strip + 1 long wrap-around neck strip (15 cm).
// ----------------------------------------------------------------------------
function buildBouquetSpherePlan(dims, unit) {
  const d = dims.d || 18;
  const side = Math.ceil(Math.PI * d + 12);
  const paperNote =
    side > 72
      ? 'Cut a square sheet and lay it pattern side down. Two overlapped tissue sheets gather easiest.'
      : 'Cut a square sheet and lay it pattern side down. Soft paper or tissue gathers easiest.';

  const tapeStrips = [
    { id: 'sph-anchor', lengthCm: 4 },
    { id: 'sph-neck', lengthCm: 15 }
  ];

  return {
    paper: {
      horizCm: side,
      vertCm: side,
      placement: 'sphere',
      note: paperNote
    },
    tapeStrips,
    steps: [
      {
        id: 'sph-place',
        anim: 'sphere-place',
        title: 'Center the gift on the square',
        desc: 'Set the round gift in the center of the sheet. If it rolls, loop the short tape strip sticky-side out underneath to hold it in place.',
        tapeNeeded: fmtTapeCallout(1, 4, unit) + ' (optional anti-roll loop)',
        tapeCount: 1
      },
      {
        id: 'sph-lift1',
        anim: 'sphere-lift1',
        title: 'Lift two opposite diagonal corners',
        desc: 'Bring two opposite diagonal corners up to meet directly above the gift and hold them together with one hand.',
        tapeNeeded: null,
        tapeCount: 0
      },
      {
        id: 'sph-lift2',
        anim: 'sphere-lift2',
        title: 'Bring the other two corners up',
        desc: 'Lift the remaining two corners to join the first pair, pleating the loose paper evenly around the sides.',
        tapeNeeded: null,
        tapeCount: 0
      },
      {
        id: 'sph-gather',
        anim: 'sphere-gather',
        title: 'Pinch the neck and tape around',
        desc: 'Pinch all the paper pleats tight right above the gift and wrap the long tape strip completely around the neck so it sticks to itself, or tie with ribbon.',
        tapeNeeded: fmtTapeCallout(1, 15, unit),
        tapeCount: 1
      },
      {
        id: 'sph-fluff',
        anim: 'sphere-fluff',
        title: 'Fan out the gathered top',
        desc: 'Open and spread the gathered paper corners outward above the taped neck into a fanned top.',
        tapeNeeded: null,
        tapeCount: 0
      }
    ]
  };
}

// ----------------------------------------------------------------------------
// 5. CUSTOM GIFT BAG - DIY Gusseted Paper Gift Bag (6 Steps)
// Blueprint & Stage 3 both orient paperW HORIZONTALLY (vertical fold lines).
// ----------------------------------------------------------------------------
function buildDiyBagPlan(dims, unit) {
  const { l, w, h } = dims;
  const baseFold = Math.round(h + 2);
  const paperW = Math.ceil(2 * (w + h) + 9); // Horizontal wrap-around + comfortable drop-in ease
  const paperL = Math.ceil(l + baseFold + 10); // Vertical height + deep base + top cuff

  const tapeStrips = [
    { id: 'bag-seam-1', lengthCm: 5 },
    { id: 'bag-seam-2', lengthCm: 5 },
    { id: 'bag-base-1', lengthCm: 5 },
    { id: 'bag-base-2', lengthCm: 5 },
    { id: 'bag-top', lengthCm: 5 }
  ];

  return {
    paper: {
      horizCm: paperW,
      vertCm: paperL,
      placement: 'bag',
      note: 'Cut one rectangular sheet and lay it pattern side down. You will fold it into a standing bag first.'
    },
    tapeStrips,
    steps: [
      {
        id: 'bag-tube',
        anim: 'bag-tube',
        title: 'Fold into a flat paper tube',
        desc: `With the ${fmtLen(paperW, unit)} edge across, fold the left and right sides inward to overlap by ${fmtLen(3, unit)} in the center and tape the back seam with two strips.`,
        tapeNeeded: fmtTapeCallout(2, 5, unit),
        tapeCount: 2
      },
      {
        id: 'bag-base-open',
        anim: 'bag-base-open',
        title: 'Fold the bottom up and open flat',
        desc: `Fold the bottom edge up by ${fmtLen(baseFold, unit)} toward the seam side and crease well. Open that folded pocket and press it flat into a wide hexagon with pointed side corners.`,
        tapeNeeded: null,
        tapeCount: 0
      },
      {
        id: 'bag-base-tape',
        anim: 'bag-base-tape',
        title: 'Fold the base flaps inward and tape',
        desc: 'Fold the top and bottom flaps of the hexagon inward so they overlap in the center, and tape the flat base with two strips.',
        tapeNeeded: fmtTapeCallout(2, 5, unit),
        tapeCount: 2
      },
      {
        id: 'bag-gussets',
        anim: 'bag-gussets',
        title: 'Pre-crease both side gussets',
        desc: 'While the bag is flat, fold the left and right outer edges inward to align with the pointed base corners. Crease firmly, then unfold so the bag can stand up.',
        tapeNeeded: null,
        tapeCount: 0
      },
      {
        id: 'bag-open',
        anim: 'bag-open',
        title: 'Open the bag and place the gift inside',
        desc: 'Stand the bag upright, push the flat bottom down from inside so the creased sides take shape, and place your gift inside.',
        tapeNeeded: null,
        tapeCount: 0
      },
      {
        id: 'bag-seal',
        anim: 'bag-seal',
        title: 'Fold the top cuff and seal',
        desc: `Pinch the open top edges together, fold the top down toward the back by ${fmtLen(3.5, unit)}, and tape the center closed.`,
        tapeNeeded: fmtTapeCallout(1, 5, unit),
        tapeCount: 1
      }
    ]
  };
}

// ----------------------------------------------------------------------------
// 6. JAPANESE DIAGONAL WRAP (Naname-Tsutsumi) - For Box & Flat / Slim
// Mathematically verified minimum square side with 2 cm fold overlap margin:
//   S = ceil((L + W) / sqrt(2) + sqrt(2) * H + 3)
// Uses 2 strips of tape (1 anchor + 1 final seal) and hides all seams.
// ----------------------------------------------------------------------------
function buildJapaneseDiagonalPlan(dims, unit, shapeId = 'box') {
  const { l, w, h } = dims;
  const side = Math.ceil((l + w) / Math.SQRT2 + Math.SQRT2 * h + 3);
  const tapeLen = l > 28 ? 5 : 4;
  const giftWord = shapeId === 'flat' ? 'flat gift' : 'box';

  const tapeStrips = [
    { id: 'diag-anchor', lengthCm: tapeLen },
    { id: 'diag-seal', lengthCm: tapeLen }
  ];

  return {
    paper: {
      horizCm: side,
      vertCm: side,
      placement: 'diagonal',
      note: `Cut a ${fmtLen(side, unit)} square and lay it pattern side down.`
    },
    tapeStrips,
    steps: [
      {
        id: 'diag-place',
        anim: 'diag-place',
        title: 'Center the gift on the diamond',
        desc: `Rotate the square sheet 45° into a diamond. Set the ${giftWord} upside-down in the center with its longer edges running left to right.`,
        tapeNeeded: null,
        tapeCount: 0
      },
      {
        id: 'diag-bottom',
        anim: 'diag-bottom',
        title: 'Fold the bottom corner up and tack',
        desc: `Pull the bottom corner tightly up over the lower edge of the ${giftWord} onto the back. Crease along the edge and tack the tip with one strip of tape.`,
        tapeNeeded: fmtTapeCallout(1, tapeLen, unit),
        tapeCount: 1
      },
      {
        id: 'diag-left',
        anim: 'diag-left',
        title: 'Crease and fold the left corner in',
        desc: 'Pull the left corner tightly across the left side wall onto the back, creasing along the lower edge to form a clean diagonal fold.',
        tapeNeeded: null,
        tapeCount: 0
      },
      {
        id: 'diag-right',
        anim: 'diag-right',
        title: 'Crease and fold the right corner in',
        desc: 'Pull the right corner tightly across the right side wall over the left flap, creasing along the corner so both diagonal edges lie flat.',
        tapeNeeded: null,
        tapeCount: 0
      },
      {
        id: 'diag-top',
        anim: 'diag-top',
        title: 'Fold the top corner down, seal, and flip',
        desc: `Pull the top corner tightly down over the back to form the final diagonal seam. Tape the tip closed, then flip the ${giftWord} right-side up.`,
        tapeNeeded: fmtTapeCallout(1, tapeLen, unit),
        tapeCount: 1
      }
    ]
  };
}
