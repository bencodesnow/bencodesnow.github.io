// ============================================================================
// Wraply — Simple 2D Application Controller
// ============================================================================
import {
  PAPER_PATTERNS,
  SHAPES,
  SHAPE_DIM_FIELDS,
  clampCustomDims,
  getStylesForShape,
  getDefaultStyleId,
  buildWrapPlan,
  fmtLen,
  fmtSheet
} from './data.js';
import {
  isStepAnimated,
  getStepDurationMs,
  renderWrap25D,
  renderWrap25DDone
} from './vis25d/index.js';

const KRAFT_PAPER = PAPER_PATTERNS[0];
const CM_PER_IN = 2.54;
let wrapAnimRafId = null;

function prefersReducedMotion() {
  return Boolean(
    typeof window !== 'undefined' &&
    window.matchMedia &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );
}

function loadSavedUnit() {
  try {
    return localStorage.getItem('wraply-unit') === 'in' ? 'in' : 'cm';
  } catch {
    return 'cm';
  }
}

function saveUnit(unit) {
  try {
    localStorage.setItem('wraply-unit', unit);
  } catch {
    // Ignore storage errors in restricted browser contexts
  }
}

const state = {
  stage: 'setup',
  unit: loadSavedUnit(),
  shapeId: 'box',
  styleId: getDefaultStyleId('box'),
  styleByShape: {},
  sizeScale: 50,
  sizeMode: 'slider',
  customDimsByShape: {},
  stepIndex: 0,
  animT: 1,
  celebrating: false,
  plan: null
};

const els = {
  brandHome: document.getElementById('brand-home'),
  unitButtons: document.querySelectorAll('[data-unit]'),
  stageTabs: document.querySelectorAll('.stage-tab'),
  stagePanels: {
    setup: document.getElementById('stage-setup'),
    prep: document.getElementById('stage-prep'),
    wrap: document.getElementById('stage-wrap')
  },
  shapeList: document.getElementById('shape-list'),
  stylePickerBlock: document.getElementById('style-picker-block'),
  styleList: document.getElementById('style-list'),
  sizeModeToggle: document.getElementById('size-mode-toggle'),
  sizeModeBtns: document.querySelectorAll('.size-mode-btn'),
  sliderSizePanel: document.getElementById('slider-size-panel'),
  customSizePanel: document.getElementById('custom-size-panel'),
  sizeSlider: document.getElementById('size-slider'),
  sizeReadout: document.getElementById('size-readout'),
  scaleLabelBtns: document.querySelectorAll('.scale-label-btn'),
  previewCanvas: document.getElementById('preview-wrapped-canvas'),
  summaryShapeName: document.getElementById('summary-shape-name'),
  summaryStylePill: document.getElementById('summary-style-pill'),
  btnToPrep: document.getElementById('btn-to-prep'),
  btnPrepBack: document.getElementById('btn-prep-back'),
  btnStartWrapping: document.getElementById('btn-start-wrapping'),
  prepPaperTitle: document.getElementById('prep-paper-title'),
  prepPaperNote: document.getElementById('prep-paper-note'),
  paperBlueprint: document.getElementById('paper-blueprint'),
  prepTapeTitle: document.getElementById('prep-tape-title'),
  tapeStationList: document.getElementById('tape-station-list'),
  wrapOrigamiCanvas: document.getElementById('wrap-origami-canvas'),
  btnReplayStep: document.getElementById('btn-replay-step'),
  foldScrubberBar: document.getElementById('fold-scrubber-bar'),
  foldScrubber: document.getElementById('fold-scrubber'),
  foldScrubberPct: document.getElementById('fold-scrubber-pct'),
  stepCounterPill: document.getElementById('step-counter-pill'),
  instructionBody: document.getElementById('instruction-body'),
  wrapStepTitle: document.getElementById('wrap-step-title'),
  wrapStepDesc: document.getElementById('wrap-step-desc'),
  stepTapeCallout: document.getElementById('step-tape-callout'),
  stepTapeText: document.getElementById('step-tape-text'),
  celebrationBody: document.getElementById('celebration-body'),
  celebrationActions: document.getElementById('celebration-actions'),
  btnWrapAnother: document.getElementById('btn-wrap-another'),
  btnReviewSteps: document.getElementById('btn-review-steps'),
  wrapNavButtons: document.getElementById('wrap-nav-buttons'),
  btnPrevStep: document.getElementById('btn-prev-step'),
  btnNextStep: document.getElementById('btn-next-step')
};

function getSizeWord(scale) {
  if (scale < 30) return 'Small';
  if (scale > 70) return 'Large';
  return 'Medium';
}

function getSliderDims(shapeId = state.shapeId) {
  const presets = SHAPES[shapeId].sizePresets;
  const s = state.sizeScale / 100;
  const out = {};
  for (const key of Object.keys(presets.M)) {
    const val = s <= 0.5
      ? presets.S[key] + (presets.M[key] - presets.S[key]) * (s * 2)
      : presets.M[key] + (presets.L[key] - presets.M[key]) * ((s - 0.5) * 2);
    out[key] = Math.round(val * 2) / 2;
  }
  return out;
}

function ensureCustomDims(shapeId = state.shapeId) {
  if (!state.customDimsByShape[shapeId]) {
    state.customDimsByShape[shapeId] = clampCustomDims(shapeId, getSliderDims(shapeId));
  }
  return state.customDimsByShape[shapeId];
}

function getCurrentDims() {
  if (state.sizeMode === 'custom') {
    return clampCustomDims(state.shapeId, ensureCustomDims(state.shapeId));
  }
  return getSliderDims(state.shapeId);
}

function cmToDisplayValue(cm, unit) {
  if (unit === 'in') {
    return (Math.round((cm / CM_PER_IN) * 10) / 10).toFixed(1);
  }
  const rounded = Math.round(cm * 10) / 10;
  return Number.isInteger(rounded) ? String(rounded) : rounded.toFixed(1);
}

function displayBoundsForField(field, unit) {
  if (unit === 'in') {
    return {
      min: (Math.round((field.minCm / CM_PER_IN) * 10) / 10).toFixed(1),
      max: (Math.round((field.maxCm / CM_PER_IN) * 10) / 10).toFixed(1),
      step: '0.1'
    };
  }
  return {
    min: String(field.minCm),
    max: String(field.maxCm),
    step: '0.5'
  };
}

function formatDimNumber(cm, unit) {
  const val = unit === 'in' ? cm / CM_PER_IN : cm;
  const rounded = Math.round(val * 10) / 10;
  return Number.isInteger(rounded) ? String(rounded) : rounded.toFixed(1);
}

function formatDimsSummary(dims) {
  const unit = state.unit;
  if (state.shapeId === 'sphere') {
    return `Ø ${formatDimNumber(dims.d, unit)} ${unit}`;
  }
  if (state.shapeId === 'cylinder') {
    return `Ø ${formatDimNumber(dims.d, unit)} × ${formatDimNumber(dims.h, unit)} ${unit}`;
  }
  if (state.shapeId === 'envelope') {
    return `${formatDimNumber(dims.w, unit)} × ${formatDimNumber(dims.h, unit)} ${unit}`;
  }
  return `${formatDimNumber(dims.l, unit)} × ${formatDimNumber(dims.w, unit)} × ${formatDimNumber(dims.h, unit)} ${unit}`;
}

function recomputePlan() {
  state.plan = buildWrapPlan(state.shapeId, getCurrentDims(), state.unit, state.styleId);
}

function cancelWrapAnim() {
  if (wrapAnimRafId !== null) {
    cancelAnimationFrame(wrapAnimRafId);
    wrapAnimRafId = null;
  }
}

function updateScrubberUI(t) {
  const pct = Math.round(Math.max(0, Math.min(1, t)) * 100);
  els.foldScrubber.value = String(pct);
  els.foldScrubberPct.textContent = `${pct}%`;
}

function renderCurrentWrapFrame(t) {
  const clamped = Math.max(0, Math.min(1, t));
  state.animT = clamped;
  updateScrubberUI(clamped);
  renderWrap25D(els.wrapOrigamiCanvas, {
    shapeId: state.shapeId,
    styleId: state.styleId,
    dims: getCurrentDims(),
    stepIdx: state.stepIndex,
    animT: clamped,
    unit: state.unit
  });
}

function playWrapStepAnim(stepIdx) {
  cancelWrapAnim();
  const dims = getCurrentDims();
  const unit = state.unit;
  const shapeId = state.shapeId;
  const styleId = state.styleId;
  const durationMs = getStepDurationMs(styleId, stepIdx);
  let startTime = null;

  state.animT = 0;
  updateScrubberUI(0);
  renderWrap25D(els.wrapOrigamiCanvas, { shapeId, styleId, dims, stepIdx, animT: 0, unit });

  const tick = (now) => {
    if (startTime === null) startTime = now;
    const t = Math.min(1, (now - startTime) / durationMs);
    state.animT = t;
    updateScrubberUI(t);
    renderWrap25D(els.wrapOrigamiCanvas, { shapeId, styleId, dims, stepIdx, animT: t, unit });
    if (t < 1) {
      wrapAnimRafId = requestAnimationFrame(tick);
    } else {
      wrapAnimRafId = null;
    }
  };

  wrapAnimRafId = requestAnimationFrame(tick);
}

function applyUnit(unit) {
  cancelWrapAnim();
  const safeUnit = unit === 'in' ? 'in' : 'cm';
  state.unit = safeUnit;
  saveUnit(safeUnit);
  els.unitButtons.forEach((b) => b.classList.toggle('active', b.dataset.unit === safeUnit));
  recomputePlan();
  renderSetupUI();
  if (state.stage === 'prep') renderPrepUI();
  if (state.stage === 'wrap') renderWrapStep({ preserveAnimT: true });
}

function setStage(stage) {
  cancelWrapAnim();
  state.stage = stage;
  Object.entries(els.stagePanels).forEach(([k, p]) => p.classList.toggle('active', k === stage));
  const order = ['setup', 'prep', 'wrap'];
  const curIdx = order.indexOf(stage);
  els.stageTabs.forEach((tab) => {
    const idx = order.indexOf(tab.dataset.stage);
    const isActive = idx === curIdx;
    tab.classList.toggle('active', isActive);
    tab.classList.toggle('completed', idx < curIdx);
    if (isActive) {
      tab.setAttribute('aria-current', 'step');
    } else {
      tab.removeAttribute('aria-current');
    }
  });
  if (stage === 'prep') renderPrepUI();
  if (stage === 'wrap') {
    state.celebrating = false;
    state.stepIndex = Math.min(state.stepIndex, state.plan.steps.length - 1);
    renderWrapStep();
  }
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function renderShapeCards() {
  els.shapeList.innerHTML = Object.values(SHAPES)
    .map(
      (s) => `
      <button type="button" class="shape-card" data-shape="${s.id}">
        <span class="shape-icon" aria-hidden="true">${s.iconSvg}</span>
        <span class="shape-card-name">${s.name}</span>
        <span class="shape-card-sub">${s.subtitle}</span>
      </button>`
    )
    .join('');
}

function renderStyleCards() {
  const styles = getStylesForShape(state.shapeId);
  if (styles.length <= 1) {
    els.stylePickerBlock.classList.add('hidden');
    return;
  }
  els.stylePickerBlock.classList.remove('hidden');
  els.styleList.innerHTML = styles
    .map(
      (st) => `
      <button type="button" class="style-card ${st.id === state.styleId ? 'active' : ''}" data-style="${st.id}" role="radio" aria-checked="${st.id === state.styleId}">
        <div class="style-card-top">
          <span class="style-card-name">${st.name}</span>
          <span class="style-card-badge">${st.badge}</span>
        </div>
        <span class="style-card-desc">${st.desc}</span>
      </button>`
    )
    .join('');
}

function renderCustomSizeInputs() {
  const fields = SHAPE_DIM_FIELDS[state.shapeId] || SHAPE_DIM_FIELDS.box;
  const dims = ensureCustomDims(state.shapeId);
  els.customSizePanel.dataset.cols = String(fields.length);
  els.customSizePanel.innerHTML = fields
    .map((field) => {
      const bounds = displayBoundsForField(field, state.unit);
      const val = cmToDisplayValue(dims[field.key], state.unit);
      const inputId = `custom-dim-${field.key}`;
      const unitId = `custom-dim-unit-${field.key}`;
      return `
        <div class="custom-dim-field">
          <label class="custom-dim-label" for="${inputId}">${field.label}</label>
          <div class="custom-dim-input-wrap">
            <input
              type="number"
              id="${inputId}"
              class="custom-dim-input"
              data-dim-key="${field.key}"
              inputmode="decimal"
              min="${bounds.min}"
              max="${bounds.max}"
              step="${bounds.step}"
              value="${val}"
              aria-describedby="${unitId}"
            />
            <span class="custom-dim-unit" id="${unitId}">${state.unit}</span>
          </div>
        </div>`;
    })
    .join('');
}

function updateSetupOutputs() {
  const shape = SHAPES[state.shapeId];
  const dims = getCurrentDims();
  const isCustom = state.sizeMode === 'custom';
  const sizeLabel = isCustom ? 'Custom' : getSizeWord(state.sizeScale);
  const styles = getStylesForShape(state.shapeId);
  const activeStyle = styles.find((s) => s.id === state.styleId) || styles[0];

  els.sizeReadout.textContent = `${sizeLabel} · ${formatDimsSummary(dims)}`;
  els.summaryShapeName.textContent =
    isCustom && shape.fullName.startsWith('Custom ')
      ? shape.fullName
      : `${sizeLabel} ${shape.fullName}`;
  els.summaryStylePill.textContent = activeStyle.name;
  renderWrap25DDone(els.previewCanvas, {
    shapeId: state.shapeId,
    styleId: state.styleId,
    dims,
    unit: state.unit,
    showConfetti: false
  });
}

function renderSetupUI() {
  const isCustom = state.sizeMode === 'custom';

  els.shapeList.querySelectorAll('.shape-card').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.shape === state.shapeId);
  });
  renderStyleCards();
  els.sizeModeBtns.forEach((btn) => {
    const active = btn.dataset.sizeMode === state.sizeMode;
    btn.classList.toggle('active', active);
    btn.setAttribute('aria-pressed', String(active));
  });
  els.sliderSizePanel.classList.toggle('hidden', isCustom);
  els.customSizePanel.classList.toggle('hidden', !isCustom);
  els.sizeSlider.value = String(state.sizeScale);
  if (isCustom) {
    renderCustomSizeInputs();
  }
  updateSetupOutputs();
}

export function groupTapeStrips(tapeStrips) {
  if (!Array.isArray(tapeStrips) || tapeStrips.length === 0) return [];
  const countsByLen = new Map();
  for (const strip of tapeStrips) {
    const len = Number(strip?.lengthCm);
    if (!Number.isFinite(len) || len <= 0) continue;
    countsByLen.set(len, (countsByLen.get(len) || 0) + 1);
  }
  return Array.from(countsByLen.entries())
    .sort(([a], [b]) => a - b)
    .map(([lengthCm, count]) => ({ lengthCm, count }));
}

export function getTapeStripWidthPx(lengthCm) {
  return Math.min(176, Math.max(56, Math.round(lengthCm * 14)));
}

export function formatStepTapeText(tapeNeeded) {
  if (!tapeNeeded) return '';
  const concise = String(tapeNeeded)
    .replace(/\s+strips?\b/i, '')
    .trim();
  return `Tape: ${concise}`;
}

function renderPrepUI() {
  const { paper, tapeStrips } = state.plan;
  els.prepPaperTitle.textContent = `Cut one sheet: ${fmtSheet(paper.horizCm, paper.vertCm, state.unit)}`;
  els.prepPaperNote.textContent = paper.note;
  els.paperBlueprint.innerHTML = buildBlueprintSvg(paper);

  const tapeGroups = groupTapeStrips(tapeStrips);
  const totalStrips = tapeGroups.reduce((sum, group) => sum + group.count, 0);
  els.prepTapeTitle.textContent = `Pre-cut ${totalStrips} ${totalStrips === 1 ? 'strip' : 'strips'} of tape`;
  els.tapeStationList.innerHTML = tapeGroups
    .map((group) => {
      const widthPx = getTapeStripWidthPx(group.lengthCm);
      const stackedClass = group.count > 1 ? ' is-stacked' : '';
      const countLabel = `${group.count} ${group.count === 1 ? 'strip' : 'strips'}`;
      return `
        <div class="tape-group-row">
          <span class="tape-count-badge" aria-label="${countLabel}">${group.count}×</span>
          <div class="tape-strip-wrap" aria-hidden="true">
            <div class="tape-strip-graphic${stackedClass}" style="--strip-w: ${widthPx}px;"></div>
          </div>
          <span class="tape-size-label">${fmtLen(group.lengthCm, state.unit)}</span>
        </div>`;
    })
    .join('');
}

// Blueprint strictly matches Stage 3 Step 1 orientation (horizCm across top, vertCm down left)
function buildBlueprintSvg(paper) {
  const hLabel = fmtLen(paper.horizCm, state.unit);
  const vLabel = fmtLen(paper.vertCm, state.unit);

  if (paper.placement === 'envelope-diamond') {
    const cx = 210;
    const cy = 118;
    const sidePx = 128;
    const half = sidePx / 2;
    const cardW = 76;
    const cardH = 54;
    return `
      <svg viewBox="0 0 420 250" role="img" aria-label="Square sheet ${hLabel} by ${vLabel} rotated 45 degrees">
        <g transform="rotate(45 ${cx} ${cy})">
          <rect x="${cx - half}" y="${cy - half}" width="${sidePx}" height="${sidePx}" rx="6" fill="#fbf6ec" stroke="${KRAFT_PAPER.base}" stroke-width="3.5" />
          <path d="M${cx + half - 16} ${cy + half} L${cx + half} ${cy + half - 16} L${cx + half} ${cy + half} Z" fill="${KRAFT_PAPER.base}" />
        </g>
        <rect x="${cx - cardW / 2}" y="${cy - cardH / 2}" width="${cardW}" height="${cardH}" rx="4" fill="#e4cbb0" stroke="#7d5c3b" stroke-width="2" stroke-dasharray="5 3"/>
        <text x="${cx}" y="${cy + 4}" text-anchor="middle" font-size="11" font-weight="700" fill="#5c4228">Card</text>
        <text x="${cx}" y="${cy + 46}" text-anchor="middle" font-size="10" font-weight="700" fill="#c8623e">45° angle</text>
        <!-- Upper-left 45-degree side dimension -->
        <line x1="109.5" y1="108" x2="200" y2="17.5" stroke="#68594e" stroke-width="1.5" />
        <line x1="106" y1="104.5" x2="113" y2="111.5" stroke="#68594e" stroke-width="1.5" />
        <line x1="196.5" y1="14" x2="203.5" y2="21" stroke="#68594e" stroke-width="1.5" />
        <text x="145" y="54" text-anchor="end" font-size="13" font-weight="700" fill="#2f2620">${hLabel}</text>
        <!-- Upper-right 45-degree side dimension -->
        <line x1="220" y1="17.5" x2="310.5" y2="108" stroke="#68594e" stroke-width="1.5" />
        <line x1="216.5" y1="21" x2="223.5" y2="14" stroke="#68594e" stroke-width="1.5" />
        <line x1="307" y1="111.5" x2="314" y2="104.5" stroke="#68594e" stroke-width="1.5" />
        <text x="275" y="54" text-anchor="start" font-size="13" font-weight="700" fill="#2f2620">${vLabel}</text>
        <text x="${cx}" y="234" text-anchor="middle" font-size="11.5" fill="#68594e">Pattern facing down</text>
      </svg>`;
  }

  const maxW = 240;
  const maxH = 148;
  const rawRatio = paper.horizCm / paper.vertCm;
  let rectW, rectH;
  if (rawRatio >= maxW / maxH) {
    rectW = maxW;
    rectH = Math.max(96, Math.round(maxW / rawRatio));
  } else {
    rectH = maxH;
    rectW = Math.max(110, Math.round(maxH * rawRatio));
  }
  const rx = Math.round((420 - rectW) / 2) + 18;
  const ry = Math.round((250 - rectH) / 2) + 4;
  const cx = rx + rectW / 2;
  const cy = ry + rectH / 2;

  let giftSvg = '';
  if (paper.placement === 'cylinder') {
    const gw = Math.round(rectW * 0.56);
    const gh = Math.round(rectH * 0.34);
    const gy = ry + 14;
    giftSvg = `
      <rect x="${cx - gw / 2}" y="${gy}" width="${gw}" height="${gh}" rx="10" fill="#e4cbb0" stroke="#7d5c3b" stroke-width="2" stroke-dasharray="5 3"/>
      <text x="${cx}" y="${gy + gh / 2 + 4}" text-anchor="middle" font-size="11" font-weight="700" fill="#5c4228">Cylinder</text>`;
  } else if (paper.placement === 'bag') {
    // Vertical dashed fold lines matching bag-tube (left & right fold inward)
    giftSvg = `
      <line x1="${rx + rectW * 0.25}" y1="${ry}" x2="${rx + rectW * 0.25}" y2="${ry + rectH}" stroke="#8c6f52" stroke-width="1.5" stroke-dasharray="6 4"/>
      <line x1="${rx + rectW * 0.75}" y1="${ry}" x2="${rx + rectW * 0.75}" y2="${ry + rectH}" stroke="#8c6f52" stroke-width="1.5" stroke-dasharray="6 4"/>
      <text x="${cx}" y="${cy + 4}" text-anchor="middle" font-size="11" font-weight="700" fill="#5c4228">Fold sides in</text>`;
  } else if (paper.placement === 'sphere') {
    const rad = Math.round(Math.min(rectW, rectH) * 0.18);
    giftSvg = `
      <circle cx="${cx}" cy="${cy}" r="${rad}" fill="#e4cbb0" stroke="#7d5c3b" stroke-width="2" stroke-dasharray="5 3"/>
      <text x="${cx}" y="${cy + 4}" text-anchor="middle" font-size="10.5" font-weight="700" fill="#5c4228">Gift</text>`;
  } else if (paper.placement === 'diagonal') {
    // Square sheet with box rotated 45° inside so cut dimensions & diagonal angle are crystal clear
    const gw = Math.round(rectW * 0.44);
    const gh = Math.round(rectH * 0.3);
    giftSvg = `
      <g transform="rotate(-45 ${cx} ${cy})">
        <rect x="${cx - gw / 2}" y="${cy - gh / 2}" width="${gw}" height="${gh}" rx="4" fill="#e4cbb0" stroke="#7d5c3b" stroke-width="2" stroke-dasharray="5 3"/>
        <text x="${cx}" y="${cy + 3.5}" text-anchor="middle" font-size="10" font-weight="700" fill="#5c4228">45° angle</text>
      </g>`;
  } else if (paper.placement === 'flat') {
    // Flat / Slim classic wrap: centered vertically matching box-place
    const gw = Math.round(rectW * 0.38);
    const gh = Math.round(rectH * 0.58);
    giftSvg = `
      <rect x="${cx - gw / 2}" y="${cy - gh / 2}" width="${gw}" height="${gh}" rx="5" fill="#e4cbb0" stroke="#7d5c3b" stroke-width="2" stroke-dasharray="5 3"/>
      <text x="${cx}" y="${cy + 4}" text-anchor="middle" font-size="10.5" font-weight="700" fill="#5c4228">Flat gift</text>`;
  } else {
    // Box: oriented vertically (longer sides top-to-bottom) matching box-place!
    const gw = Math.round(rectW * 0.36);
    const gh = Math.round(rectH * 0.58);
    giftSvg = `
      <rect x="${cx - gw / 2}" y="${cy - gh / 2}" width="${gw}" height="${gh}" rx="5" fill="#e4cbb0" stroke="#7d5c3b" stroke-width="2" stroke-dasharray="5 3"/>
      <text x="${cx}" y="${cy + 4}" text-anchor="middle" font-size="10.5" font-weight="700" fill="#5c4228">Box</text>`;
  }

  return `
    <svg viewBox="0 0 420 250" role="img" aria-label="Sheet size ${hLabel} by ${vLabel}">
      <rect x="${rx}" y="${ry}" width="${rectW}" height="${rectH}" rx="8" fill="#fbf6ec" stroke="${KRAFT_PAPER.base}" stroke-width="3.5" />
      <path d="M${rx + rectW - 18} ${ry + rectH} L${rx + rectW} ${ry + rectH - 18} L${rx + rectW} ${ry + rectH} Z" fill="${KRAFT_PAPER.base}" />
      ${giftSvg}
      <!-- Top Horizontal Dimension -->
      <line x1="${rx}" y1="${ry - 14}" x2="${rx + rectW}" y2="${ry - 14}" stroke="#68594e" stroke-width="1.5" />
      <line x1="${rx}" y1="${ry - 19}" x2="${rx}" y2="${ry - 9}" stroke="#68594e" stroke-width="1.5" />
      <line x1="${rx + rectW}" y1="${ry - 19}" x2="${rx + rectW}" y2="${ry - 9}" stroke="#68594e" stroke-width="1.5" />
      <text x="${cx}" y="${ry - 21}" text-anchor="middle" font-size="13" font-weight="700" fill="#2f2620">${hLabel}</text>
      <!-- Left Vertical Dimension -->
      <line x1="${rx - 14}" y1="${ry}" x2="${rx - 14}" y2="${ry + rectH}" stroke="#68594e" stroke-width="1.5" />
      <line x1="${rx - 19}" y1="${ry}" x2="${rx - 9}" y2="${ry}" stroke="#68594e" stroke-width="1.5" />
      <line x1="${rx - 19}" y1="${ry + rectH}" x2="${rx - 9}" y2="${ry + rectH}" stroke="#68594e" stroke-width="1.5" />
      <text x="${rx - 22}" y="${cy + 4}" text-anchor="end" font-size="13" font-weight="700" fill="#2f2620">${vLabel}</text>
      <text x="${cx}" y="${ry + rectH + 24}" text-anchor="middle" font-size="11.5" fill="#68594e">Pattern facing down</text>
    </svg>`;
}

function renderWrapStep(opts = {}) {
  cancelWrapAnim();
  const steps = state.plan.steps;
  const total = steps.length;

  if (state.celebrating) {
    els.stepCounterPill.textContent = 'Done';
    els.instructionBody.classList.add('hidden');
    els.wrapNavButtons.classList.add('hidden');
    els.celebrationBody.classList.remove('hidden');
    els.celebrationActions.classList.remove('hidden');
    els.btnReplayStep.classList.add('hidden');
    els.foldScrubberBar.classList.add('hidden');
    renderWrap25DDone(els.wrapOrigamiCanvas, {
      shapeId: state.shapeId,
      styleId: state.styleId,
      dims: getCurrentDims(),
      unit: state.unit
    });
    return;
  }

  els.instructionBody.classList.remove('hidden');
  els.wrapNavButtons.classList.remove('hidden');
  els.celebrationBody.classList.add('hidden');
  els.celebrationActions.classList.add('hidden');

  const step = steps[state.stepIndex];
  els.stepCounterPill.textContent = `Step ${state.stepIndex + 1} of ${total}`;
  els.wrapStepTitle.textContent = step.title;
  els.wrapStepDesc.textContent = step.desc;

  if (step.tapeNeeded) {
    els.stepTapeCallout.classList.remove('hidden');
    els.stepTapeText.textContent = formatStepTapeText(step.tapeNeeded);
  } else {
    els.stepTapeCallout.classList.add('hidden');
  }

  els.btnPrevStep.disabled = false;
  els.btnPrevStep.textContent = state.stepIndex === 0 ? '← Paper & Tape' : '← Back';
  els.btnNextStep.textContent = state.stepIndex === total - 1 ? 'Finish ✓' : 'Next →';

  const animated = isStepAnimated(state.styleId, state.stepIndex);
  els.btnReplayStep.classList.toggle('hidden', !animated);
  els.foldScrubberBar.classList.toggle('hidden', !animated);

  if (opts.preserveAnimT) {
    renderCurrentWrapFrame(animated ? state.animT : 1);
  } else if (!animated || prefersReducedMotion()) {
    renderCurrentWrapFrame(1);
  } else {
    playWrapStepAnim(state.stepIndex);
  }
}

function bindEvents() {
  els.brandHome.addEventListener('click', () => setStage('setup'));
  els.unitButtons.forEach((b) => b.addEventListener('click', () => applyUnit(b.dataset.unit)));
  els.stageTabs.forEach((t) => t.addEventListener('click', () => setStage(t.dataset.stage)));

  els.shapeList.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-shape]');
    if (!btn) return;
    state.shapeId = btn.dataset.shape;
    state.styleId = state.styleByShape[state.shapeId] || getDefaultStyleId(state.shapeId);
    state.stepIndex = 0;
    recomputePlan();
    renderSetupUI();
  });

  els.styleList.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-style]');
    if (!btn) return;
    state.styleId = btn.dataset.style;
    state.styleByShape[state.shapeId] = state.styleId;
    state.stepIndex = 0;
    recomputePlan();
    renderSetupUI();
  });

  els.sizeModeToggle.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-size-mode]');
    if (!btn) return;
    const nextMode = btn.dataset.sizeMode === 'custom' ? 'custom' : 'slider';
    if (nextMode === state.sizeMode) return;
    state.sizeMode = nextMode;
    if (nextMode === 'custom') {
      ensureCustomDims(state.shapeId);
    }
    recomputePlan();
    renderSetupUI();
  });

  els.sizeSlider.addEventListener('input', (e) => {
    state.sizeScale = Number(e.target.value);
    recomputePlan();
    renderSetupUI();
  });

  els.scaleLabelBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      state.sizeScale = Number(btn.dataset.scaleVal);
      recomputePlan();
      renderSetupUI();
    });
  });

  els.customSizePanel.addEventListener('input', (e) => {
    const input = e.target.closest('.custom-dim-input');
    if (!input) return;
    const key = input.dataset.dimKey;
    input.dataset.dirty = '1';
    const rawStr = input.value.trim();
    if (rawStr === '') return;
    const parsed = Number(rawStr);
    if (!Number.isFinite(parsed) || parsed <= 0) return;
    const cmVal = state.unit === 'in' ? parsed * CM_PER_IN : parsed;
    const current = ensureCustomDims(state.shapeId);
    state.customDimsByShape[state.shapeId] = clampCustomDims(state.shapeId, {
      ...current,
      [key]: cmVal
    });
    recomputePlan();
    updateSetupOutputs();
  });

  const normalizeCustomInput = (e) => {
    const input = e.target.closest('.custom-dim-input');
    if (!input || input.dataset.dirty !== '1') return;
    const key = input.dataset.dimKey;
    const current = ensureCustomDims(state.shapeId);
    const rawStr = input.value.trim();
    if (rawStr !== '') {
      const parsed = Number(rawStr);
      if (Number.isFinite(parsed)) {
        const cmVal = state.unit === 'in' ? parsed * CM_PER_IN : parsed;
        state.customDimsByShape[state.shapeId] = clampCustomDims(state.shapeId, {
          ...current,
          [key]: cmVal
        });
      }
    }
    delete input.dataset.dirty;
    const normalizedCm = state.customDimsByShape[state.shapeId][key];
    input.value = cmToDisplayValue(normalizedCm, state.unit);
    recomputePlan();
    updateSetupOutputs();
  };

  els.customSizePanel.addEventListener('change', normalizeCustomInput);
  els.customSizePanel.addEventListener('focusout', normalizeCustomInput);

  els.btnToPrep.addEventListener('click', () => setStage('prep'));
  els.btnPrepBack.addEventListener('click', () => setStage('setup'));
  els.btnStartWrapping.addEventListener('click', () => {
    state.stepIndex = 0;
    setStage('wrap');
  });

  els.btnReplayStep.addEventListener('click', () => {
    if (
      state.stage !== 'wrap' ||
      state.celebrating ||
      !isStepAnimated(state.styleId, state.stepIndex)
    ) {
      return;
    }
    playWrapStepAnim(state.stepIndex);
  });

  els.foldScrubber.addEventListener('input', (e) => {
    if (
      state.stage !== 'wrap' ||
      state.celebrating ||
      !isStepAnimated(state.styleId, state.stepIndex)
    ) {
      return;
    }
    cancelWrapAnim();
    const val = Number(e.target.value);
    const t = Math.max(0, Math.min(1, val / 100));
    renderCurrentWrapFrame(t);
  });

  els.btnPrevStep.addEventListener('click', () => {
    cancelWrapAnim();
    if (state.stepIndex === 0) {
      setStage('prep');
      return;
    }
    state.stepIndex--;
    renderWrapStep();
  });

  els.btnNextStep.addEventListener('click', () => {
    cancelWrapAnim();
    if (state.stepIndex < state.plan.steps.length - 1) {
      state.stepIndex++;
      renderWrapStep();
    } else {
      state.celebrating = true;
      renderWrapStep();
    }
  });

  els.btnWrapAnother.addEventListener('click', () => {
    cancelWrapAnim();
    state.celebrating = false;
    state.stepIndex = 0;
    setStage('setup');
  });

  els.btnReviewSteps.addEventListener('click', () => {
    cancelWrapAnim();
    state.celebrating = false;
    state.stepIndex = state.plan.steps.length - 1;
    renderWrapStep();
  });

  window.addEventListener('keydown', (e) => {
    if (state.stage !== 'wrap') return;
    if (
      e.target instanceof HTMLElement &&
      (e.target.tagName === 'INPUT' ||
        e.target.tagName === 'TEXTAREA' ||
        e.target.tagName === 'SELECT' ||
        e.target.isContentEditable)
    ) {
      return;
    }
    if (e.key === 'ArrowRight' && !state.celebrating) els.btnNextStep.click();
    if (e.key === 'ArrowLeft') {
      if (state.celebrating) {
        cancelWrapAnim();
        state.celebrating = false;
        renderWrapStep();
      } else if (state.stepIndex > 0) {
        els.btnPrevStep.click();
      }
    }
  });
}

applyUnit(state.unit);
renderShapeCards();
bindEvents();
recomputePlan();
renderSetupUI();
setStage('setup');
