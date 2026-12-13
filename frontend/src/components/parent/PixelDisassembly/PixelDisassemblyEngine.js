/**
 * Pixel Disassembly & Reconstruction Mapping Engine
 *
 * 1. Measures actual rendered Hero motifs ([data-motif-id]) in shared page coordinates.
 * 2. Decomposes each motif (flower heads, dot matrices, outlined squares, slash triplets,
 *    modular clusters, rosettes) into its constituent square pixels (color-preserving).
 * 3. Measures destination peripheral slots in AboutSection ([data-dest-slot]) and generates
 *    the reconstructed destination square-pixel geometries.
 * 4. Produces deterministic, color-matched, grid-aligned migration paths (source -> expand ->
 *    grid-waypoint -> destination) for a single Anime.js seekable master timeline.
 */

const UNIT_DEFAULT = 9;

function isRedFill(fillAttr) {
  if (!fillAttr) return false;
  const f = fillAttr.toLowerCase();
  return f.includes('accent') || f.includes('ff2222') || f.includes('ff0000') || f.includes('255, 34');
}

/**
 * Extract constituent square pixels from a live rendered Hero motif DOM node.
 * Returns coordinates relative to `homeRect` (shared `.parent-home-page` space).
 */
export function extractSourcePixels(heroEl, homeRect) {
  const motifNodes = heroEl.querySelectorAll('[data-motif-id]');
  const pixels = [];
  let uid = 0;

  motifNodes.forEach((node) => {
    const motifId = node.getAttribute('data-motif-id') || `m-${uid}`;
    const motifType = node.getAttribute('data-motif-type') || '';
    const mRect = node.getBoundingClientRect();
    if (mRect.width === 0 || mRect.height === 0) return;

    const mCx = mRect.left - homeRect.left + mRect.width / 2;
    const mCy = mRect.top - homeRect.top + mRect.height / 2;

    if (
      motifType === 'OutlinedSquareSingle' ||
      motifType === 'OutlinedSquareDouble' ||
      motifType === 'OutlinedSquareOffset' ||
      motifType === 'SquareCorner'
    ) {
      // Decompose outline into crisp perimeter square pixels + exact red accent square
      const unit = Math.max(7, Math.min(11, Math.round(mRect.width / 7)));
      const x0 = mRect.left - homeRect.left;
      const y0 = mRect.top - homeRect.top;
      const w = mRect.width;
      const h = mRect.height;

      const perimeterOffsets = [
        [0, 0],
        [w * 0.45, 0],
        [w * 0.72, 0],
        [0, h * 0.42],
        [0, h * 0.76],
        [w * 0.38, h * 0.76],
        [w * 0.72, h * 0.36],
      ];
      perimeterOffsets.forEach(([ox, oy], idx) => {
        const px = x0 + ox;
        const py = y0 + oy;
        pixels.push({
          id: `${motifId}-o-${idx}`,
          motifId,
          sx: px,
          sy: py,
          size: unit,
          colorType: 'fg',
          mCx,
          mCy,
        });
      });

      const accentEl = node.querySelector('[data-pixel-accent]');
      if (accentEl) {
        const ar = accentEl.getBoundingClientRect();
        pixels.push({
          id: `${motifId}-acc`,
          motifId,
          sx: ar.left - homeRect.left,
          sy: ar.top - homeRect.top,
          size: Math.max(8, Math.round(Math.min(ar.width, 16))),
          colorType: 'accent',
          mCx,
          mCy,
        });
      }
      return;
    }

    if (motifType === 'SlashTriplet') {
      // Decompose 3 diagonal slashes into 9 stepped square pixel segments
      const polygons = node.querySelectorAll('polygon');
      polygons.forEach((poly, pIdx) => {
        const pr = poly.getBoundingClientRect();
        const colorType = isRedFill(poly.getAttribute('fill')) ? 'accent' : 'fg';
        const unit = Math.max(6, Math.min(10, Math.round(pr.height / 2.6)));
        for (let step = 0; step < 3; step++) {
          const frac = step / 2;
          const px = pr.left - homeRect.left + (1 - frac) * (pr.width - unit);
          const py = pr.top - homeRect.top + frac * (pr.height - unit);
          pixels.push({
            id: `${motifId}-s-${pIdx}-${step}`,
            motifId,
            sx: px,
            sy: py,
            size: unit,
            colorType,
            mCx,
            mCy,
          });
        }
      });
      return;
    }

    // PixelFlowerHead, DotMatrix, PixelCluster, PixelRosette, RedPixel:
    // Extract actual square <rect> primitives directly from the SVG
    const rects = node.querySelectorAll('rect');
    rects.forEach((rectEl, rIdx) => {
      const rr = rectEl.getBoundingClientRect();
      if (rr.width < 2 || rr.height < 2) return;
      const fillAttr = rectEl.getAttribute('fill') || '';
      // Skip white/background fill rects used inside hollow frames
      if (fillAttr.toLowerCase().includes('background')) return;

      const colorType = isRedFill(fillAttr) ? 'accent' : 'fg';
      const size = Math.max(5, Math.min(14, Math.round(Math.min(rr.width, rr.height))));
      pixels.push({
        id: `${motifId}-r-${rIdx}`,
        motifId,
        sx: rr.left - homeRect.left,
        sy: rr.top - homeRect.top,
        size,
        colorType,
        mCx,
        mCy,
      });
    });

    uid += 1;
  });

  return pixels;
}

/**
 * Local square-pixel templates for each AboutSection destination motif.
 * Coordinates are in pixel units (multiplied by `unit`).
 */
const DEST_TEMPLATES = {
  // 8-direction geometric flower head (upper-right of AboutSection)
  'dest-flower-tr': [
    [2, 0, 'fg'], [1, 1, 'fg'], [3, 1, 'fg'], [0, 2, 'fg'], [4, 2, 'fg'],
    [1, 3, 'fg'], [3, 3, 'fg'], [2, 4, 'fg'], [2, 2, 'accent'],
  ],
  // Stepped modular cluster accent (upper-left above kicker)
  'dest-cluster-tl': [
    [0, 1, 'fg'], [1, 0, 'fg'], [2, 0, 'fg'], [1, 2, 'fg'], [2, 2, 'fg'],
    [3, 1, 'accent'],
  ],
  // 3x3 square dot matrix (lower-left margin)
  'dest-matrix-bl': [
    [0, 0, 'fg'], [2, 0, 'fg'], [4, 0, 'fg'],
    [0, 2, 'fg'], [2, 2, 'fg'], [4, 2, 'fg'],
    [0, 4, 'fg'], [2, 4, 'fg'], [4, 4, 'accent'],
  ],
  // Layered geometric bloom (lower-right margin)
  'dest-flower-br': [
    [2, 0, 'accent'], [4, 2, 'accent'], [2, 4, 'accent'], [0, 2, 'accent'],
    [1, 1, 'fg'], [3, 1, 'fg'], [1, 3, 'fg'], [3, 3, 'fg'], [2, 2, 'fg'],
  ],
  // Extra large-screen rosette (mid-left outer margin)
  'dest-rosette-ml': [
    [1, 0, 'fg'], [2, 0, 'fg'], [4, 1, 'fg'], [4, 2, 'fg'],
    [2, 4, 'fg'], [3, 4, 'fg'], [0, 2, 'fg'], [0, 3, 'fg'], [2, 2, 'accent'],
  ],
  // Extra large-screen stepped cluster (mid-right outer margin)
  'dest-cluster-mr': [
    [0, 0, 'fg'], [1, 0, 'fg'], [2, 1, 'fg'], [2, 2, 'fg'],
    [0, 2, 'fg'], [3, 2, 'accent'], [1, 3, 'fg'],
  ],
};

/**
 * Extract destination pixel targets from `[data-dest-slot]` anchors in AboutSection.
 */
export function extractDestinationPixels(aboutEl, homeRect, viewportWidth) {
  const slots = aboutEl.querySelectorAll('[data-dest-slot]');
  const unit = viewportWidth < 768 ? 7 : viewportWidth >= 2560 ? 11 : UNIT_DEFAULT;
  const targets = [];

  slots.forEach((slot) => {
    const slotId = slot.getAttribute('data-dest-slot');
    const template = DEST_TEMPLATES[slotId];
    if (!template) return;

    const sr = slot.getBoundingClientRect();
    if (sr.width === 0 && sr.height === 0) return;

    const baseX = sr.left - homeRect.left;
    const baseY = sr.top - homeRect.top;

    template.forEach(([gx, gy, colorType], idx) => {
      targets.push({
        id: `${slotId}-${idx}`,
        slotId,
        dx: baseX + gx * unit,
        dy: baseY + gy * unit,
        size: unit,
        colorType,
      });
    });
  });

  return targets;
}

/**
 * Deterministically map source pixels to destination pixels with color preservation
 * and organized grid-aligned waypoints (zero random scatter).
 */
export function buildPixelMigrations(sourcePixels, destPixels) {
  if (!sourcePixels.length || !destPixels.length) return [];

  const srcFg = sourcePixels.filter((p) => p.colorType !== 'accent').sort((a, b) => a.sx - b.sx);
  const srcAcc = sourcePixels.filter((p) => p.colorType === 'accent').sort((a, b) => a.sx - b.sx);
  const dstFg = destPixels.filter((p) => p.colorType !== 'accent').sort((a, b) => a.dx - b.dx);
  const dstAcc = destPixels.filter((p) => p.colorType === 'accent').sort((a, b) => a.dx - b.dx);

  const mapGroup = (sources, dests) => {
    if (!sources.length) return [];
    const fallbackDests = dests.length ? dests : destPixels;
    return sources.map((src, idx) => {
      // Deterministic 1-to-1 or clean convergence when source count > destination count
      const dst = fallbackDests[idx % fallbackDests.length];
      const isSurplus = idx >= fallbackDests.length;

      // Grid-aligned disassembly expansion vector away from parent motif center
      const vx = src.sx - src.mCx;
      const vy = src.sy - src.mCy;
      const mag = Math.hypot(vx, vy) || 1;
      const expandDist = 14 + (idx % 3) * 4;
      const ex = src.sx + Math.round((vx / mag) * expandDist);
      const ey = src.sy + Math.round((vy / mag) * expandDist);

      // Clean 2-stage orthogonal/stepped migration waypoint
      const midX = Math.round((ex + dst.dx) / 2);
      const midY = Math.round(ey + (dst.dy - ey) * 0.42);

      // Subtle deterministic stagger offset [0..70ms] out of 1000ms master timeline
      const staggerMs = (idx % 10) * 7;

      return {
        id: src.id,
        colorType: src.colorType,
        size: src.size,
        destSize: dst.size,
        sx: src.sx,
        sy: src.sy,
        ex,
        ey,
        midX,
        midY,
        dx: dst.dx,
        dy: dst.dy,
        isSurplus,
        staggerMs,
      };
    });
  };

  return [...mapGroup(srcFg, dstFg), ...mapGroup(srcAcc, dstAcc)];
}
