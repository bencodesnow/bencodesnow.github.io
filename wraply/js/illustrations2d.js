// ============================================================================
// Wraply 2D — High-Clarity Craft-Book SVG Illustrations (All 5 Shapes)
// Dynamic tape counts, accurate geometry, zero clipping, consistent views.
// ============================================================================

import { fmtLen } from './data.js';

const PAPER_OUT = '#d2aa7b';
const PAPER_OUT_MID = '#c79b6a';
const PAPER_OUT_DARK = '#a97d4f';
const PAPER_IN = '#fbf6ec';
const GIFT_FILL = '#e8d3ba';
const GIFT_STROKE = '#826040';
const ACCENT = '#c8623e';
const INK = '#3b2e25';
const TAPE_FILL = '#f7e6ad';
const TAPE_STROKE = '#c7a44d';

function svgDefs(prefix) {
  return `
  <defs>
    <marker id="arr-${prefix}" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto-start-reverse">
      <path d="M 1 1 L 9 5 L 1 9 z" fill="${ACCENT}" />
    </marker>
    <pattern id="mat-grid-${prefix}" width="24" height="24" patternUnits="userSpaceOnUse">
      <path d="M 24 0 L 0 0 0 24" fill="none" stroke="rgba(120,92,66,0.09)" stroke-width="1"/>
    </pattern>
  </defs>
`;
}

function tapeRect(x, y, w, h, rot = 0) {
  const cx = x + w / 2;
  const cy = y + h / 2;
  return `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="2.5"
    transform="rotate(${rot} ${cx} ${cy})"
    fill="${TAPE_FILL}" fill-opacity="0.93" stroke="${TAPE_STROKE}" stroke-width="1.5" />`;
}

function dimLine(x1, y1, x2, y2, label, ox = 0, oy = 0) {
  const mx = (x1 + x2) / 2 + ox;
  const my = (y1 + y2) / 2 + oy;
  const isHoriz = Math.abs(y1 - y2) < 2;
  const t1 = isHoriz
    ? `<line x1="${x1}" y1="${y1 - 5}" x2="${x1}" y2="${y1 + 5}" stroke="${ACCENT}" stroke-width="1.8"/>
       <line x1="${x2}" y1="${y2 - 5}" x2="${x2}" y2="${y2 + 5}" stroke="${ACCENT}" stroke-width="1.8"/>`
    : `<line x1="${x1 - 5}" y1="${y1}" x2="${x1 + 5}" y2="${y1}" stroke="${ACCENT}" stroke-width="1.8"/>
       <line x1="${x2 - 5}" y1="${y2}" x2="${x2 + 5}" y2="${y2}" stroke="${ACCENT}" stroke-width="1.8"/>`;

  return `
    <line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${ACCENT}" stroke-width="1.8" />
    ${t1}
    <rect x="${mx - 28}" y="${my - 11}" width="56" height="22" rx="11" fill="#fffdf9" stroke="rgba(167,74,41,0.32)" stroke-width="1.2"/>
    <text x="${mx}" y="${my + 4}" text-anchor="middle" font-size="11.5" font-weight="700" fill="${INK}">${label}</text>
  `;
}

function teddySvg(cx, bottomY, s) {
  return `
    <g transform="translate(${cx}, ${bottomY}) scale(${s})">
      <circle cx="-26" cy="-102" r="12" fill="#b88758" stroke="${GIFT_STROKE}" stroke-width="2.2"/>
      <circle cx="26" cy="-102" r="12" fill="#b88758" stroke="${GIFT_STROKE}" stroke-width="2.2"/>
      <circle cx="-26" cy="-102" r="6" fill="#e5c7a3"/>
      <circle cx="26" cy="-102" r="6" fill="#e5c7a3"/>
      <ellipse cx="-38" cy="-52" rx="14" ry="20" transform="rotate(24 -38 -52)" fill="#b88758" stroke="${GIFT_STROKE}" stroke-width="2.2"/>
      <ellipse cx="38" cy="-52" rx="14" ry="20" transform="rotate(-24 38 -52)" fill="#b88758" stroke="${GIFT_STROKE}" stroke-width="2.2"/>
      <ellipse cx="0" cy="-42" rx="36" ry="38" fill="#cc9d6e" stroke="${GIFT_STROKE}" stroke-width="2.2"/>
      <ellipse cx="0" cy="-38" rx="20" ry="23" fill="#ebd3b7"/>
      <circle cx="0" cy="-84" r="28" fill="#cc9d6e" stroke="${GIFT_STROKE}" stroke-width="2.2"/>
      <ellipse cx="0" cy="-76" rx="13" ry="10" fill="#ebd3b7"/>
      <ellipse cx="0" cy="-79" rx="5.5" ry="4" fill="#4a3525"/>
      <circle cx="-10" cy="-89" r="3" fill="#4a3525"/>
      <circle cx="10" cy="-89" r="3" fill="#4a3525"/>
      <path d="M -5 -72 Q 0 -68 5 -72" fill="none" stroke="#4a3525" stroke-width="1.8" stroke-linecap="round"/>
      <ellipse cx="-22" cy="-12" rx="15" ry="12" fill="#b88758" stroke="${GIFT_STROKE}" stroke-width="2.2"/>
      <ellipse cx="22" cy="-12" rx="15" ry="12" fill="#b88758" stroke="${GIFT_STROKE}" stroke-width="2.2"/>
      <ellipse cx="-22" cy="-12" rx="8" ry="6" fill="#ebd3b7"/>
      <ellipse cx="22" cy="-12" rx="8" ry="6" fill="#ebd3b7"/>
    </g>
  `;
}

// ============================================================================
// Stage 1: Clean 2D Scaled Gift Preview with Live Ruler
// ============================================================================
export function renderPreview2D(shapeId, dims, sizeScale01, unit) {
  const s = 0.56 + sizeScale01 * 0.56;
  const cx = 200;
  const floorY = 230;
  let body = '';

  if (shapeId === 'box') {
    const w = Math.round(165 * s);
    const h = Math.round(92 * s);
    const x = cx - w / 2;
    const y = floorY - h;
    body = `
      <ellipse cx="${cx}" cy="${floorY + 3}" rx="${w * 0.54}" ry="9" fill="rgba(75,50,30,0.12)" />
      <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="7" fill="${GIFT_FILL}" stroke="${GIFT_STROKE}" stroke-width="2.6" />
      <line x1="${x + 12}" y1="${y + 12}" x2="${x + w - 12}" y2="${y + 12}" stroke="rgba(255,255,255,0.45)" stroke-width="2" stroke-linecap="round"/>
      ${dimLine(x, floorY + 26, x + w, floorY + 26, fmtLen(dims.l, unit), 0, 16)}
      ${dimLine(x + w + 24, y, x + w + 24, floorY, fmtLen(dims.h, unit), 26, 0)}
    `;
  } else if (shapeId === 'cylinder') {
    // Respect actual d/h proportion so Small (8x11) looks squat and Medium/Large look taller
    const ratio = dims.h / Math.max(dims.d, 1);
    const h = Math.round(Math.min(168, Math.max(76, 68 * Math.min(ratio, 2.5))) * (0.68 + sizeScale01 * 0.42));
    const w = Math.round(Math.min(120, Math.max(54, h / Math.max(0.85, Math.min(ratio, 2.5)))));
    const rx = w / 2;
    const ry = Math.max(8, Math.round(rx * 0.28));
    const x = cx - rx;
    const y = floorY - h;
    body = `
      <ellipse cx="${cx}" cy="${floorY + 3}" rx="${rx * 1.12}" ry="9" fill="rgba(75,50,30,0.12)" />
      <path d="M ${x} ${y + ry} L ${x} ${floorY - ry} A ${rx} ${ry} 0 0 0 ${x + w} ${floorY - ry} L ${x + w} ${y + ry} Z"
        fill="${GIFT_FILL}" stroke="${GIFT_STROKE}" stroke-width="2.6" />
      <ellipse cx="${cx}" cy="${y + ry}" rx="${rx}" ry="${ry}" fill="#efe0cb" stroke="${GIFT_STROKE}" stroke-width="2.6" />
      ${dimLine(x, floorY + 26, x + w, floorY + 26, `Ø ${fmtLen(dims.d, unit)}`, 0, 16)}
      ${dimLine(x + w + 24, y + ry, x + w + 24, floorY - ry, fmtLen(dims.h, unit), 26, 0)}
    `;
  } else if (shapeId === 'flat') {
    const w = Math.round(175 * s);
    const h = Math.round(36 * s);
    const x = cx - w / 2;
    const y = floorY - h;
    body = `
      <ellipse cx="${cx}" cy="${floorY + 3}" rx="${w * 0.54}" ry="8" fill="rgba(75,50,30,0.12)" />
      <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="5" fill="${GIFT_FILL}" stroke="${GIFT_STROKE}" stroke-width="2.6" />
      <line x1="${x + 12}" y1="${y + h / 2}" x2="${x + w - 12}" y2="${y + h / 2}" stroke="${GIFT_STROKE}" stroke-opacity="0.35" stroke-width="1.5" />
      ${dimLine(x, floorY + 26, x + w, floorY + 26, fmtLen(dims.l, unit), 0, 16)}
      ${dimLine(x + w + 24, y, x + w + 24, floorY, fmtLen(dims.h, unit), 26, 0)}
    `;
  } else if (shapeId === 'sphere') {
    const r = Math.round(66 * s);
    const cy = floorY - r;
    body = `
      <ellipse cx="${cx}" cy="${floorY + 3}" rx="${r * 0.92}" ry="9" fill="rgba(75,50,30,0.12)" />
      <circle cx="${cx}" cy="${cy}" r="${r}" fill="${GIFT_FILL}" stroke="${GIFT_STROKE}" stroke-width="2.6" />
      <ellipse cx="${cx}" cy="${cy}" rx="${r}" ry="${Math.round(r * 0.3)}" fill="none" stroke="${GIFT_STROKE}" stroke-opacity="0.32" stroke-width="1.6" stroke-dasharray="5 4" />
      <circle cx="${cx - r * 0.3}" cy="${cy - r * 0.3}" r="${r * 0.16}" fill="rgba(255,255,255,0.4)" />
      ${dimLine(cx - r, floorY + 26, cx + r, floorY + 26, `Ø ${fmtLen(dims.d, unit)}`, 0, 16)}
    `;
  } else {
    const bearScale = 0.85 + sizeScale01 * 0.65;
    const h = Math.round(115 * bearScale);
    body = `
      <ellipse cx="${cx}" cy="${floorY + 2}" rx="${Math.round(48 * bearScale)}" ry="9" fill="rgba(75,50,30,0.12)" />
      ${teddySvg(cx, floorY, bearScale)}
      ${dimLine(cx + Math.round(58 * bearScale), floorY - h, cx + Math.round(58 * bearScale), floorY, fmtLen(dims.l, unit), 26, 0)}
    `;
  }

  return `
    <svg viewBox="0 0 420 290" role="img" aria-label="2D preview of ${shapeId}">
      ${svgDefs('preview')}
      <rect x="24" y="18" width="372" height="254" rx="18" fill="url(#mat-grid-preview)" stroke="rgba(120,92,66,0.14)" stroke-width="1.2" />
      ${body}
    </svg>
  `;
}

// ============================================================================
// Stage 3: High-Clarity 2D Step-by-Step Diagrams (Dynamic Tape Count!)
// ============================================================================
export function renderStep2D(animId, shapeId, celebrating = false, stepMeta = {}, styleId = null) {
  if (celebrating) {
    return renderDone2D(shapeId, styleId);
  }
  const tc = stepMeta.tapeCount ?? 1;

  // Dynamic tape helpers so SVG always matches exact strip count
  const boxSeamTape = tc >= 2
    ? `${tapeRect(222, 128, 48, 17)}${tapeRect(222, 206, 48, 17)}`
    : tapeRect(222, 166, 48, 17);

  const cylSeamTape = tc >= 2
    ? `${tapeRect(172, 154, 40, 17, 90)}${tapeRect(268, 154, 40, 17, 90)}`
    : tapeRect(220, 154, 40, 17, 90);

  const flatSeamTape = tc >= 2
    ? `${tapeRect(220, 132, 46, 17)}${tapeRect(220, 198, 46, 17)}`
    : tapeRect(220, 166, 46, 17);

  // Overlapping clockwise fan-pleats for cylinder base/top
  const fanPleats = Array.from({ length: 8 }, (_, i) => {
    const a1 = (i / 8) * Math.PI * 2;
    const a2 = ((i + 1) / 8) * Math.PI * 2;
    const aMid = a1 + 0.32;
    const r = 94;
    const x1 = 240 + Math.cos(a1) * r;
    const y1 = 172 + Math.sin(a1) * r;
    const x2 = 240 + Math.cos(a2) * r;
    const y2 = 172 + Math.sin(a2) * r;
    const xm = 240 + Math.cos(aMid) * (r * 0.22);
    const ym = 172 + Math.sin(aMid) * (r * 0.22);
    const fill = i % 2 === 0 ? PAPER_OUT : '#cfa373';
    return `<polygon points="${xm.toFixed(1)},${ym.toFixed(1)} ${x1.toFixed(1)},${y1.toFixed(1)} ${x2.toFixed(1)},${y2.toFixed(1)}"
      fill="${fill}" stroke="${PAPER_OUT_DARK}" stroke-width="1.8" stroke-linejoin="round"/>`;
  }).join('');

  const diagrams = {
    // ========================================================================
    // 1. BOX (6 Crisp Boutique Steps: Top-First -> Side Wings -> Bottom Up)
    // ========================================================================
    'box-place': `
      <rect x="64" y="48" width="352" height="248" rx="10" fill="${PAPER_IN}" stroke="${PAPER_OUT}" stroke-width="4"/>
      <path d="M 388 296 L 416 268 L 416 296 Z" fill="${PAPER_OUT}"/>
      <!-- Box oriented with longer sides running top-to-bottom -->
      <rect x="172" y="96" width="136" height="152" rx="7" fill="${GIFT_FILL}" stroke="${GIFT_STROKE}" stroke-width="2.6"/>
      <text x="240" y="168" text-anchor="middle" font-size="13.5" font-weight="700" fill="${INK}">Box face-down</text>
      <text x="240" y="186" text-anchor="middle" font-size="11.5" fill="#68594e">Long sides top-to-bottom</text>
      <text x="240" y="322" text-anchor="middle" font-size="12.5" font-weight="600" fill="#68594e">Top-down view · Pattern facing the table</text>
    `,
    'box-sides': `
      <!-- Open paper overhang at top & bottom of wrapped sleeve -->
      <rect x="150" y="46" width="180" height="46" rx="4" fill="${PAPER_IN}" stroke="${PAPER_OUT_DARK}" stroke-width="2.2" stroke-dasharray="5 3"/>
      <rect x="150" y="256" width="180" height="46" rx="4" fill="${PAPER_IN}" stroke="${PAPER_OUT_DARK}" stroke-width="2.2" stroke-dasharray="5 3"/>
      <!-- Main wrapped box sleeve -->
      <rect x="150" y="92" width="180" height="164" rx="5" fill="${PAPER_OUT}" stroke="${PAPER_OUT_DARK}" stroke-width="2.8"/>
      <!-- Crisp hemmed center overlap seam -->
      <line x1="246" y1="46" x2="246" y2="302" stroke="${PAPER_OUT_DARK}" stroke-width="2.5"/>
      <line x1="234" y1="92" x2="234" y2="256" stroke="${PAPER_IN}" stroke-width="1.6" stroke-dasharray="4 4"/>
      <!-- Wrap arrows from left & right -->
      <path d="M 74 174 Q 112 136 196 164" fill="none" stroke="${ACCENT}" stroke-width="3.2" stroke-dasharray="6 4" marker-end="url(#arr)"/>
      <path d="M 406 174 Q 368 136 284 164" fill="none" stroke="${ACCENT}" stroke-width="3.2" stroke-dasharray="6 4" marker-end="url(#arr)"/>
      ${boxSeamTape}
      <text x="240" y="326" text-anchor="middle" font-size="12" font-weight="600" fill="#68594e">Open ends top &amp; bottom · Pull snug and tape the seam</text>
    `,
    'box-top-flap': `
      <text x="240" y="40" text-anchor="middle" font-size="13" font-weight="700" fill="#68594e">End view — fold the top flap down first</text>
      <!-- Side wings naturally popping out left & right -->
      <polygon points="130,96 78,248 130,248" fill="${PAPER_IN}" stroke="${PAPER_OUT_DARK}" stroke-width="2.4"/>
      <polygon points="350,96 402,248 350,248" fill="${PAPER_IN}" stroke="${PAPER_OUT_DARK}" stroke-width="2.4"/>
      <!-- Box end outline -->
      <rect x="130" y="96" width="220" height="152" rx="4" fill="${GIFT_FILL}" stroke="${GIFT_STROKE}" stroke-width="2" stroke-dasharray="5 3"/>
      <!-- Top flap folded straight down flat against the box end -->
      <polygon points="130,96 350,96 312,192 168,192" fill="${PAPER_OUT}" stroke="${PAPER_OUT_DARK}" stroke-width="2.8"/>
      <!-- Downward fold arrow -->
      <path d="M 240 58 L 240 132" fill="none" stroke="${ACCENT}" stroke-width="3.4" marker-end="url(#arr)"/>
      <text x="240" y="294" text-anchor="middle" font-size="12.5" font-weight="600" fill="#68594e">Crease the top edge firmly — two side wings pop out</text>
    `,
    'box-wings': `
      <text x="240" y="40" text-anchor="middle" font-size="13" font-weight="700" fill="#68594e">End view — fold both side wings inward</text>
      <!-- Outer box end with top flap already flat underneath -->
      <rect x="130" y="96" width="220" height="152" rx="4" fill="${PAPER_OUT_MID}" stroke="${PAPER_OUT_DARK}" stroke-width="2.6"/>
      <!-- Left & right side wings folded cleanly inward -->
      <polygon points="130,96 130,248 214,174" fill="${PAPER_OUT}" stroke="${PAPER_OUT_DARK}" stroke-width="2.6"/>
      <polygon points="350,96 350,248 266,174" fill="${PAPER_OUT}" stroke="${PAPER_OUT_DARK}" stroke-width="2.6"/>
      <!-- Bottom triangle flap still extending downward -->
      <polygon points="130,248 350,248 240,286" fill="${PAPER_IN}" stroke="${PAPER_OUT_DARK}" stroke-width="2.4"/>
      <!-- Inward fold arrows -->
      <path d="M 74 174 L 154 174" fill="none" stroke="${ACCENT}" stroke-width="3.4" marker-end="url(#arr)"/>
      <path d="M 406 174 L 326 174" fill="none" stroke="${ACCENT}" stroke-width="3.4" marker-end="url(#arr)"/>
      <text x="240" y="318" text-anchor="middle" font-size="12.5" font-weight="600" fill="#68594e">Crease both vertical corners sharply inward</text>
    `,
    'box-bottom-flap': `
      <text x="240" y="40" text-anchor="middle" font-size="13" font-weight="700" fill="#68594e">End view — fold the bottom triangle up &amp; tape</text>
      <rect x="130" y="96" width="220" height="152" rx="4" fill="${PAPER_OUT_MID}" stroke="${PAPER_OUT_DARK}" stroke-width="2.8"/>
      <polygon points="130,96 130,248 214,174" fill="${PAPER_OUT}" stroke="${PAPER_OUT_DARK}" stroke-width="2"/>
      <polygon points="350,96 350,248 266,174" fill="${PAPER_OUT}" stroke="${PAPER_OUT_DARK}" stroke-width="2"/>
      <!-- Bottom triangle folded cleanly up -->
      <polygon points="130,248 350,248 240,136" fill="#dfb98c" stroke="${PAPER_OUT_DARK}" stroke-width="2.8"/>
      <!-- Upward arrow -->
      <path d="M 240 282 L 240 202" fill="none" stroke="${ACCENT}" stroke-width="3.4" marker-end="url(#arr)"/>
      ${tapeRect(216, 128, 48, 17)}
      <text x="240" y="316" text-anchor="middle" font-size="12.5" font-weight="600" fill="#68594e">Fold bottom triangle straight up and tape the tip</text>
    `,
    'box-end2': `
      <!-- Clean wrapped box flipped right-side up -->
      <rect x="120" y="102" width="240" height="142" rx="9" fill="${PAPER_OUT}" stroke="${PAPER_OUT_DARK}" stroke-width="3"/>
      <!-- Crisp subtle end crease lines -->
      <polygon points="120,102 154,173 120,244" fill="${PAPER_OUT_MID}" stroke="${PAPER_OUT_DARK}" stroke-width="2"/>
      <polygon points="360,102 326,173 360,244" fill="${PAPER_OUT_MID}" stroke="${PAPER_OUT_DARK}" stroke-width="2"/>
      <path d="M 185 72 Q 240 38 295 72" fill="none" stroke="${ACCENT}" stroke-width="3.2" stroke-dasharray="6 4" marker-end="url(#arr)"/>
      <text x="240" y="286" text-anchor="middle" font-size="13" font-weight="700" fill="${INK}">Repeat on the other end, then flip right-side up!</text>
    `,

    // ========================================================================
    // 2. CYLINDER (4 Crisp Steps — True Clockwise Fan Pleats & Dynamic Tape)
    // ========================================================================
    'cyl-place': `
      <rect x="68" y="48" width="344" height="242" rx="10" fill="${PAPER_IN}" stroke="${PAPER_OUT}" stroke-width="4"/>
      <path d="M 384 290 L 412 262 L 412 290 Z" fill="${PAPER_OUT}"/>
      <!-- Horizontal cylinder with elliptical end-cap cues -->
      <rect x="140" y="76" width="200" height="68" rx="6" fill="${GIFT_FILL}" stroke="${GIFT_STROKE}" stroke-width="2.5"/>
      <ellipse cx="140" cy="110" rx="10" ry="34" fill="#efe0cb" stroke="${GIFT_STROKE}" stroke-width="2.4"/>
      <ellipse cx="340" cy="110" rx="10" ry="34" fill="${GIFT_FILL}" stroke="${GIFT_STROKE}" stroke-width="2.4"/>
      <text x="240" y="114" text-anchor="middle" font-size="13.5" font-weight="700" fill="${INK}">Cylinder</text>
      <!-- Overhang marks left & right -->
      <line x1="76" y1="110" x2="124" y2="110" stroke="${ACCENT}" stroke-width="2" stroke-dasharray="4 3"/>
      <line x1="356" y1="110" x2="404" y2="110" stroke="${ACCENT}" stroke-width="2" stroke-dasharray="4 3"/>
      <!-- Roll direction -->
      <path d="M 240 162 L 240 246" fill="none" stroke="${ACCENT}" stroke-width="3.2" stroke-dasharray="6 4" marker-end="url(#arr)"/>
      <text x="240" y="318" text-anchor="middle" font-size="12.5" font-weight="600" fill="#68594e">Equal overhang left &amp; right · Roll straight down</text>
    `,
    'cyl-roll': `
      <!-- Open hollow paper overhang ends left & right -->
      <rect x="78" y="116" width="54" height="96" rx="4" fill="${PAPER_IN}" stroke="${PAPER_OUT_DARK}" stroke-width="2.2" stroke-dasharray="5 3"/>
      <rect x="348" y="116" width="54" height="96" rx="4" fill="${PAPER_IN}" stroke="${PAPER_OUT_DARK}" stroke-width="2.2" stroke-dasharray="5 3"/>
      <!-- Main wrapped cylinder sleeve -->
      <rect x="132" y="116" width="216" height="96" fill="${PAPER_OUT}" stroke="${PAPER_OUT_DARK}" stroke-width="2.8"/>
      <!-- Solid overlapping lengthwise seam edge -->
      <line x1="78" y1="164" x2="402" y2="164" stroke="${PAPER_OUT_DARK}" stroke-width="2.5"/>
      <line x1="132" y1="172" x2="348" y2="172" stroke="${PAPER_IN}" stroke-width="1.4" stroke-dasharray="4 4"/>
      <!-- Wrap-around arrow -->
      <path d="M 240 62 Q 292 66 296 106" fill="none" stroke="${ACCENT}" stroke-width="3.2" marker-end="url(#arr)"/>
      ${cylSeamTape}
      <text x="240" y="268" text-anchor="middle" font-size="12.5" font-weight="600" fill="#68594e">Roll snugly into a sleeve &amp; tape the lengthwise seam</text>
    `,
    'cyl-base': `
      <text x="240" y="40" text-anchor="middle" font-size="13" font-weight="700" fill="#68594e">Looking down at the circular base</text>
      <circle cx="240" cy="172" r="95" fill="${PAPER_OUT}" stroke="${PAPER_OUT_DARK}" stroke-width="3"/>
      ${fanPleats}
      <!-- True CLOCKWISE curved arrow -->
      <path d="M 294 84 A 104 104 0 0 1 344 178" fill="none" stroke="${ACCENT}" stroke-width="3.2" marker-end="url(#arr)"/>
      ${tapeRect(216, 163, 48, 17)}
      <text x="240" y="308" text-anchor="middle" font-size="12.5" font-weight="600" fill="#68594e">Fold overlapping fan pleats clockwise, press flat &amp; tape</text>
    `,
    'cyl-top': `
      <!-- Proper curved cylinder upright -->
      <path d="M 166 104 L 166 254 A 74 20 0 0 0 314 254 L 314 104 Z" fill="${PAPER_OUT}" stroke="${PAPER_OUT_DARK}" stroke-width="3"/>
      <ellipse cx="240" cy="104" rx="74" ry="22" fill="#dfb98c" stroke="${PAPER_OUT_DARK}" stroke-width="2.8"/>
      <!-- Pinwheel pleats on top ellipse -->
      <g stroke="${PAPER_OUT_DARK}" stroke-width="1.5">
        <line x1="240" y1="104" x2="168" y2="104"/>
        <line x1="240" y1="104" x2="312" y2="104"/>
        <line x1="240" y1="104" x2="200" y2="86"/>
        <line x1="240" y1="104" x2="280" y2="86"/>
        <line x1="240" y1="104" x2="200" y2="122"/>
        <line x1="240" y1="104" x2="280" y2="122"/>
      </g>
      <!-- Fold inward arrows -->
      <path d="M 136 74 Q 168 62 204 88" fill="none" stroke="${ACCENT}" stroke-width="3" marker-end="url(#arr)"/>
      <path d="M 344 74 Q 312 62 276 88" fill="none" stroke="${ACCENT}" stroke-width="3" marker-end="url(#arr)"/>
      ${tapeRect(218, 96, 44, 15)}
      <text x="240" y="310" text-anchor="middle" font-size="12.5" font-weight="600" fill="#68594e">Stand upright, pleat the top rim clockwise &amp; tape</text>
    `,

    // ========================================================================
    // 3. FLAT / SLIM (5 Crisp Steps — Consistent Body & Dynamic Seam Tape)
    // ========================================================================
    'flat-place': `
      <rect x="92" y="38" width="296" height="258" rx="10" fill="${PAPER_IN}" stroke="${PAPER_OUT}" stroke-width="4"/>
      <path d="M 360 296 L 388 268 L 388 296 Z" fill="${PAPER_OUT}"/>
      <rect x="160" y="114" width="160" height="142" rx="6" fill="${GIFT_FILL}" stroke="${GIFT_STROKE}" stroke-width="2.5"/>
      <text x="240" y="188" text-anchor="middle" font-size="14" font-weight="700" fill="${INK}">Flat gift</text>
      <text x="240" y="78" text-anchor="middle" font-size="12" font-weight="700" fill="${ACCENT}">Extra top margin for flap</text>
      <text x="240" y="324" text-anchor="middle" font-size="12.5" font-weight="600" fill="#68594e">Pattern facing down · Slightly below center</text>
    `,
    'flat-sides': `
      <!-- Vertical pocket tube with dashed gift footprint -->
      <rect x="148" y="46" width="184" height="244" rx="8" fill="${PAPER_OUT}" stroke="${PAPER_OUT_DARK}" stroke-width="3"/>
      <rect x="156" y="114" width="168" height="140" rx="4" fill="none" stroke="${PAPER_IN}" stroke-width="1.6" stroke-dasharray="5 4"/>
      <line x1="244" y1="46" x2="244" y2="290" stroke="${PAPER_OUT_DARK}" stroke-width="2.4"/>
      <path d="M 80 174 L 184 174" fill="none" stroke="${ACCENT}" stroke-width="3.2" marker-end="url(#arr)"/>
      <path d="M 400 174 L 296 174" fill="none" stroke="${ACCENT}" stroke-width="3.2" marker-end="url(#arr)"/>
      ${flatSeamTape}
      <text x="240" y="322" text-anchor="middle" font-size="12.5" font-weight="600" fill="#68594e">Fold left &amp; right edges over the back and tape</text>
    `,
    'flat-bottom': `
      <rect x="148" y="54" width="184" height="218" rx="8" fill="${PAPER_OUT}" stroke="${PAPER_OUT_DARK}" stroke-width="3"/>
      <line x1="244" y1="54" x2="244" y2="226" stroke="${PAPER_OUT_DARK}" stroke-opacity="0.45" stroke-width="1.8"/>
      <rect x="148" y="226" width="184" height="46" rx="4" fill="${PAPER_OUT_MID}" stroke="${PAPER_OUT_DARK}" stroke-width="2.6"/>
      <path d="M 240 298 L 240 242" fill="none" stroke="${ACCENT}" stroke-width="3.4" marker-end="url(#arr)"/>
      ${tapeRect(216, 217, 48, 17)}
      <text x="240" y="324" text-anchor="middle" font-size="12.5" font-weight="600" fill="#68594e">Pinch tiny side edges flat, fold bottom up &amp; tape</text>
    `,
    'flat-corners': `
      <!-- Consistent body y=108..276 -->
      <rect x="148" y="108" width="184" height="168" rx="6" fill="${PAPER_OUT}" stroke="${PAPER_OUT_DARK}" stroke-width="3"/>
      <line x1="244" y1="108" x2="244" y2="232" stroke="${PAPER_OUT_DARK}" stroke-opacity="0.38" stroke-width="1.6"/>
      <rect x="148" y="232" width="184" height="44" rx="4" fill="${PAPER_OUT_MID}" stroke="${PAPER_OUT_DARK}" stroke-width="2"/>
      <!-- Dashed original square corners -->
      <polyline points="148,108 148,44 332,44 332,108" fill="none" stroke="${PAPER_OUT_DARK}" stroke-opacity="0.45" stroke-width="1.8" stroke-dasharray="5 4"/>
      <!-- 45-degree pointed triangle flap -->
      <polygon points="148,108 332,108 240,42" fill="#dfb98c" stroke="${PAPER_OUT_DARK}" stroke-width="2.8"/>
      <path d="M 118 54 L 178 82" fill="none" stroke="${ACCENT}" stroke-width="3" marker-end="url(#arr)"/>
      <path d="M 362 54 L 302 82" fill="none" stroke="${ACCENT}" stroke-width="3" marker-end="url(#arr)"/>
      <text x="240" y="314" text-anchor="middle" font-size="12.5" font-weight="600" fill="#68594e">Tuck back layer flat, then fold front corners in at 45°</text>
    `,
    'flat-seal': `
      <!-- Exact same body y=108..276 -->
      <rect x="148" y="108" width="184" height="168" rx="8" fill="${PAPER_OUT}" stroke="${PAPER_OUT_DARK}" stroke-width="3"/>
      <line x1="244" y1="176" x2="244" y2="232" stroke="${PAPER_OUT_DARK}" stroke-opacity="0.38" stroke-width="1.6"/>
      <rect x="148" y="232" width="184" height="44" rx="4" fill="${PAPER_OUT_MID}" stroke="${PAPER_OUT_DARK}" stroke-width="2"/>
      <!-- Pointed flap folded cleanly down -->
      <polygon points="148,108 332,108 240,180" fill="#dfb98c" stroke="${PAPER_OUT_DARK}" stroke-width="2.8"/>
      <path d="M 240 58 L 240 132" fill="none" stroke="${ACCENT}" stroke-width="3.2" marker-end="url(#arr)"/>
      ${tapeRect(218, 171, 44, 17)}
      <text x="240" y="314" text-anchor="middle" font-size="12.5" font-weight="600" fill="#68594e">Fold the pointed flap down &amp; seal the tip with tape</text>
    `,

    // ========================================================================
    // 4. ROUND / SPHERE (5 Crisp Steps — Connected Sheet & Wrap-Around Neck)
    // ========================================================================
    'sphere-place': `
      <rect x="115" y="44" width="250" height="250" rx="10" fill="${PAPER_IN}" stroke="${PAPER_OUT}" stroke-width="4"/>
      <path d="M 337 294 L 365 266 L 365 294 Z" fill="${PAPER_OUT}"/>
      <!-- Realistically scaled sphere (~34% of sheet width) -->
      <circle cx="240" cy="169" r="46" fill="${GIFT_FILL}" stroke="${GIFT_STROKE}" stroke-width="2.6"/>
      <text x="240" y="173" text-anchor="middle" font-size="13" font-weight="700" fill="${INK}">Gift</text>
      <!-- Subtle diagonal corner markers -->
      <circle cx="129" cy="58" r="5" fill="${ACCENT}" opacity="0.7"/>
      <circle cx="351" cy="280" r="5" fill="${ACCENT}" opacity="0.7"/>
      <text x="240" y="322" text-anchor="middle" font-size="12.5" font-weight="600" fill="#68594e">Center on your square sheet (pattern down)</text>
    `,
    'sphere-lift1': `
      <text x="240" y="38" text-anchor="middle" font-size="13" font-weight="700" fill="#68594e">Side view — lift two opposite diagonal corners</text>
      <!-- Continuous paper sheet cradling underneath the ball -->
      <path d="M 102 268 Q 160 282 240 280 Q 320 282 378 268 Q 340 162 254 114 L 226 114 Q 140 162 102 268 Z"
        fill="${PAPER_IN}" stroke="${PAPER_OUT_DARK}" stroke-width="2.6"/>
      <circle cx="240" cy="212" r="58" fill="${GIFT_FILL}" stroke="${GIFT_STROKE}" stroke-width="2.6"/>
      <!-- Curved lift arrows -->
      <path d="M 88 236 Q 114 134 196 98" fill="none" stroke="${ACCENT}" stroke-width="3.2" stroke-dasharray="6 4" marker-end="url(#arr)"/>
      <path d="M 392 236 Q 366 134 284 98" fill="none" stroke="${ACCENT}" stroke-width="3.2" stroke-dasharray="6 4" marker-end="url(#arr)"/>
      <text x="240" y="314" text-anchor="middle" font-size="12.5" font-weight="600" fill="#68594e">Bring two opposite corners up to meet above the gift</text>
    `,
    'sphere-lift2': `
      <!-- Seamless gathered silhouette cradling sphere (no hard horizontal cut!) -->
      <path d="M 218 88 L 262 88 L 284 156 A 68 68 0 1 1 196 156 Z" fill="${PAPER_OUT}" stroke="${PAPER_OUT_DARK}" stroke-width="3" stroke-linejoin="round"/>
      <!-- Gentle vertical pleat lines -->
      <path d="M 228 96 Q 212 162 204 226" fill="none" stroke="${PAPER_OUT_DARK}" stroke-opacity="0.55" stroke-width="1.8"/>
      <path d="M 240 96 L 240 236" fill="none" stroke="${PAPER_OUT_DARK}" stroke-opacity="0.45" stroke-width="1.8"/>
      <path d="M 252 96 Q 268 162 276 226" fill="none" stroke="${PAPER_OUT_DARK}" stroke-opacity="0.55" stroke-width="1.8"/>
      <path d="M 134 218 Q 160 128 206 96" fill="none" stroke="${ACCENT}" stroke-width="3.2" marker-end="url(#arr)"/>
      <path d="M 346 218 Q 320 128 274 96" fill="none" stroke="${ACCENT}" stroke-width="3.2" marker-end="url(#arr)"/>
      <text x="240" y="314" text-anchor="middle" font-size="12.5" font-weight="600" fill="#68594e">Lift the other two corners &amp; smooth pleats around the sides</text>
    `,
    'sphere-gather': `
      <!-- Pinched neck silhouette -->
      <path d="M 196 74 L 284 74 L 262 148 A 68 68 0 1 1 218 148 Z" fill="${PAPER_OUT}" stroke="${PAPER_OUT_DARK}" stroke-width="3" stroke-linejoin="round"/>
      <!-- Pleat folds converging into the pinched neck -->
      <path d="M 218 78 L 230 148 Q 214 198 206 238" fill="none" stroke="${PAPER_OUT_DARK}" stroke-opacity="0.55" stroke-width="1.7"/>
      <path d="M 240 78 L 240 242" fill="none" stroke="${PAPER_OUT_DARK}" stroke-opacity="0.45" stroke-width="1.7"/>
      <path d="M 262 78 L 250 148 Q 266 198 274 238" fill="none" stroke="${PAPER_OUT_DARK}" stroke-opacity="0.55" stroke-width="1.7"/>
      <!-- Pinch arrows -->
      <path d="M 148 146 L 204 146" fill="none" stroke="${ACCENT}" stroke-width="3.2" marker-end="url(#arr)"/>
      <path d="M 332 146 L 276 146" fill="none" stroke="${ACCENT}" stroke-width="3.2" marker-end="url(#arr)"/>
      <!-- 1 long wrap-around tape band -->
      ${tapeRect(212, 138, 56, 16)}
      <text x="240" y="314" text-anchor="middle" font-size="12.5" font-weight="600" fill="#68594e">Pinch tight &amp; wrap the long tape strip fully around the neck</text>
    `,
    'sphere-fluff': `
      <path d="M 218 152 A 66 66 0 1 0 262 152 Z" fill="${PAPER_OUT}" stroke="${PAPER_OUT_DARK}" stroke-width="3"/>
      <polygon points="218,154 262,154 316,66 266,86 240,54 214,86 164,66" fill="#dfb98c" stroke="${PAPER_OUT_DARK}" stroke-width="2.6" stroke-linejoin="round"/>
      ${tapeRect(214, 146, 52, 14)}
      <!-- Outward fluffing arrows -->
      <path d="M 196 106 Q 168 92 148 84" fill="none" stroke="${ACCENT}" stroke-width="3" marker-end="url(#arr)"/>
      <path d="M 284 106 Q 312 92 332 84" fill="none" stroke="${ACCENT}" stroke-width="3" marker-end="url(#arr)"/>
      <text x="240" y="314" text-anchor="middle" font-size="12.5" font-weight="600" fill="#68594e">Fan out the ruffled paper petals like a bouquet!</text>
    `,

    // ========================================================================
    // 5. SOFT / ODD — DIY GUSSETED GIFT BAG (6 Crisp Steps)
    // ========================================================================
    'bag-tube': `
      <rect x="128" y="48" width="224" height="240" rx="8" fill="${PAPER_OUT}" stroke="${PAPER_OUT_DARK}" stroke-width="3"/>
      <!-- Center overlap with dashed under-edge -->
      <line x1="246" y1="48" x2="246" y2="288" stroke="${PAPER_OUT_DARK}" stroke-width="2.5"/>
      <line x1="234" y1="48" x2="234" y2="288" stroke="${PAPER_IN}" stroke-width="1.5" stroke-dasharray="4 4"/>
      <path d="M 72 168 L 178 168" fill="none" stroke="${ACCENT}" stroke-width="3.2" marker-end="url(#arr)"/>
      <path d="M 408 168 L 302 168" fill="none" stroke="${ACCENT}" stroke-width="3.2" marker-end="url(#arr)"/>
      ${tapeRect(222, 108, 48, 17)}
      ${tapeRect(222, 208, 48, 17)}
      <text x="240" y="320" text-anchor="middle" font-size="12.5" font-weight="600" fill="#68594e">Fold left &amp; right edges inward to overlap and tape</text>
    `,
    'bag-base-open': `
      <!-- Flat bag tube with center seam -->
      <rect x="136" y="44" width="208" height="196" rx="6" fill="${PAPER_OUT}" stroke="${PAPER_OUT_DARK}" stroke-width="2.8"/>
      <line x1="244" y1="44" x2="244" y2="196" stroke="${PAPER_OUT_DARK}" stroke-opacity="0.45" stroke-width="1.8"/>
      <!-- True wide flattened hexagon (flat horizontal top & bottom, pointed sides) -->
      <polygon points="154,196 326,196 376,240 326,284 154,284 104,240" fill="${PAPER_IN}" stroke="${PAPER_OUT_DARK}" stroke-width="2.8" stroke-linejoin="round"/>
      <!-- Inner diamond crease lines -->
      <line x1="154" y1="196" x2="154" y2="284" stroke="${PAPER_OUT_DARK}" stroke-opacity="0.4" stroke-width="1.5" stroke-dasharray="4 4"/>
      <line x1="326" y1="196" x2="326" y2="284" stroke="${PAPER_OUT_DARK}" stroke-opacity="0.4" stroke-width="1.5" stroke-dasharray="4 4"/>
      <!-- Outward pull arrows to flatten corners -->
      <path d="M 192 240 L 122 240" fill="none" stroke="${ACCENT}" stroke-width="3" marker-end="url(#arr)"/>
      <path d="M 288 240 L 358 240" fill="none" stroke="${ACCENT}" stroke-width="3" marker-end="url(#arr)"/>
      <text x="240" y="318" text-anchor="middle" font-size="12.5" font-weight="600" fill="#68594e">Fold bottom up, open pocket &amp; press flat into a hexagon</text>
    `,
    'bag-base-tape': `
      <rect x="136" y="44" width="208" height="196" rx="6" fill="${PAPER_OUT}" stroke="${PAPER_OUT_DARK}" stroke-width="2.8"/>
      <line x1="244" y1="44" x2="244" y2="196" stroke="${PAPER_OUT_DARK}" stroke-opacity="0.45" stroke-width="1.8"/>
      <!-- Hexagon base with top & bottom trapezoid flaps folded inward to overlap -->
      <polygon points="154,196 326,196 376,240 326,284 154,284 104,240" fill="${PAPER_OUT_MID}" stroke="${PAPER_OUT_DARK}" stroke-width="2.6"/>
      <polygon points="154,196 326,196 352,244 128,244" fill="${PAPER_OUT}" stroke="${PAPER_OUT_DARK}" stroke-width="2.2"/>
      <polygon points="154,284 326,284 352,236 128,236" fill="#dfb98c" stroke="${PAPER_OUT_DARK}" stroke-width="2.4"/>
      <!-- Arrows folding top & bottom flaps inward -->
      <path d="M 240 172 L 240 218" fill="none" stroke="${ACCENT}" stroke-width="3" marker-end="url(#arr)"/>
      <path d="M 240 302 L 240 256" fill="none" stroke="${ACCENT}" stroke-width="3" marker-end="url(#arr)"/>
      <!-- Exact 2 tape strips sealing the base -->
      ${tapeRect(174, 231, 44, 16)}
      ${tapeRect(262, 231, 44, 16)}
      <text x="240" y="324" text-anchor="middle" font-size="12.5" font-weight="600" fill="#68594e">Fold top &amp; bottom flaps inward to overlap and tape</text>
    `,
    'bag-gussets': `
      <!-- Flat bag with side gusset crease lines aligned to base corners -->
      <rect x="136" y="48" width="208" height="232" rx="6" fill="${PAPER_OUT}" stroke="${PAPER_OUT_DARK}" stroke-width="3"/>
      <!-- Gusset fold panels left & right -->
      <rect x="136" y="48" width="38" height="232" fill="#dfb98c" stroke="${PAPER_OUT_DARK}" stroke-width="2" stroke-dasharray="6 4"/>
      <rect x="306" y="48" width="38" height="232" fill="#dfb98c" stroke="${PAPER_OUT_DARK}" stroke-width="2" stroke-dasharray="6 4"/>
      <line x1="244" y1="48" x2="244" y2="280" stroke="${PAPER_OUT_DARK}" stroke-opacity="0.38" stroke-width="1.6"/>
      <!-- Inward crease arrows -->
      <path d="M 88 164 L 160 164" fill="none" stroke="${ACCENT}" stroke-width="3.2" marker-end="url(#arr)"/>
      <path d="M 392 164 L 320 164" fill="none" stroke="${ACCENT}" stroke-width="3.2" marker-end="url(#arr)"/>
      <text x="240" y="316" text-anchor="middle" font-size="12.5" font-weight="600" fill="#68594e">Fold both outer edges inward, crease sharply, then unfold</text>
    `,
    'bag-open': `
      <!-- Rectangular gusseted bag back rim -->
      <polygon points="154,132 326,132 308,154 172,154" fill="${PAPER_IN}" stroke="${PAPER_OUT_DARK}" stroke-width="2.4"/>
      <!-- Cute teddy bear tucked cleanly BEHIND the front lip! -->
      ${teddySvg(240, 178, 0.72)}
      <!-- Bag front wall & angled side gusset (layered in front of bear's feet!) -->
      <polygon points="154,154 308,154 308,288 154,288" fill="${PAPER_OUT}" stroke="${PAPER_OUT_DARK}" stroke-width="3"/>
      <polygon points="308,154 336,132 336,266 308,288" fill="${PAPER_OUT_MID}" stroke="${PAPER_OUT_DARK}" stroke-width="2.6"/>
      <line x1="322" y1="143" x2="322" y2="277" stroke="${PAPER_OUT_DARK}" stroke-width="1.6" stroke-dasharray="4 3"/>
      <path d="M 366 64 L 366 126" fill="none" stroke="${ACCENT}" stroke-width="3.2" marker-end="url(#arr)"/>
      <text x="240" y="320" text-anchor="middle" font-size="12.5" font-weight="600" fill="#68594e">Pop your creased bag open and drop your gift inside!</text>
    `,
    'bag-seal': `
      <!-- Standing gusseted gift bag with folded cuff & tape -->
      <polygon points="154,104 308,104 308,286 154,286" fill="${PAPER_OUT}" stroke="${PAPER_OUT_DARK}" stroke-width="3"/>
      <polygon points="308,104 334,118 334,270 308,286" fill="${PAPER_OUT_MID}" stroke="${PAPER_OUT_DARK}" stroke-width="2.6"/>
      <rect x="154" y="104" width="154" height="40" rx="4" fill="#dfb98c" stroke="${PAPER_OUT_DARK}" stroke-width="2.6"/>
      <path d="M 231 58 L 231 96" fill="none" stroke="${ACCENT}" stroke-width="3" marker-end="url(#arr)"/>
      ${tapeRect(207, 136, 48, 17)}
      <text x="240" y="320" text-anchor="middle" font-size="12.5" font-weight="600" fill="#68594e">Fold the top cuff down toward the back &amp; seal with tape</text>
    `,

    // ========================================================================
    // 6. JAPANESE DIAGONAL WRAP (Naname-Tsutsumi — 5 Crisp Steps)
    // ========================================================================
    'diag-place': `
      <!-- Square sheet rotated 45° like a diamond (pattern down) -->
      <polygon points="240,36 372,168 240,300 108,168" fill="${PAPER_IN}" stroke="${PAPER_OUT}" stroke-width="4" stroke-linejoin="round"/>
      <!-- Subtle pattern-down corner turn cue -->
      <polygon points="354,150 372,168 354,186" fill="${PAPER_OUT}"/>
      <!-- Gift centered straight horizontally inside the diamond -->
      <rect x="174" y="126" width="132" height="84" rx="6" fill="${GIFT_FILL}" stroke="${GIFT_STROKE}" stroke-width="2.6"/>
      <text x="240" y="165" text-anchor="middle" font-size="13" font-weight="700" fill="${INK}">Gift face-down</text>
      <text x="240" y="183" text-anchor="middle" font-size="11" fill="#68594e">Centered at 45°</text>
      <!-- Corner dots to highlight the 4 folding points -->
      <circle cx="240" cy="48" r="4.5" fill="${ACCENT}" opacity="0.72"/>
      <circle cx="240" cy="288" r="4.5" fill="${ACCENT}" opacity="0.72"/>
      <circle cx="120" cy="168" r="4.5" fill="${ACCENT}" opacity="0.72"/>
      <circle cx="360" cy="168" r="4.5" fill="${ACCENT}" opacity="0.72"/>
      <text x="240" y="324" text-anchor="middle" font-size="12.5" font-weight="600" fill="#68594e">Diamond orientation (45°) · Pattern facing the table</text>
    `,
    'diag-bottom': `
      <!-- Unfolded top, left & right diamond wings -->
      <polygon points="240,36 372,168 320,220 160,220 108,168" fill="${PAPER_IN}" stroke="${PAPER_OUT_DARK}" stroke-width="2.6" stroke-linejoin="round"/>
      <!-- Gift body -->
      <rect x="174" y="126" width="132" height="84" rx="5" fill="${GIFT_FILL}" stroke="${GIFT_STROKE}" stroke-width="2.4"/>
      <!-- Bottom corner folded cleanly up over the lower edge -->
      <polygon points="160,220 320,220 240,148" fill="${PAPER_OUT}" stroke="${PAPER_OUT_DARK}" stroke-width="2.8" stroke-linejoin="round"/>
      <line x1="174" y1="210" x2="306" y2="210" stroke="${PAPER_OUT_DARK}" stroke-opacity="0.45" stroke-width="1.6" stroke-dasharray="4 3"/>
      <!-- Upward fold arrow -->
      <path d="M 240 288 L 240 202" fill="none" stroke="${ACCENT}" stroke-width="3.4" marker-end="url(#arr)"/>
      ${tapeRect(216, 142, 48, 16)}
      <text x="240" y="324" text-anchor="middle" font-size="12.5" font-weight="600" fill="#68594e">Fold bottom corner snugly up &amp; tack with 1 strip of tape</text>
    `,
    'diag-left': `
      <!-- Remaining unfolded top & right diamond paper -->
      <polygon points="240,36 372,168 318,220 174,220 174,102" fill="${PAPER_IN}" stroke="${PAPER_OUT_DARK}" stroke-width="2.6" stroke-linejoin="round"/>
      <!-- Gift body with bottom flap already folded -->
      <rect x="174" y="126" width="132" height="84" rx="5" fill="${GIFT_FILL}" stroke="${GIFT_STROKE}" stroke-width="2.2"/>
      <polygon points="174,210 306,210 240,148" fill="${PAPER_OUT_MID}" stroke="${PAPER_OUT_DARK}" stroke-width="2.2"/>
      <!-- Left corner folded tightly inward with crisp diagonal crease -->
      <polygon points="174,126 266,168 214,210 174,210" fill="${PAPER_OUT}" stroke="${PAPER_OUT_DARK}" stroke-width="2.8" stroke-linejoin="round"/>
      <line x1="174" y1="210" x2="214" y2="210" stroke="${PAPER_OUT_DARK}" stroke-width="2.2"/>
      <!-- Inward fold arrow from left -->
      <path d="M 96 168 L 194 168" fill="none" stroke="${ACCENT}" stroke-width="3.4" marker-end="url(#arr)"/>
      <text x="240" y="324" text-anchor="middle" font-size="12.5" font-weight="600" fill="#68594e">Pull left corner tight &amp; crease a crisp diagonal fold</text>
    `,
    'diag-right': `
      <!-- Remaining unfolded top triangle -->
      <polygon points="174,126 240,42 306,126" fill="${PAPER_IN}" stroke="${PAPER_OUT_DARK}" stroke-width="2.6" stroke-linejoin="round"/>
      <!-- Gift body covered by bottom & left flaps -->
      <rect x="174" y="126" width="132" height="84" rx="5" fill="${PAPER_OUT_MID}" stroke="${PAPER_OUT_DARK}" stroke-width="2.4"/>
      <polygon points="174,126 266,168 214,210 174,210" fill="${PAPER_OUT_MID}" stroke="${PAPER_OUT_DARK}" stroke-width="2.2" stroke-linejoin="round"/>
      <!-- Right corner folded tightly inward over the left flap -->
      <polygon points="306,126 214,168 266,210 306,210" fill="${PAPER_OUT}" stroke="${PAPER_OUT_DARK}" stroke-width="2.8" stroke-linejoin="round"/>
      <!-- Inward fold arrow from right -->
      <path d="M 384 168 L 286 168" fill="none" stroke="${ACCENT}" stroke-width="3.4" marker-end="url(#arr)"/>
      <text x="240" y="324" text-anchor="middle" font-size="12.5" font-weight="600" fill="#68594e">Pull right corner across to overlap with a matching crease</text>
    `,
    'diag-top': `
      <!-- Wrapped box back view with crisp diagonal envelope seams -->
      <rect x="156" y="112" width="168" height="114" rx="7" fill="${PAPER_OUT_MID}" stroke="${PAPER_OUT_DARK}" stroke-width="3"/>
      <polygon points="156,112 240,170 156,226" fill="${PAPER_OUT}" stroke="${PAPER_OUT_DARK}" stroke-width="2.2" stroke-linejoin="round"/>
      <polygon points="324,112 240,170 324,226" fill="${PAPER_OUT}" stroke="${PAPER_OUT_DARK}" stroke-width="2.2" stroke-linejoin="round"/>
      <!-- Final top triangular flap folded smoothly down -->
      <polygon points="156,112 324,112 240,196" fill="#dfb98c" stroke="${PAPER_OUT_DARK}" stroke-width="2.8" stroke-linejoin="round"/>
      <!-- Downward fold arrow -->
      <path d="M 240 56 L 240 134" fill="none" stroke="${ACCENT}" stroke-width="3.4" marker-end="url(#arr)"/>
      ${tapeRect(216, 186, 48, 17)}
      <text x="240" y="324" text-anchor="middle" font-size="12.5" font-weight="600" fill="#68594e">Fold top corner down, seal with tape &amp; flip right-side up!</text>
    `
  };

  const inner = (diagrams[animId] || diagrams['box-place']).replaceAll('url(#arr)', 'url(#arr-step)');
  return `
    <svg viewBox="0 0 480 350" role="img" aria-label="2D wrapping step diagram">
      ${svgDefs('step')}
      <rect x="16" y="14" width="448" height="322" rx="20" fill="url(#mat-grid-step)" stroke="rgba(120,92,66,0.14)" stroke-width="1.2" />
      ${inner}
    </svg>
  `;
}

// ============================================================================
// Finished "All Wrapped!" Illustrations (Accurate & Ribbon-Free for All 5!)
// ============================================================================
function renderDone2D(shapeId, styleId = null) {
  let gift = '';
  if (styleId === 'diagonal') {
    // Sleek, seamless Japanese Diagonal finish (right-side up, all seams hidden underneath!)
    const isFlat = shapeId === 'flat';
    const y = isFlat ? 118 : 104;
    const h = isFlat ? 116 : 148;
    gift = `
      <rect x="122" y="${y}" width="236" height="${h}" rx="9" fill="${PAPER_OUT}" stroke="${PAPER_OUT_DARK}" stroke-width="3"/>
      <!-- Subtle crisp diagonal corner highlights -->
      <line x1="122" y1="${y + 22}" x2="144" y2="${y}" stroke="${PAPER_OUT_DARK}" stroke-opacity="0.38" stroke-width="2"/>
      <line x1="358" y1="${y + 22}" x2="336" y2="${y}" stroke="${PAPER_OUT_DARK}" stroke-opacity="0.38" stroke-width="2"/>
      <line x1="122" y1="${y + h - 22}" x2="144" y2="${y + h}" stroke="${PAPER_OUT_DARK}" stroke-opacity="0.38" stroke-width="2"/>
      <line x1="358" y1="${y + h - 22}" x2="336" y2="${y + h}" stroke="${PAPER_OUT_DARK}" stroke-opacity="0.38" stroke-width="2"/>
      <line x1="146" y1="${y + 18}" x2="334" y2="${y + 18}" stroke="rgba(255,255,255,0.4)" stroke-width="2" stroke-linecap="round"/>
    `;
  } else if (shapeId === 'sphere') {
    gift = `
      <path d="M 218 156 A 64 64 0 1 0 262 156 Z" fill="${PAPER_OUT}" stroke="${PAPER_OUT_DARK}" stroke-width="3"/>
      <polygon points="218,156 262,156 310,72 264,90 240,60 216,90 170,72" fill="#dfb98c" stroke="${PAPER_OUT_DARK}" stroke-width="2.6" stroke-linejoin="round"/>
      ${tapeRect(214, 148, 52, 14)}
    `;
  } else if (shapeId === 'soft') {
    // Clean front-facing standing gusseted kraft gift bag (seam & tape hidden on back!)
    gift = `
      <polygon points="154,104 306,104 306,282 154,282" fill="${PAPER_OUT}" stroke="${PAPER_OUT_DARK}" stroke-width="3"/>
      <polygon points="306,104 334,118 334,266 306,282" fill="${PAPER_OUT_MID}" stroke="${PAPER_OUT_DARK}" stroke-width="2.6"/>
      <line x1="320" y1="111" x2="320" y2="274" stroke="${PAPER_OUT_DARK}" stroke-width="1.5" stroke-dasharray="4 3"/>
      <line x1="154" y1="138" x2="306" y2="138" stroke="${PAPER_OUT_DARK}" stroke-opacity="0.35" stroke-width="2"/>
    `;
  } else if (shapeId === 'cylinder') {
    // Proper curved cylinder upright with neat pinwheel pleats on top
    gift = `
      <path d="M 172 106 L 172 254 A 68 18 0 0 0 308 254 L 308 106 Z" fill="${PAPER_OUT}" stroke="${PAPER_OUT_DARK}" stroke-width="3"/>
      <ellipse cx="240" cy="106" rx="68" ry="18" fill="#dfb98c" stroke="${PAPER_OUT_DARK}" stroke-width="2.8"/>
      <g stroke="${PAPER_OUT_DARK}" stroke-width="1.4">
        <line x1="240" y1="106" x2="174" y2="106"/>
        <line x1="240" y1="106" x2="306" y2="106"/>
        <line x1="240" y1="106" x2="204" y2="90"/>
        <line x1="240" y1="106" x2="276" y2="90"/>
        <line x1="240" y1="106" x2="204" y2="122"/>
        <line x1="240" y1="106" x2="276" y2="122"/>
      </g>
    `;
  } else if (shapeId === 'flat') {
    // Dedicated sleek vertical envelope pocket!
    gift = `
      <rect x="148" y="96" width="184" height="176" rx="8" fill="${PAPER_OUT}" stroke="${PAPER_OUT_DARK}" stroke-width="3"/>
      <polygon points="148,96 332,96 240,174" fill="#dfb98c" stroke="${PAPER_OUT_DARK}" stroke-width="2.8"/>
      ${tapeRect(218, 165, 44, 16)}
    `;
  } else {
    // Clean, crisp, ribbon-free kraft wrapped box (seam hidden underneath!)
    gift = `
      <rect x="122" y="104" width="236" height="148" rx="9" fill="${PAPER_OUT}" stroke="${PAPER_OUT_DARK}" stroke-width="3"/>
      <polygon points="122,104 156,178 122,252" fill="${PAPER_OUT_MID}" stroke="${PAPER_OUT_DARK}" stroke-width="2.2"/>
      <polygon points="358,104 324,178 358,252" fill="${PAPER_OUT_MID}" stroke="${PAPER_OUT_DARK}" stroke-width="2.2"/>
      <line x1="142" y1="120" x2="338" y2="120" stroke="rgba(255,255,255,0.35)" stroke-width="2" stroke-linecap="round"/>
    `;
  }

  return `
    <svg viewBox="0 0 480 350" role="img" aria-label="All wrapped!">
      ${svgDefs('done')}
      <rect x="16" y="14" width="448" height="322" rx="20" fill="url(#mat-grid-done)" stroke="rgba(120,92,66,0.14)" stroke-width="1.2" />
      <g fill="${ACCENT}" opacity="0.72">
        <circle cx="96" cy="88" r="6"/>
        <circle cx="388" cy="96" r="7"/>
        <circle cx="114" cy="242" r="5"/>
        <circle cx="372" cy="236" r="5"/>
      </g>
      <g fill="#d9a441" opacity="0.82">
        <rect x="128" y="64" width="10" height="10" rx="2" transform="rotate(25 133 69)"/>
        <rect x="348" y="68" width="10" height="10" rx="2" transform="rotate(-20 353 73)"/>
      </g>
      ${gift}
      <text x="240" y="314" text-anchor="middle" font-size="14" font-weight="700" fill="${INK}">All wrapped and ready to give!</text>
    </svg>
  `;
}
