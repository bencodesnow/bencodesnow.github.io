// ============================================================================
// Wraply — Unified 2.5D Isometric Wrapping Renderer Dispatcher
// Routes all 6 shapes and all 6 wrap styles to their kinematic builders.
// ============================================================================

import { renderScene25D } from './engine.js';
import * as diagonal from './diagonal.js';
import * as classicBox from './classicBox.js';
import * as envelope from './envelope.js';
import * as cylinder from './cylinder.js';
import * as bouquet from './bouquet.js';
import * as diyBag from './diyBag.js';

const STYLE_MODULES = {
  diagonal,
  classic: classicBox,
  envelope,
  pleated: cylinder,
  bouquet,
  bag: diyBag
};

function resolveStyleModule(shapeId, styleId) {
  if (styleId && STYLE_MODULES[styleId]) {
    return STYLE_MODULES[styleId];
  }
  switch (shapeId) {
    case 'cylinder':
      return cylinder;
    case 'flat':
      return classicBox;
    case 'envelope':
      return envelope;
    case 'sphere':
      return bouquet;
    case 'soft':
      return diyBag;
    case 'box':
    default:
      return classicBox;
  }
}

/**
 * Returns true if the given wrap style & step index has an interactive fold animation.
 * All steps >= 1 are animated across every style, plus Step 0 (bag-tube) for DIY Gift Bag.
 */
export function isStepAnimated(styleId, stepIdx) {
  if (styleId === 'bag') return true;
  return stepIdx >= 1;
}

/**
 * Returns a comfortable animation duration in milliseconds for the given step.
 * Multi-phase choreographed steps (classic box flip, bag pop-open + drop) get slightly longer.
 */
export function getStepDurationMs(styleId, stepIdx) {
  if (styleId === 'classic' && stepIdx === 5) return 1850;
  if (styleId === 'bag' && stepIdx === 4) return 1650;
  if (styleId === 'pleated' && stepIdx >= 2) return 1450;
  if (styleId === 'envelope' && stepIdx === 3) return 1450;
  if (styleId === 'bag' && stepIdx === 1) return 1400;
  return 1200;
}

/**
 * Pure scene builder (no canvas required) for testing & geometry inspection.
 */
export function buildWrap25DScene({
  shapeId,
  styleId,
  dims,
  stepIdx = 0,
  animT = 1,
  unit = 'cm',
  done = false,
  showConfetti = true
}) {
  const mod = resolveStyleModule(shapeId, styleId);
  if (done) {
    const built = mod.buildDoneScene(dims, unit, shapeId);
    if (!showConfetti && built?.scene) {
      built.scene.confetti = false;
    }
    return built;
  }
  return mod.buildStepScene(dims, stepIdx, animT, unit, shapeId);
}

export function renderWrap25D(canvas, { shapeId, styleId, dims, stepIdx, animT, unit = 'cm' }) {
  const mod = resolveStyleModule(shapeId, styleId);
  mod.renderStep(canvas, dims, stepIdx, animT, unit, shapeId);
}

export function renderWrap25DDone(
  canvas,
  { shapeId, styleId, dims, unit = 'cm', showConfetti = true }
) {
  const mod = resolveStyleModule(shapeId, styleId);
  const { proj, scene } = mod.buildDoneScene(dims, unit, shapeId);
  if (!showConfetti) {
    scene.confetti = false;
  }
  renderScene25D(canvas, proj, scene);
}
