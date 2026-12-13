/**
 * Deterministic Phase 4 Pixel Deconstruction & Infinite Loop Engine
 *
 * 1) Section 3 -> Section 4 (Smartphone Pixel Deconstruction -> Oversized ZUCCANO)
 * 2) Section 4 -> Section 1 (Contact Disassembly + Wordmark Awakening + ZUCCANO -> Zuccano)
 */

import {
  CONTACT_NEUTRAL_CELLS,
  CONTACT_RED_O_BOUNDS,
  CONTACT_WORDMARK_VIEWBOX,
} from '../ContactSection/ContactWordmarkSvg';
import {
  PRODUCT_HEADLINE_CELLS,
  PRODUCT_HEADLINE_VIEWBOX,
} from '../ProductPortalSection/ProductHeadlineSvg';

function clamp01(v) {
  return v < 0 ? 0 : v > 1 ? 1 : v;
}

function remap(v, a, b) {
  return clamp01((v - a) / (b - a));
}

function easeOutCubic(t) {
  return 1 - Math.pow(1 - t, 3);
}

function easeInOutCubic(t) {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

function lerp(a, b, t) {
  return a + (b - a) * t;
}

function lerpHexColor(hexA, hexB, t) {
  const pa = parseInt(hexA.replace('#', ''), 16);
  const pb = parseInt(hexB.replace('#', ''), 16);
  const r = Math.round(lerp((pa >> 16) & 255, (pb >> 16) & 255, t));
  const g = Math.round(lerp((pa >> 8) & 255, (pb >> 8) & 255, t));
  const b = Math.round(lerp(pa & 255, pb & 255, t));
  return `rgb(${r},${g},${b})`;
}

/**
 * Sample deterministic source pixels from the resting Section 3 smartphone
 * (screen sun/mountains + bezel + chassis) and Section 3 headline ("Our first app.").
 */
function sampleSection3Sources(phoneDst, prodHlRect, stageRect) {
  const sources = [];

  if (phoneDst && phoneDst.width > 40) {
    // 1. Phone screen internal grid (top-to-bottom: header, red sun, dark mountains, tasks)
    const cols = 10;
    const rows = 18;
    const cw = phoneDst.width / cols;
    const ch = phoneDst.height / rows;
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const isFrame = r === 0 || r === rows - 1 || c === 0 || c === cols - 1;
        const isSunZone = r >= 4 && r <= 7 && c >= 3 && c <= 6;
        // Stage 3 disassembly order: screen first (0.25), frame slightly after (0.31)
        const orderDelay = isFrame ? 0.06 : 0;
        sources.push({
          sx: phoneDst.left + c * cw + cw * 0.15,
          sy: phoneDst.top + r * ch + ch * 0.15,
          size: Math.max(8, Math.round(Math.min(cw, ch) * 0.78)),
          colorType: isSunZone ? 'sun' : 'fg',
          stageOffset: orderDelay + (r / rows) * 0.04,
          isPhone: true,
        });
      }
    }
  }

  // 2. Section 3 headline cells ("Our first / app.")
  if (prodHlRect && prodHlRect.width > 40) {
    const hlLeft = prodHlRect.left - stageRect.left;
    const hlTop = prodHlRect.top - stageRect.top;
    const sx = prodHlRect.width / PRODUCT_HEADLINE_VIEWBOX.width;
    const sy = prodHlRect.height / PRODUCT_HEADLINE_VIEWBOX.height;
    for (let i = 0; i < PRODUCT_HEADLINE_CELLS.length; i += 2) {
      const cell = PRODUCT_HEADLINE_CELLS[i];
      sources.push({
        sx: hlLeft + cell.x * sx,
        sy: hlTop + cell.y * sy,
        size: Math.max(6, Math.ceil(cell.w * sx)),
        colorType: cell.isAccent ? 'accent' : 'fg',
        stageOffset: 0.02 + (cell.x / PRODUCT_HEADLINE_VIEWBOX.width) * 0.05,
        isPhone: false,
      });
    }
  }

  return sources;
}

/**
 * Sample deterministic title-case Hero "Zuccan" pixel destinations (excluding red "o")
 * so the oversized uppercase Contact ZUCCAN transforms directly into Hero Zuccan.
 */
function sampleHeroWordmarkTargets(wordmarkRect, stageRect) {
  const left = wordmarkRect.left - stageRect.left;
  const top = wordmarkRect.top - stageRect.top;
  const sx = wordmarkRect.width / 750;
  const sy = wordmarkRect.height / 128;

  const letterBoxes = [
    // Z
    { x0: 0, y0: 0, x1: 114, y1: 25, l: 0 },
    { x0: 52, y0: 34, x1: 94, y1: 72, l: 0 },
    { x0: 18, y0: 72, x1: 58, y1: 103, l: 0 },
    { x0: 8, y0: 103, x1: 114, y1: 128, l: 0 },
    // u
    { x0: 125, y0: 28, x1: 152, y1: 115, l: 1 },
    { x0: 192, y0: 28, x1: 219, y1: 115, l: 1 },
    { x0: 139, y0: 104, x1: 205, y1: 128, l: 1 },
    // c1
    { x0: 231, y0: 41, x1: 258, y1: 115, l: 2 },
    { x0: 245, y0: 28, x1: 311, y1: 52, l: 2 },
    { x0: 245, y0: 104, x1: 311, y1: 128, l: 2 },
    // c2
    { x0: 337, y0: 41, x1: 364, y1: 115, l: 3 },
    { x0: 351, y0: 28, x1: 417, y1: 52, l: 3 },
    { x0: 351, y0: 104, x1: 417, y1: 128, l: 3 },
    // a
    { x0: 457, y0: 28, x1: 537, y1: 52, l: 4 },
    { x0: 510, y0: 52, x1: 537, y1: 128, l: 4 },
    { x0: 443, y0: 79, x1: 537, y1: 104, l: 4 },
    { x0: 443, y0: 104, x1: 537, y1: 128, l: 4 },
    // n
    { x0: 551, y0: 28, x1: 631, y1: 52, l: 5 },
    { x0: 551, y0: 52, x1: 578, y1: 128, l: 5 },
    { x0: 618, y0: 41, x1: 645, y1: 128, l: 5 },
  ];

  const targets = [];
  const step = 12;
  for (const b of letterBoxes) {
    for (let y = b.y0; y < b.y1; y += step) {
      for (let x = b.x0; x < b.x1; x += step) {
        targets.push({
          dx: left + x * sx,
          dy: top + y * sy,
          size: Math.max(6, Math.round(step * sx * 0.95)),
          letterIndex: b.l,
        });
      }
    }
  }
  return targets;
}

/**
 * Build all cached Phase 3->4 and Phase 4->1 geometry once per resize.
 */
export function buildPhase4Geometry(stickyEl, phoneDst) {
  const stageRect = stickyEl.getBoundingClientRect();
  const prodHlSvg = stickyEl.querySelector('[data-product-headline-svg]');
  const prodRingSvg = stickyEl.querySelector('[data-product-bg-ring]');
  const contactWmSvg = stickyEl.querySelector('[data-contact-wordmark-svg]');
  const contactEmailEl = stickyEl.querySelector('[data-contact-email-wrap]');
  const heroWordmarkEl = stickyEl.querySelector('#wordmark');
  const heroRedOEl = stickyEl.querySelector('#letter-o');

  const prodHlRect = prodHlSvg ? prodHlSvg.getBoundingClientRect() : null;
  const prodRingRect = prodRingSvg ? prodRingSvg.getBoundingClientRect() : null;
  const contactWmRect = contactWmSvg ? contactWmSvg.getBoundingClientRect() : null;
  const contactEmailRect = contactEmailEl ? contactEmailEl.getBoundingClientRect() : null;
  const heroWmRect = heroWordmarkEl ? heroWordmarkEl.getBoundingClientRect() : null;
  const heroRedORect = heroRedOEl ? heroRedOEl.getBoundingClientRect() : null;

  // Red Ring source (Section 3 ring behind smartphone) -> destination (Contact final 'O')
  let ringSrc = null;
  if (prodRingRect && prodRingRect.width > 20) {
    // Inside ProductRedRingSvg (340x280), the ring itself spans x:42..298, y:36..244
    const rx = prodRingRect.width / 340;
    const ry = prodRingRect.height / 280;
    ringSrc = {
      left: prodRingRect.left - stageRect.left + 42 * rx,
      top: prodRingRect.top - stageRect.top + 36 * ry,
      width: 256 * rx,
      height: 208 * ry,
    };
  }

  let contactRedODst = null;
  if (contactWmRect && contactWmRect.width > 20) {
    const sx = contactWmRect.width / CONTACT_WORDMARK_VIEWBOX.width;
    const sy = contactWmRect.height / CONTACT_WORDMARK_VIEWBOX.height;
    contactRedODst = {
      left: contactWmRect.left - stageRect.left + CONTACT_RED_O_BOUNDS.x * sx,
      top: contactWmRect.top - stageRect.top + CONTACT_RED_O_BOUNDS.y * sy,
      width: CONTACT_RED_O_BOUNDS.width * sx,
      height: CONTACT_RED_O_BOUNDS.height * sy,
    };
  }

  let heroRedODst = null;
  if (heroRedORect && heroRedORect.width > 10) {
    heroRedODst = {
      left: heroRedORect.left - stageRect.left,
      top: heroRedORect.top - stageRect.top,
      width: heroRedORect.width,
      height: heroRedORect.height,
    };
  }

  // ── 1. SECTION 3 -> SECTION 4 PARTICLES (Phone + Headline -> Oversized ZUCCAN) ──
  const s3Sources = sampleSection3Sources(phoneDst, prodHlRect, stageRect);
  const s3ToS4Particles = [];
  if (contactWmRect && contactWmRect.width > 40 && s3Sources.length > 0) {
    const cLeft = contactWmRect.left - stageRect.left;
    const cTop = contactWmRect.top - stageRect.top;
    const csx = contactWmRect.width / CONTACT_WORDMARK_VIEWBOX.width;
    const csy = contactWmRect.height / CONTACT_WORDMARK_VIEWBOX.height;

    const totalDst = CONTACT_NEUTRAL_CELLS.length;
    for (let i = 0; i < totalDst; i++) {
      const cell = CONTACT_NEUTRAL_CELLS[i];
      const src = s3Sources[i % s3Sources.length];
      // Formation order: Z (0) -> U (1) -> C (2) -> C (3) -> A (4) -> N (5)
      const letterT = cell.letterIndex / 6;
      s3ToS4Particles.push({
        sx: src.sx,
        sy: src.sy,
        srcSize: src.size,
        dx: cLeft + cell.x * csx,
        dy: cTop + cell.y * csy,
        dstSize: Math.max(8, Math.ceil(cell.w * csx) + 1),
        colorType: src.colorType,
        letterIndex: cell.letterIndex,
        t0: 0.24 + src.stageOffset + letterT * 0.14,
        t1: 0.56 + letterT * 0.15,
        arcY: ((i % 5) - 2) * 18,
      });
    }
  }

  // ── 2. SECTION 4 -> SECTION 1 LOOP PARTICLES (Contact ZUCCAN -> Hero Zuccan) ──
  const loopWordmarkParticles = [];
  if (contactWmRect && heroWmRect && contactWmRect.width > 40 && heroWmRect.width > 40) {
    const cLeft = contactWmRect.left - stageRect.left;
    const cTop = contactWmRect.top - stageRect.top;
    const csx = contactWmRect.width / CONTACT_WORDMARK_VIEWBOX.width;
    const csy = contactWmRect.height / CONTACT_WORDMARK_VIEWBOX.height;
    const heroTargets = sampleHeroWordmarkTargets(heroWmRect, stageRect);

    const count = CONTACT_NEUTRAL_CELLS.length;
    for (let i = 0; i < count; i++) {
      const cell = CONTACT_NEUTRAL_CELLS[i];
      const tgt = heroTargets[i % heroTargets.length];
      const normX = clamp01(cell.x / CONTACT_WORDMARK_VIEWBOX.width);
      loopWordmarkParticles.push({
        sx: cLeft + cell.x * csx,
        sy: cTop + cell.y * csy,
        srcSize: Math.max(8, Math.ceil(cell.w * csx) + 1),
        dx: tgt.dx,
        dy: tgt.dy,
        dstSize: tgt.size,
        normX,
        letterIndex: cell.letterIndex,
        t0: 0.4 + normX * 0.08,
        t1: 0.66 + normX * 0.08,
      });
    }
  }

  // ── 3. CONTACT FOREGROUND DISASSEMBLY -> HERO PERIPHERAL MOTIFS ──
  const loopDecorParticles = [];
  if (contactEmailRect && contactEmailRect.width > 40) {
    const eLeft = contactEmailRect.left - stageRect.left;
    const eTop = contactEmailRect.top - stageRect.top;
    const eW = contactEmailRect.width;
    const eH = contactEmailRect.height;

    const motifNodes = stickyEl.querySelectorAll('.adaptive-pixel-field [data-motif-id]');
    const motifTargets = [];
    motifNodes.forEach((n) => {
      const r = n.getBoundingClientRect();
      if (r.width > 4 && r.height > 4) {
        motifTargets.push({
          dx: r.left - stageRect.left + r.width * 0.5,
          dy: r.top - stageRect.top + r.height * 0.5,
        });
      }
    });
    if (!motifTargets.length) {
      motifTargets.push(
        { dx: stageRect.width * 0.14, dy: stageRect.height * 0.25 },
        { dx: stageRect.width * 0.84, dy: stageRect.height * 0.25 },
        { dx: stageRect.width * 0.14, dy: stageRect.height * 0.74 },
        { dx: stageRect.width * 0.84, dy: stageRect.height * 0.74 }
      );
    }

    // 48 square pixels from the email underline + text migrating cleanly to peripheral motifs
    const total = 48;
    for (let i = 0; i < total; i++) {
      const frac = i / (total - 1);
      const isUnderline = i % 2 === 0;
      const tgt = motifTargets[i % motifTargets.length];
      loopDecorParticles.push({
        sx: eLeft + frac * eW,
        sy: isUnderline ? eTop + eH - 3 : eTop + eH * 0.48,
        dx: tgt.dx + ((i % 5) - 2) * 8,
        dy: tgt.dy + (((i * 3) % 5) - 2) * 8,
        size: isUnderline ? 6 : 8,
        isAccent: i % 9 === 0,
        t0: 0.12 + frac * 0.12,
        t1: 0.66 + (i % 7) * 0.024,
      });
    }
  }

  return {
    ringSrc,
    contactRedODst,
    heroRedODst,
    s3ToS4Particles,
    loopWordmarkParticles,
    loopDecorParticles,
  };
}

/**
 * Draw Section 3 -> Section 4 Smartphone Pixel Deconstruction & Wordmark Reconstruction
 * on the unified Canvas 2D layer.
 */
export function drawPhase34Frame(ctx, vw, vh, p34, phase4Data, colors) {
  ctx.clearRect(0, 0, vw, vh);
  if (p34 < 0.12 || p34 > 0.78) return;

  const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
  const neutralEndHex = isDark ? '#222222' : '#e2e2e0';
  const fgHex = isDark ? '#f5f5f5' : '#080808';

  const particles = phase4Data.s3ToS4Particles;
  for (let i = 0; i < particles.length; i++) {
    const pt = particles[i];
    // Stage 2 (0.12..0.25): Phone screen pixelization grid appears on top of phone
    if (p34 < pt.t0) {
      if (p34 >= 0.14 && i < 180) {
        const pixT = remap(p34, 0.14, 0.25);
        const sz = Math.round(lerp(4, pt.srcSize, pixT));
        ctx.globalAlpha = pixT * 0.85;
        ctx.fillStyle = pt.colorType === 'sun' ? colors.accent : fgHex;
        ctx.fillRect(Math.round(pt.sx), Math.round(pt.sy), sz, sz);
      }
      continue;
    }

    const u = remap(p34, pt.t0, pt.t1);
    const e = easeInOutCubic(u);
    const x = Math.round(lerp(pt.sx, pt.dx, e));
    const y = Math.round(lerp(pt.sy, pt.dy, e) + Math.sin(e * Math.PI) * pt.arcY);
    const sz = Math.round(lerp(pt.srcSize, pt.dstSize, e));

    // Resolve palette cleanly into Zuccano low-contrast neutral as pixels settle into ZUCCAN
    const settleColorT = remap(u, 0.45, 0.95);
    if (pt.colorType === 'sun' && u < 0.45) {
      ctx.fillStyle = colors.accent;
    } else if (pt.colorType === 'accent' && u < 0.4) {
      ctx.fillStyle = colors.accent;
    } else {
      ctx.fillStyle = lerpHexColor(fgHex, neutralEndHex, settleColorT);
    }

    ctx.globalAlpha = p34 > 0.72 ? 1 - remap(p34, 0.72, 0.76) : 1;
    ctx.fillRect(x, y, sz, sz);
  }
  ctx.globalAlpha = 1;
}

/**
 * Draw Section 4 -> Section 1 Infinite Loop:
 *  - Stage 2 (0.12..0.30): Contact foreground pixels disassemble toward Hero decor
 *  - Stage 3 (0.25..0.48): Wordmark Awakening directional color wave (gray -> fg)
 *  - Stage 4 (0.40..0.74): Uppercase ZUCCAN -> title-case Hero Zuccan geometric morph
 */
export function drawLoopFrame(ctx, vw, vh, pLoop, phase4Data, colors) {
  ctx.clearRect(0, 0, vw, vh);
  if (pLoop < 0.12 || pLoop > 0.84) return;

  const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
  const neutralStartHex = isDark ? '#222222' : '#e2e2e0';
  const fgHex = isDark ? '#f5f5f5' : '#080808';

  // 1. Contact foreground pixels migrating to Hero peripheral motifs
  const decor = phase4Data.loopDecorParticles;
  for (let i = 0; i < decor.length; i++) {
    const pt = decor[i];
    const u = remap(pLoop, pt.t0, pt.t1);
    if (u <= 0 || pLoop > 0.8) continue;
    const e = easeInOutCubic(u);
    const x = Math.round(lerp(pt.sx, pt.dx, e));
    const y = Math.round(lerp(pt.sy, pt.dy, e));
    ctx.globalAlpha = pLoop > 0.72 ? 1 - remap(pLoop, 0.72, 0.8) : 1;
    ctx.fillStyle = pt.isAccent ? colors.accent : fgHex;
    ctx.fillRect(x, y, pt.size, pt.size);
  }

  // 2. Wordmark Awakening (0.25..0.48) + Geometric Transformation ZUCCAN -> Zuccan (0.40..0.76)
  if (pLoop >= 0.24 && pLoop <= 0.82) {
    const wm = phase4Data.loopWordmarkParticles;
    const fadeOut = pLoop > 0.75 ? 1 - remap(pLoop, 0.75, 0.81) : 1;
    ctx.globalAlpha = fadeOut;

    for (let i = 0; i < wm.length; i++) {
      const pt = wm[i];
      // Directional left-to-right color awakening wave across Z -> U -> C -> C -> A -> N
      const wakeT = easeOutCubic(remap(pLoop, 0.25 + pt.normX * 0.12, 0.4 + pt.normX * 0.1));
      const moveT = easeInOutCubic(remap(pLoop, pt.t0, pt.t1));

      const x = Math.round(lerp(pt.sx, pt.dx, moveT));
      const y = Math.round(lerp(pt.sy, pt.dy, moveT));
      const sz = Math.round(lerp(pt.srcSize, pt.dstSize, moveT));

      ctx.fillStyle = lerpHexColor(neutralStartHex, fgHex, wakeT);
      ctx.fillRect(x, y, sz, sz);
    }
  }

  ctx.globalAlpha = 1;
}
