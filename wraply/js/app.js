// ============================================================================
// Wraply — Simple 2D Application Controller
// ============================================================================
import {
  PAPER_PATTERNS,
  SHAPES,
  getStylesForShape,
  getDefaultStyleId,
  buildWrapPlan,
  fmtLen,
  fmtSheet
} from './data.js';
import { renderPreview2D, renderStep2D } from './illustrations2d.js';
import { renderRigidOrigamiCanvas, renderRigidOrigamiDone } from './rigidOrigami.js';

const KRAFT_PAPER = PAPER_PATTERNS[0];
const ORIGAMI_ANIM_DURATION_MS = 1150;
let origamiRafId = null;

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
  stepIndex: 0,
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
  sizeSlider: document.getElementById('size-slider'),
  sizeReadout: document.getElementById('size-readout'),
  scaleLabelBtns: document.querySelectorAll('.scale-label-btn'),
  preview2d: document.getElementById('preview-2d'),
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
  wrap2dStage: document.getElementById('wrap-2d-stage'),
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

function getCurrentDims() {
  const presets = SHAPES[state.shapeId].sizePresets;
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

function formatDimsSummary(dims) {
  if (state.shapeId === 'sphere') return `Ø ${fmtLen(dims.d, state.unit)}`;
  if (state.shapeId === 'cylinder') return `Ø ${fmtLen(dims.d, state.unit)} × ${fmtLen(dims.h, state.unit)}`;
  return `${fmtLen(dims.l, state.unit)} × ${fmtLen(dims.w, state.unit)} × ${fmtLen(dims.h, state.unit)}`;
}

function recomputePlan() {
  state.plan = buildWrapPlan(state.shapeId, getCurrentDims(), state.unit, state.styleId);
}

function cancelOrigamiAnim() {
  if (origamiRafId !== null) {
    cancelAnimationFrame(origamiRafId);
    origamiRafId = null;
  }
}

function updateScrubberUI(t) {
  const pct = Math.round(Math.max(0, Math.min(1, t)) * 100);
  els.foldScrubber.value = String(pct);
  els.foldScrubberPct.textContent = `${pct}%`;
}

function playOrigamiStepAnim(stepIdx) {
  cancelOrigamiAnim();
  const dims = getCurrentDims();
  const unit = state.unit;
  let startTime = null;

  updateScrubberUI(0);
  renderRigidOrigamiCanvas(els.wrapOrigamiCanvas, dims, stepIdx, 0, unit);

  const tick = (now) => {
    if (startTime === null) startTime = now;
    const t = Math.min(1, (now - startTime) / ORIGAMI_ANIM_DURATION_MS);
    updateScrubberUI(t);
    renderRigidOrigamiCanvas(els.wrapOrigamiCanvas, dims, stepIdx, t, unit);
    if (t < 1) {
      origamiRafId = requestAnimationFrame(tick);
    } else {
      origamiRafId = null;
    }
  };

  origamiRafId = requestAnimationFrame(tick);
}

function applyUnit(unit) {
  cancelOrigamiAnim();
  const safeUnit = unit === 'in' ? 'in' : 'cm';
  state.unit = safeUnit;
  saveUnit(safeUnit);
  els.unitButtons.forEach((b) => b.classList.toggle('active', b.dataset.unit === safeUnit));
  recomputePlan();
  renderSetupUI();
  if (state.stage === 'prep') renderPrepUI();
  if (state.stage === 'wrap') renderWrapStep();
}

function setStage(stage) {
  cancelOrigamiAnim();
  state.stage = stage;
  Object.entries(els.stagePanels).forEach(([k, p]) => p.classList.toggle('active', k === stage));
  const order = ['setup', 'prep', 'wrap'];
  const curIdx = order.indexOf(stage);
  els.stageTabs.forEach((tab) => {
    const idx = order.indexOf(tab.dataset.stage);
    tab.classList.toggle('active', idx === curIdx);
    tab.classList.toggle('completed', idx < curIdx);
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

function renderSetupUI() {
  const shape = SHAPES[state.shapeId];
  const dims = getCurrentDims();
  const word = getSizeWord(state.sizeScale);
  const styles = getStylesForShape(state.shapeId);
  const activeStyle = styles.find((s) => s.id === state.styleId) || styles[0];

  els.shapeList.querySelectorAll('.shape-card').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.shape === state.shapeId);
  });
  renderStyleCards();
  els.sizeSlider.value = String(state.sizeScale);
  els.sizeReadout.textContent = `${word} · ${formatDimsSummary(dims)}`;
  els.summaryShapeName.textContent = `${word} ${shape.fullName}`;
  els.summaryStylePill.textContent = activeStyle.name;
  els.preview2d.innerHTML = renderPreview2D(state.shapeId, dims, state.sizeScale / 100, state.unit);
}

function renderPrepUI() {
  const { paper, tapeStrips } = state.plan;
  els.prepPaperTitle.textContent = `Cut one sheet: ${fmtSheet(paper.horizCm, paper.vertCm, state.unit)}`;
  els.prepPaperNote.innerHTML = paper.note;
  els.paperBlueprint.innerHTML = buildBlueprintSvg(paper);

  els.prepTapeTitle.textContent = `Pre-cut ${tapeStrips.length} ${tapeStrips.length === 1 ? 'strip' : 'strips'} of tape`;
  els.tapeStationList.innerHTML = tapeStrips
    .map((strip) => {
      // Scale visual tape width proportionally, capped neatly for 15 cm wrap-around strip
      const widthPx = Math.min(220, Math.max(72, Math.round(strip.lengthCm * 16)));
      return `
        <div class="tape-row">
          <div class="tape-strip-graphic" style="width: ${widthPx}px;"></div>
          <span class="tape-size-label">${fmtLen(strip.lengthCm, state.unit)}</span>
        </div>`;
    })
    .join('');
}

// Blueprint strictly matches Stage 3 Step 1 orientation (horizCm across top, vertCm down left)
function buildBlueprintSvg(paper) {
  const hLabel = fmtLen(paper.horizCm, state.unit);
  const vLabel = fmtLen(paper.vertCm, state.unit);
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
  } else if (paper.placement === 'envelope') {
    // Vertical sheet with flat gift offset slightly downward so top flap is at the top!
    const gw = Math.round(rectW * 0.46);
    const gh = Math.round(rectH * 0.52);
    const gy = cy - gh / 2 + 10;
    giftSvg = `
      <rect x="${cx - gw / 2}" y="${gy}" width="${gw}" height="${gh}" rx="5" fill="#e4cbb0" stroke="#7d5c3b" stroke-width="2" stroke-dasharray="5 3"/>
      <text x="${cx}" y="${gy + gh / 2 + 4}" text-anchor="middle" font-size="10.5" font-weight="700" fill="#5c4228">Flat gift</text>
      <text x="${cx}" y="${ry + 16}" text-anchor="middle" font-size="9.5" font-weight="700" fill="#c8623e">Top flap</text>`;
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

function renderWrapStep() {
  cancelOrigamiAnim();
  const steps = state.plan.steps;
  const total = steps.length;
  const isOrigami = state.styleId === 'diagonal';

  if (state.celebrating) {
    els.stepCounterPill.textContent = 'Done!';
    els.instructionBody.classList.add('hidden');
    els.wrapNavButtons.classList.add('hidden');
    els.celebrationBody.classList.remove('hidden');
    els.btnReplayStep.classList.add('hidden');
    els.foldScrubberBar.classList.add('hidden');
    if (isOrigami) {
      els.wrap2dStage.classList.add('hidden');
      els.wrapOrigamiCanvas.classList.remove('hidden');
      renderRigidOrigamiDone(els.wrapOrigamiCanvas, getCurrentDims(), state.unit);
    } else {
      els.wrap2dStage.classList.remove('hidden');
      els.wrapOrigamiCanvas.classList.add('hidden');
      els.wrap2dStage.innerHTML = renderStep2D(steps[total - 1].anim, state.shapeId, true, {}, state.styleId);
    }
    return;
  }

  els.instructionBody.classList.remove('hidden');
  els.wrapNavButtons.classList.remove('hidden');
  els.celebrationBody.classList.add('hidden');

  const step = steps[state.stepIndex];
  els.stepCounterPill.textContent = `Step ${state.stepIndex + 1} of ${total}`;
  els.wrapStepTitle.textContent = step.title;
  els.wrapStepDesc.textContent = step.desc;

  if (step.tapeNeeded) {
    els.stepTapeCallout.classList.remove('hidden');
    els.stepTapeText.textContent = `Use pre-cut tape: ${step.tapeNeeded}`;
  } else {
    els.stepTapeCallout.classList.add('hidden');
  }

  els.btnPrevStep.disabled = state.stepIndex === 0;
  els.btnNextStep.textContent = state.stepIndex === total - 1 ? 'Finish ✓' : 'Next →';

  if (isOrigami) {
    els.wrap2dStage.classList.add('hidden');
    els.wrapOrigamiCanvas.classList.remove('hidden');
    if (state.stepIndex === 0) {
      els.btnReplayStep.classList.add('hidden');
      els.foldScrubberBar.classList.add('hidden');
      updateScrubberUI(1);
      renderRigidOrigamiCanvas(els.wrapOrigamiCanvas, getCurrentDims(), 0, 1, state.unit);
    } else {
      els.btnReplayStep.classList.remove('hidden');
      els.foldScrubberBar.classList.remove('hidden');
      playOrigamiStepAnim(state.stepIndex);
    }
  } else {
    els.wrap2dStage.classList.remove('hidden');
    els.wrapOrigamiCanvas.classList.add('hidden');
    els.btnReplayStep.classList.add('hidden');
    els.foldScrubberBar.classList.add('hidden');
    els.wrap2dStage.innerHTML = renderStep2D(step.anim, state.shapeId, false, step, state.styleId);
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

  els.btnToPrep.addEventListener('click', () => setStage('prep'));
  els.btnPrepBack.addEventListener('click', () => setStage('setup'));
  els.btnStartWrapping.addEventListener('click', () => {
    state.stepIndex = 0;
    setStage('wrap');
  });

  els.btnReplayStep.addEventListener('click', () => {
    if (state.stage !== 'wrap' || state.styleId !== 'diagonal' || state.celebrating || state.stepIndex === 0) return;
    playOrigamiStepAnim(state.stepIndex);
  });

  els.foldScrubber.addEventListener('input', (e) => {
    if (state.stage !== 'wrap' || state.styleId !== 'diagonal' || state.celebrating) return;
    cancelOrigamiAnim();
    const val = Number(e.target.value);
    const t = Math.max(0, Math.min(1, val / 100));
    els.foldScrubberPct.textContent = `${Math.round(val)}%`;
    renderRigidOrigamiCanvas(els.wrapOrigamiCanvas, getCurrentDims(), state.stepIndex, t, state.unit);
  });

  els.btnPrevStep.addEventListener('click', () => {
    if (state.stepIndex > 0) {
      cancelOrigamiAnim();
      state.stepIndex--;
      renderWrapStep();
    }
  });

  els.btnNextStep.addEventListener('click', () => {
    cancelOrigamiAnim();
    if (state.stepIndex < state.plan.steps.length - 1) {
      state.stepIndex++;
      renderWrapStep();
    } else {
      state.celebrating = true;
      renderWrapStep();
    }
  });

  els.btnWrapAnother.addEventListener('click', () => {
    cancelOrigamiAnim();
    state.celebrating = false;
    state.stepIndex = 0;
    setStage('setup');
  });

  els.btnReviewSteps.addEventListener('click', () => {
    cancelOrigamiAnim();
    state.celebrating = false;
    state.stepIndex = state.plan.steps.length - 1;
    renderWrapStep();
  });

  window.addEventListener('keydown', (e) => {
    if (state.stage !== 'wrap') return;
    if (e.target === els.foldScrubber) return;
    if (e.key === 'ArrowRight' && !state.celebrating) els.btnNextStep.click();
    if (e.key === 'ArrowLeft') {
      if (state.celebrating) {
        cancelOrigamiAnim();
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
