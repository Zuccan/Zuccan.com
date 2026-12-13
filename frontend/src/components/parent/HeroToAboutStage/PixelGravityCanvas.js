/**
 * Deterministic Pixel Sampling & Controlled Pixel Gravity Engine
 *
 * Samples actual source square pixels from the Hero wordmark ("Zuccan") +
 * decorative motifs, maps them deterministically to Section 2's Neutral Ring
 * and "One brand. / Two worlds." custom pixel headline, and renders them on
 * a high-DPI 2D Canvas with subtle gravitational curvature and magnetic attraction.
 */

import { ABOUT_HEADLINE_CELLS, ABOUT_HEADLINE_VIEWBOX } from '../AboutSection/AboutHeadlineSvg';
import { NEUTRAL_RING_CELLS, INTERLOCKING_RINGS_VIEWBOX } from '../AboutSection/InterlockingRingsSvg';

function clamp01(v) {
  return v < 0 ? 0 : v > 1 ? 1 : v;
}

function easeInOutCubic(t) {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

function lerp(a, b, t) {
  return a + (b - a) * t;
}

/**
 * Sample filled square pixels from the Hero SVG wordmark ("Zuccan" — excluding red "o",
 * which morphs independently into the Section 2 red ring).
 */
function sampleHeroWordmarkPixels(wordmarkRect) {
  const sx = wordmarkRect.width / 750;
  const sy = wordmarkRect.height / 128;
  const pixels = [];

  // Approximate filled regions of Z, u, c, c, a, n on a clean grid inside 750x128
  const letterBoxes = [
    // Z (top, diagonal steps, bottom)
    { x0: 0, y0: 0, x1: 114, y1: 25 },
    { x0: 52, y0: 34, x1: 94, y1: 72 },
    { x0: 18, y0: 72, x1: 58, y1: 103 },
    { x0: 8, y0: 103, x1: 114, y1: 128 },
    // u
    { x0: 125, y0: 28, x1: 152, y1: 115 },
    { x0: 192, y0: 28, x1: 219, y1: 115 },
    { x0: 139, y0: 104, x1: 205, y1: 128 },
    // c1
    { x0: 231, y0: 41, x1: 258, y1: 115 },
    { x0: 245, y0: 28, x1: 311, y1: 52 },
    { x0: 245, y0: 104, x1: 311, y1: 128 },
    // c2
    { x0: 337, y0: 41, x1: 364, y1: 115 },
    { x0: 351, y0: 28, x1: 417, y1: 52 },
    { x0: 351, y0: 104, x1: 417, y1: 128 },
    // a
    { x0: 457, y0: 28, x1: 537, y1: 52 },
    { x0: 510, y0: 52, x1: 537, y1: 128 },
    { x0: 443, y0: 79, x1: 537, y1: 104 },
    { x0: 443, y0: 104, x1: 537, y1: 128 },
    // n
    { x0: 551, y0: 28, x1: 631, y1: 52 },
    { x0: 551, y0: 52, x1: 578, y1: 128 },
    { x0: 618, y0: 41, x1: 645, y1: 128 },
  ];

  const step = 14;
  for (const b of letterBoxes) {
    for (let y = b.y0; y < b.y1; y += step) {
      for (let x = b.x0; x < b.x1; x += step) {
        pixels.push({
          sx: wordmarkRect.left + x * sx,
          sy: wordmarkRect.top + y * sy,
          size: Math.max(6, Math.round(step * sx * 0.92)),
          colorType: 'fg',
          sourceGroup: 'wordmark',
        });
      }
    }
  }
  return pixels;
}

/**
 * Sample source pixels from Hero peripheral decorative motifs.
 */
function sampleHeroDecorPixels(heroEl, stageRect) {
  const motifs = heroEl.querySelectorAll('[data-motif-id]');
  const pixels = [];

  motifs.forEach((node) => {
    const rects = node.querySelectorAll('rect, polygon');
    rects.forEach((el) => {
      const r = el.getBoundingClientRect();
      if (r.width < 2 || r.height < 2) return;
      const fill = (el.getAttribute('fill') || '').toLowerCase();
      if (fill.includes('background')) return;
      const isRed = fill.includes('accent') || fill.includes('ff2222') || fill.includes('ff0000');
      pixels.push({
        sx: r.left - stageRect.left,
        sy: r.top - stageRect.top,
        size: Math.max(6, Math.min(14, Math.round(Math.min(r.width, r.height)))),
        colorType: isRed ? 'accent' : 'fg',
        sourceGroup: 'decor',
      });
    });
  });

  return pixels;
}

/**
 * Build all deterministic source-to-destination particles for the sticky stage.
 */
export function buildGravityParticles(stageEl) {
  const stageRect = stageEl.getBoundingClientRect();
  const heroEl = stageEl.querySelector('.zuccano-hero-root');
  const wordmarkEl = stageEl.querySelector('#wordmark');
  const headlineSvg = stageEl.querySelector('[data-about-headline-svg]');
  const ringsSvg = stageEl.querySelector('[data-about-rings-svg]');
  const redOEl = stageEl.querySelector('#letter-o');
  const redRingEl = stageEl.querySelector('[data-ring-red]');

  if (!heroEl || !wordmarkEl || !headlineSvg || !ringsSvg) {
    return { particles: [], redOSrc: null, redODst: null };
  }

  const wmRectRaw = wordmarkEl.getBoundingClientRect();
  const wmRect = {
    left: wmRectRaw.left - stageRect.left,
    top: wmRectRaw.top - stageRect.top,
    width: wmRectRaw.width,
    height: wmRectRaw.height,
  };

  const hlRectRaw = headlineSvg.getBoundingClientRect();
  const hlRect = {
    left: hlRectRaw.left - stageRect.left,
    top: hlRectRaw.top - stageRect.top,
    width: hlRectRaw.width,
    height: hlRectRaw.height,
  };

  const ringRectRaw = ringsSvg.getBoundingClientRect();
  const ringRect = {
    left: ringRectRaw.left - stageRect.left,
    top: ringRectRaw.top - stageRect.top,
    width: ringRectRaw.width,
    height: ringRectRaw.height,
  };

  // Exact screen bounds for the continuous Red "o" -> Red Ring handoff
  const redORaw = redOEl ? redOEl.getBoundingClientRect() : null;
  const redRingRaw = redRingEl ? redRingEl.getBoundingClientRect() : null;
  const redOSrc = redORaw
    ? {
        left: redORaw.left - stageRect.left,
        top: redORaw.top - stageRect.top,
        width: redORaw.width,
        height: redORaw.height,
      }
    : null;
  const redODst = redRingRaw
    ? {
        left: redRingRaw.left - stageRect.left,
        top: redRingRaw.top - stageRect.top,
        width: redRingRaw.width,
        height: redRingRaw.height,
      }
    : null;

  // 1. Gather all source pixels
  const decorSources = sampleHeroDecorPixels(heroEl, stageRect);
  const wordmarkSources = sampleHeroWordmarkPixels(wmRect);
  const allSources = [...decorSources, ...wordmarkSources];

  const srcFg = allSources.filter((p) => p.colorType !== 'accent').sort((a, b) => a.sx - b.sx);
  const srcAcc = allSources.filter((p) => p.colorType === 'accent').sort((a, b) => a.sx - b.sx);

  // 2. Gather all destination pixels (Section 2 Neutral Ring + "One brand. / Two worlds.")
  const hlScaleX = hlRect.width / ABOUT_HEADLINE_VIEWBOX.width;
  const hlScaleY = hlRect.height / ABOUT_HEADLINE_VIEWBOX.height;
  const ringScaleX = ringRect.width / INTERLOCKING_RINGS_VIEWBOX.width;
  const ringScaleY = ringRect.height / INTERLOCKING_RINGS_VIEWBOX.height;

  const destPixels = [];

  // Neutral interlocking ring destinations (form during 0.42 -> 0.70)
  NEUTRAL_RING_CELLS.forEach((cell) => {
    destPixels.push({
      dx: ringRect.left + cell.x * ringScaleX,
      dy: ringRect.top + cell.y * ringScaleY,
      dstSize: Math.max(5, Math.ceil(cell.size * ringScaleX)),
      colorType: 'fg',
      destGroup: 'ring',
      t0: 0.24,
      t1: 0.68,
    });
  });

  // Headline destinations (Line 1 forms 0.30 -> 0.78, Line 2 forms 0.36 -> 0.84, red periods settle last 0.74 -> 0.86)
  ABOUT_HEADLINE_CELLS.forEach((cell) => {
    const isLine2 = cell.key.startsWith('l2');
    const normX = clamp01(cell.x / ABOUT_HEADLINE_VIEWBOX.width);
    const t0 = cell.isAccent ? 0.42 : (isLine2 ? 0.32 : 0.27) + normX * 0.12;
    const t1 = cell.isAccent ? 0.85 : (isLine2 ? 0.82 : 0.76) + normX * 0.04;
    destPixels.push({
      dx: hlRect.left + cell.x * hlScaleX,
      dy: hlRect.top + cell.y * hlScaleY,
      dstSize: Math.max(5, Math.ceil(cell.w * hlScaleX)),
      colorType: cell.isAccent ? 'accent' : 'fg',
      destGroup: 'headline',
      t0,
      t1,
    });
  });

  // 3. Deterministic color-matched spatial mapping
  const dstFg = destPixels.filter((d) => d.colorType !== 'accent').sort((a, b) => a.dx - b.dx);
  const dstAcc = destPixels.filter((d) => d.colorType === 'accent').sort((a, b) => a.dx - b.dx);

  const particles = [];

  const bindGroup = (dstList, srcList) => {
    const pool = srcList.length ? srcList : allSources;
    if (!pool.length) return;

    dstList.forEach((dst, idx) => {
      const srcIdx = Math.floor((idx / Math.max(1, dstList.length)) * pool.length);
      const src = pool[Math.min(pool.length - 1, srcIdx)];
      // Deterministic controlled downward gravitational arc (+22px..+54px)
      const gravityDip = 22 + ((idx * 17) % 33);
      particles.push({
        sx: src.sx,
        sy: src.sy,
        srcSize: src.size,
        dx: dst.dx,
        dy: dst.dy,
        dstSize: dst.dstSize,
        colorType: dst.colorType,
        destGroup: dst.destGroup,
        sourceGroup: src.sourceGroup,
        t0: dst.t0,
        t1: dst.t1,
        gravityDip,
      });
    });
  };

  bindGroup(dstFg, srcFg);
  bindGroup(dstAcc, srcAcc);

  return { particles, redOSrc, redODst };
}

/**
 * Draw all migrating square pixels for normalized scroll progress `p` in [0..1].
 */
export function drawGravityFrame(ctx, width, height, particles, p, colors) {
  ctx.clearRect(0, 0, width, height);
  if (p < 0.12 || p > 0.94 || !particles.length) return;

  const { fg, accent } = colors;

  for (let i = 0; i < particles.length; i++) {
    const pt = particles[i];

    // Wordmark pixels only appear on canvas once wordmark disassembles (p >= 0.23)
    if (pt.sourceGroup === 'wordmark' && p < 0.22) continue;

    // Fade canvas pixels out once their static destination SVG has seamlessly taken over
    if (pt.destGroup === 'ring' && p >= 0.72) continue;
    if (pt.destGroup === 'headline' && p >= 0.87) continue;

    const u = clamp01((p - pt.t0) / Math.max(0.01, pt.t1 - pt.t0));
    const e = easeInOutCubic(u);

    const x = Math.round(lerp(pt.sx, pt.dx, e));
    const y = Math.round(lerp(pt.sy, pt.dy, e) + Math.sin(Math.PI * u) * pt.gravityDip);
    const sz = Math.max(4, Math.round(lerp(pt.srcSize, pt.dstSize, e)));

    ctx.fillStyle = pt.colorType === 'accent' ? accent : fg;
    ctx.fillRect(x, y, sz, sz);
  }
}
