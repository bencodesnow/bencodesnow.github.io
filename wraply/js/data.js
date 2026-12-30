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
    subtitle: 'Books, frames, vinyl',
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
    name: 'Soft / Odd',
    fullName: 'Soft or Awkward Shape',
    subtitle: 'Plushies, clothes, odd items',
    iconSvg: `<svg viewBox="0 0 40 40" width="36" height="36" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round">
      <path d="M12 13 C12 9 16 7 20 7 C24 7 28 9 28 13 L31 28 C31 31 27 33 20 33 C13 33 9 31 9 28 Z" fill="currentColor" fill-opacity="0.14"/>
      <path d="M14 14 H26"/>
    </svg>`,
    sizePresets: {
      S: { l: 16, w: 13, h: 8 },
      M: { l: 24, w: 18, h: 13 },
      L: { l: 34, w: 25, h: 17 }
    }
  }
};

// ============================================================================
// Unit Formatting Helpers
// ============================================================================
export function fmtLen(cm, unit = 'cm') {
  if (unit === 'in') {
    const inches = cm / 2.54;
    return `${inches < 10 ? inches.toFixed(1) : Math.round(inches)} in`;
  }
  const rounded = cm < 10 && cm % 1 !== 0 ? cm.toFixed(1) : Math.round(cm);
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
      name: 'Classic Crisp-Corner',
      badge: 'Traditional',
      desc: 'Hidden bottom seam with sharp folded ends.'
    },
    {
      id: 'diagonal',
      name: 'Japanese Diagonal',
      badge: 'Less paper & tape',
      desc: '45° square-sheet wrap with sleek diagonal folds and just 2 strips of tape.'
    }
  ],
  cylinder: [
    {
      id: 'pleated',
      name: 'Pleated Cylinder',
      badge: 'Classic',
      desc: 'Clockwise fan pleats flattened cleanly at both ends.'
    }
  ],
  flat: [
    {
      id: 'envelope',
      name: 'Envelope Pocket',
      badge: 'Classic',
      desc: 'Sleek pocket wrap with a pointed 45° envelope flap.'
    },
    {
      id: 'diagonal',
      name: 'Japanese Diagonal',
      badge: 'Less paper & tape',
      desc: '45° square-sheet wrap with crisp diagonal seams and just 2 strips of tape.'
    }
  ],
  sphere: [
    {
      id: 'bouquet',
      name: 'Gathered Bouquet',
      badge: 'Classic',
      desc: 'Ruffled bouquet top gathered smoothly around curves.'
    }
  ],
  soft: [
    {
      id: 'bag',
      name: 'DIY Gusseted Bag',
      badge: 'Classic',
      desc: 'Custom-fitted standing gift bag for soft or awkward items.'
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
      return buildEnvelopeFlatPlan(dims, unit);
    case 'sphere':
      return buildBouquetSpherePlan(dims, unit);
    case 'soft':
      return buildDiyBagPlan(dims, unit);
    case 'box':
    default:
      return buildClassicBoxPlan(dims, unit);
  }
}

// ----------------------------------------------------------------------------
// 1. BOX — Boutique Crisp-Corner Wrap (Top-First -> Wings -> Bottom Up)
// Blueprint & Stage 3 both orient paperW (wrap-around) HORIZONTALLY.
// ----------------------------------------------------------------------------
function buildClassicBoxPlan(dims, unit) {
  const { l, w, h } = dims;
  const paperW = Math.ceil(2 * (w + h) + 4); // Horizontal wrap-around girth
  const endOverhang = Math.max(4, Math.round(h * 0.75 * 10) / 10);
  const paperL = Math.ceil(l + 2 * endOverhang); // Vertical length + both ends
  const seamCount = l > 20 ? 2 : 1;
  const seamLen = l > 28 ? 5 : 4;
  const endLen = w > 22 ? 5 : 4;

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
      placement: 'box',
      note: `Lay the paper <strong>pattern side down</strong> with the ${fmtLen(paperW, unit)} edge across. Place your box upside-down in the center with its longer sides running top-to-bottom.`
    },
    tapeStrips,
    steps: [
      {
        id: 'place',
        anim: 'box-place',
        title: 'Center the box face-down',
        desc: `Lay your cut sheet pattern-side down (${fmtLen(paperW, unit)} wide) and set the box upside-down in the middle, with its longer sides running top-to-bottom.`,
        tapeNeeded: null,
        tapeCount: 0
      },
      {
        id: 'sides',
        anim: 'box-sides',
        title: 'Wrap the sides snugly & tape',
        desc: `Pull the left side tightly over the box, then pull the right side over to overlap in the center. For a crisp boutique seam, fold the raw overlapping edge under by ${fmtLen(1, unit)} before taping.`,
        tapeNeeded: fmtTapeCallout(seamCount, seamLen, unit),
        tapeCount: seamCount
      },
      {
        id: 'top-flap',
        anim: 'box-top-flap',
        title: 'Fold the top flap down first',
        desc: 'At one open end, fold the top paper flap straight down flat against the box end. Crease firmly along the top box edge — two neat triangular wings will naturally pop out to the left and right.',
        tapeNeeded: null,
        tapeCount: 0
      },
      {
        id: 'wings',
        anim: 'box-wings',
        title: 'Fold both side wings inward',
        desc: 'Press the left and right triangular side wings flat against the box end, creasing sharply along both vertical box corners.',
        tapeNeeded: null,
        tapeCount: 0
      },
      {
        id: 'bottom-flap',
        anim: 'box-bottom-flap',
        title: 'Fold the bottom triangle up & tape',
        desc: 'Fold the remaining bottom triangle straight up over the wings so it lies flat against the box end, then seal the tip with tape.',
        tapeNeeded: fmtTapeCallout(1, endLen, unit),
        tapeCount: 1
      },
      {
        id: 'end2',
        anim: 'box-end2',
        title: 'Repeat on the other end & flip',
        desc: 'Turn the box around and repeat the same three folds (top down, wings in, bottom up) and tape shut. Flip the box right-side up — your seam is completely hidden underneath!',
        tapeNeeded: fmtTapeCallout(1, endLen, unit),
        tapeCount: 1
      }
    ]
  };
}

// ----------------------------------------------------------------------------
// 2. CYLINDER — Pleated Cylinder Wrap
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
      note: `Lay the paper <strong>pattern side down</strong> and place the cylinder horizontally near the top edge, leaving about ${fmtLen(overhang, unit)} extending past both the left and right ends.`
    },
    tapeStrips,
    steps: [
      {
        id: 'cyl-place',
        anim: 'cyl-place',
        title: 'Align the cylinder near the top edge',
        desc: `Lay the cylinder horizontally near the top edge of the sheet (pattern down) with equal paper (${fmtLen(overhang, unit)}) extending past the left and right ends. Hold the leading paper edge straight against the side.`,
        tapeNeeded: null,
        tapeCount: 0
      },
      {
        id: 'cyl-roll',
        anim: 'cyl-roll',
        title: 'Roll tightly & tape the seam',
        desc: `Roll the cylinder snugly down the sheet, keeping both ends flush so the paper doesn't drift sideways. Pull taut with a ${fmtLen(3, unit)} overlap and tape the lengthwise seam flat.`,
        tapeNeeded: fmtTapeCallout(seamCount, 4, unit),
        tapeCount: seamCount
      },
      {
        id: 'cyl-base',
        anim: 'cyl-base',
        title: 'Pleat & flatten the bottom',
        desc: 'Stand the cylinder upside-down. Fold small overlapping fan pleats clockwise all the way around the rim, press the base flat against the table so it sits level, and tape the center.',
        tapeNeeded: fmtTapeCallout(1, endLen, unit),
        tapeCount: 1
      },
      {
        id: 'cyl-top',
        anim: 'cyl-top',
        title: 'Pleat & seal the top',
        desc: 'Stand the cylinder upright and fold the same clockwise overlapping pleats around the top rim, then seal the center with tape.',
        tapeNeeded: fmtTapeCallout(1, endLen, unit),
        tapeCount: 1
      }
    ]
  };
}

// ----------------------------------------------------------------------------
// 3. FLAT / SLIM — Envelope Pocket Wrap
// Blueprint & Stage 3 both orient paperW HORIZONTALLY and paperL VERTICALLY.
// ----------------------------------------------------------------------------
function buildEnvelopeFlatPlan(dims, unit) {
  const { l, w, h } = dims;
  const bottomAllow = Math.ceil(h + 4);
  const topFlap = Math.min(Math.ceil(w * 0.5), 14);
  const paperW = Math.ceil(2 * w + 2 * h + 4); // Horizontal wrap-around
  const paperL = Math.ceil(l + h + bottomAllow + topFlap); // Vertical length + bottom + full 45° flap
  const seamCount = l > 26 ? 2 : 1;

  const tapeStrips = [];
  for (let i = 0; i < seamCount; i++) {
    tapeStrips.push({ id: `env-seam-${i}`, lengthCm: 5 });
  }
  tapeStrips.push(
    { id: 'env-bot', lengthCm: 5 },
    { id: 'env-flap', lengthCm: 4 }
  );

  return {
    paper: {
      horizCm: paperW,
      vertCm: paperL,
      placement: 'envelope',
      note: `Lay the paper <strong>pattern side down</strong> and set your gift slightly below center, leaving about ${fmtLen(bottomAllow, unit)} at the bottom and ${fmtLen(topFlap, unit)} at the top for the envelope flap.`
    },
    tapeStrips,
    steps: [
      {
        id: 'env-place',
        anim: 'flat-place',
        title: 'Set your gift slightly below center',
        desc: `Place your flat gift face-down on the paper, leaving about ${fmtLen(bottomAllow, unit)} at the bottom and ${fmtLen(topFlap, unit)} at the top for the pointed envelope flap.`,
        tapeNeeded: null,
        tapeCount: 0
      },
      {
        id: 'env-sides',
        anim: 'flat-sides',
        title: 'Fold both sides over & tape',
        desc: 'Fold the left and right edges snugly over the back of the gift so they overlap in the middle, creasing cleanly along the slim edges, and secure with tape.',
        tapeNeeded: fmtTapeCallout(seamCount, 5, unit),
        tapeCount: seamCount
      },
      {
        id: 'env-bottom',
        anim: 'flat-bottom',
        title: 'Fold the bottom edge up & tape',
        desc: 'Pinch the two tiny side edges flat, fold the bottom overhang straight up against the back, crease firmly, and secure with tape.',
        tapeNeeded: fmtTapeCallout(1, 5, unit),
        tapeCount: 1
      },
      {
        id: 'env-corners',
        anim: 'flat-corners',
        title: 'Shape the pointed envelope flap',
        desc: 'At the open top, tuck the back paper layer flat against the gift edge, then fold the front layer’s two top corners inward at 45° to form a crisp triangle flap.',
        tapeNeeded: null,
        tapeCount: 0
      },
      {
        id: 'env-seal',
        anim: 'flat-seal',
        title: 'Fold the flap down & seal',
        desc: 'Fold the pointed envelope flap smoothly down over the back and seal the tip with your last strip of tape.',
        tapeNeeded: fmtTapeCallout(1, 4, unit),
        tapeCount: 1
      }
    ]
  };
}

// ----------------------------------------------------------------------------
// 4. ROUND — Gathered Bouquet Wrap
// Fixed square formula: Math.ceil(Math.PI * d + 12) so mid-edges always close!
// Uses 1 short anti-roll anchor strip + 1 long wrap-around neck strip (15 cm).
// ----------------------------------------------------------------------------
function buildBouquetSpherePlan(dims, unit) {
  const d = dims.d || 18;
  const side = Math.ceil(Math.PI * d + 12);
  const largeNote =
    side > 72
      ? ' Soft wrapping paper or two overlapped sheets of tissue paper gather smoothest at this size.'
      : ' Soft wrapping paper or tissue paper gathers most smoothly around curves.';

  const tapeStrips = [
    { id: 'sph-anchor', lengthCm: 4 },
    { id: 'sph-neck', lengthCm: 15 }
  ];

  return {
    paper: {
      horizCm: side,
      vertCm: side,
      placement: 'sphere',
      note: `Cut a square sheet (<strong>pattern side down</strong>) and set your round gift right in the dead center.${largeNote}`
    },
    tapeStrips,
    steps: [
      {
        id: 'sph-place',
        anim: 'sphere-place',
        title: 'Center the gift on your square',
        desc: 'Lay your square sheet pattern-side down. Roll the short tape strip into a sticky loop under the gift if it tends to roll, and set it right in the center.',
        tapeNeeded: fmtTapeCallout(1, 4, unit) + ' (optional anti-roll loop)',
        tapeCount: 1
      },
      {
        id: 'sph-lift1',
        anim: 'sphere-lift1',
        title: 'Lift two opposite diagonal corners',
        desc: 'Pick up two opposite diagonal corners of the square and bring them up to meet directly above the gift. Hold them together with one hand.',
        tapeNeeded: null,
        tapeCount: 0
      },
      {
        id: 'sph-lift2',
        anim: 'sphere-lift2',
        title: 'Bring the other two corners up',
        desc: 'Lift the remaining two opposite corners up to join them, gently gathering and pleating the loose paper smoothly around the sides.',
        tapeNeeded: null,
        tapeCount: 0
      },
      {
        id: 'sph-gather',
        anim: 'sphere-gather',
        title: 'Pinch the neck & wrap tape around',
        desc: 'Pinch all the paper pleats snugly right above the gift and wrap your long tape strip completely around the neck so it sticks cleanly to itself (or tie with ribbon/rubber band).',
        tapeNeeded: fmtTapeCallout(1, 15, unit),
        tapeCount: 1
      },
      {
        id: 'sph-fluff',
        anim: 'sphere-fluff',
        title: 'Fan out the ruffled bouquet top',
        desc: 'Gently open and fluff the gathered paper petals outward at the top like a bouquet so it looks full and festive!',
        tapeNeeded: null,
        tapeCount: 0
      }
    ]
  };
}

// ----------------------------------------------------------------------------
// 5. SOFT / ODD — DIY Gusseted Paper Gift Bag (6 Crisp Steps)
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
      note: `Lay the paper <strong>pattern side down</strong> (${fmtLen(paperW, unit)} wide). You'll turn this sheet into a custom-fitted gift bag, then drop your gift right inside!`
    },
    tapeStrips,
    steps: [
      {
        id: 'bag-tube',
        anim: 'bag-tube',
        title: 'Fold into a flat paper tube',
        desc: `Fold the left and right edges inward so they overlap by about ${fmtLen(3, unit)} in the center, and secure the vertical back seam with two strips of tape.`,
        tapeNeeded: fmtTapeCallout(2, 5, unit),
        tapeCount: 2
      },
      {
        id: 'bag-base-open',
        anim: 'bag-base-open',
        title: 'Fold bottom up & open into a hexagon',
        desc: `Fold the bottom edge up by ${fmtLen(baseFold, unit)} toward the seam side and crease well. Open that folded pocket and press it flat into a wide hexagon with pointed side corners.`,
        tapeNeeded: null,
        tapeCount: 0
      },
      {
        id: 'bag-base-tape',
        anim: 'bag-base-tape',
        title: 'Fold the base flaps inward & tape',
        desc: 'Fold the top and bottom flat flaps of the hexagon inward so they overlap in the center, and seal the flat bottom firmly with two strips of tape.',
        tapeNeeded: fmtTapeCallout(2, 5, unit),
        tapeCount: 2
      },
      {
        id: 'bag-gussets',
        anim: 'bag-gussets',
        title: 'Pre-crease both side gussets',
        desc: 'While the bag is still flat, fold the left and right outer edges inward to line up with the pointed base corners. Crease firmly, then unfold — this lets your bag stand up cleanly!',
        tapeNeeded: null,
        tapeCount: 0
      },
      {
        id: 'bag-open',
        anim: 'bag-open',
        title: 'Pop the bag open & add your gift',
        desc: 'Stand the bag upright, push the flat bottom down from the inside so the creased sides pop into shape, and drop your soft or awkward gift right in!',
        tapeNeeded: null,
        tapeCount: 0
      },
      {
        id: 'bag-seal',
        anim: 'bag-seal',
        title: 'Fold the top cuff & seal',
        desc: `Pinch the open top edges together, fold the top edge neatly down toward the back by about ${fmtLen(3.5, unit)}, and seal the center with your last strip of tape.`,
        tapeNeeded: fmtTapeCallout(1, 5, unit),
        tapeCount: 1
      }
    ]
  };
}

// ----------------------------------------------------------------------------
// 6. JAPANESE DIAGONAL WRAP (Naname-Tsutsumi) — For Box & Flat / Slim
// Mathematically verified minimum square side with 2 cm fold overlap margin:
//   S = ceil((L + W) / sqrt(2) + sqrt(2) * H + 3)
// Uses just 2 strips of tape (1 anchor + 1 final seal) and hides all seams!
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
      note: `Cut a <strong>${fmtLen(side, unit)} square</strong>, lay it <strong>pattern side down</strong> rotated 45° like a diamond, and center your ${giftWord} upside-down straight across the middle.`
    },
    tapeStrips,
    steps: [
      {
        id: 'diag-place',
        anim: 'diag-place',
        title: 'Center the gift on the diamond',
        desc: `Turn your ${fmtLen(side, unit)} square sheet 45° like a diamond (pattern facing down). Place your ${giftWord} upside-down in the center with its longer edges running left-to-right.`,
        tapeNeeded: null,
        tapeCount: 0
      },
      {
        id: 'diag-bottom',
        anim: 'diag-bottom',
        title: 'Fold the bottom corner up & tack',
        desc: `Pull the bottom corner snugly up over the lower edge of the ${giftWord} onto the back. Crease firmly along the edge and tack the tip down with 1 strip of tape so it stays tight.`,
        tapeNeeded: fmtTapeCallout(1, tapeLen, unit),
        tapeCount: 1
      },
      {
        id: 'diag-left',
        anim: 'diag-left',
        title: 'Crease & fold the left corner in',
        desc: 'Pull the left corner tightly across the left side wall onto the back, creasing the lower edge neatly so a crisp diagonal fold forms along the corner.',
        tapeNeeded: null,
        tapeCount: 0
      },
      {
        id: 'diag-right',
        anim: 'diag-right',
        title: 'Crease & fold the right corner in',
        desc: 'Pull the right corner tightly across the right side wall over the left flap, creasing sharply along the corner so both diagonal edges lie smooth and flat.',
        tapeNeeded: null,
        tapeCount: 0
      },
      {
        id: 'diag-top',
        anim: 'diag-top',
        title: 'Fold the top corner down, seal & flip',
        desc: `Pull the final top corner snugly down over the back — it naturally forms a sleek diagonal seam. Seal the tip with your last strip of tape, then flip the ${giftWord} right-side up!`,
        tapeNeeded: fmtTapeCallout(1, tapeLen, unit),
        tapeCount: 1
      }
    ]
  };
}
