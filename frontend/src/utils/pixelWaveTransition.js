import { animate } from 'animejs';

/**
 * Compute responsive square cell size (CSS px) based on viewport width.
 *  - Mobile (<768)        : 28px
 *  - Tablet (768–1023)    : 36px
 *  - Desktop (1024–1919)  : 48px
 *  - Large (1920–2559)    : 64px
 *  - Ultrawide/4K (>=2560): 72px
 */
export function getPixelWaveCellSize(viewportWidth) {
  if (viewportWidth < 768) return 28;
  if (viewportWidth < 1024) return 36;
  if (viewportWidth < 1920) return 48;
  if (viewportWidth < 2560) return 64;
  return 72;
}

/**
 * Build an exact orthogonal staircase CSS `polygon(...)` representing all
 * square cells with diagonalIndex <= k.
 *
 * - 'tr-bl' (Light -> Dark): diagonalIndex = row + (cols - 1 - col)
 * - 'bl-tr' (Dark -> Light): diagonalIndex = (rows - 1 - row) + col
 */
export function buildDiagonalWavePolygon({ width, height, cellSize, stepK, direction }) {
  const cols = Math.ceil(width / cellSize);
  const rows = Math.ceil(height / cellSize);
  const maxDiag = cols + rows - 2;

  if (stepK < 0) {
    return direction === 'tr-bl'
      ? `polygon(${width}px 0px, ${width}px 0px, ${width}px 0px)`
      : `polygon(0px ${height}px, 0px ${height}px, 0px ${height}px)`;
  }

  if (stepK >= maxDiag) {
    return `polygon(0px 0px, ${width}px 0px, ${width}px ${height}px, 0px ${height}px)`;
  }

  const pts = [];

  if (direction === 'tr-bl') {
    const rEnd = Math.min(rows - 1, stepK);
    const yBottom = Math.min(height, (rEnd + 1) * cellSize);

    pts.push(`${width}px 0px`);
    pts.push(`${width}px ${yBottom}px`);

    for (let r = rEnd; r >= 0; r--) {
      const cLeft = cols - 1 - (stepK - r);
      const xLeft = Math.max(0, cLeft * cellSize);
      const yRowBottom = Math.min(height, (r + 1) * cellSize);
      const yRowTop = r * cellSize;
      pts.push(`${xLeft}px ${yRowBottom}px`);
      pts.push(`${xLeft}px ${yRowTop}px`);
    }

    return `polygon(${pts.join(', ')})`;
  }

  // 'bl-tr' (Dark -> Light): bottom-left toward top-right
  const rStart = Math.max(0, rows - 1 - stepK);
  const yTop = rStart * cellSize;

  pts.push(`0px ${height}px`);
  pts.push(`0px ${yTop}px`);

  for (let r = rStart; r < rows; r++) {
    const cRightCount = stepK - (rows - 1 - r) + 1;
    const xRight = Math.min(width, cRightCount * cellSize);
    const yRowTop = r * cellSize;
    const yRowBottom = Math.min(height, (r + 1) * cellSize);
    pts.push(`${xRight}px ${yRowTop}px`);
    pts.push(`${xRight}px ${yRowBottom}px`);
  }

  return `polygon(${pts.join(', ')})`;
}

let activeViewTransition = null;
let activeWaveAnim = null;

/**
 * Run the Diagonal Pixel Wave theme transition using the View Transition API
 * paired with Anime.js driving the stepped orthogonal clip-path polygon.
 *
 * - Light -> Dark: top-right -> bottom-left ('tr-bl')
 * - Dark -> Light: bottom-left -> top-right ('bl-tr')
 * - Duration: ~840ms (within 750–950ms target), consistent across all screen sizes.
 * - Handles rapid repeated toggles cleanly without accumulating transitions.
 */
export function runDiagonalPixelWave({ nextTheme, applyThemeDom, onDone }) {
  const root = document.documentElement;

  // Cancel any in-flight transition cleanly
  if (activeWaveAnim && typeof activeWaveAnim.pause === 'function') {
    activeWaveAnim.pause();
    activeWaveAnim = null;
  }
  if (activeViewTransition) {
    try {
      activeViewTransition.skipTransition();
    } catch {
      // ignore already-finished transition
    }
    activeViewTransition = null;
  }

  const supportsViewTransition =
    typeof document !== 'undefined' && typeof document.startViewTransition === 'function';

  // Immediate fallback only if View Transition API is unsupported
  if (!supportsViewTransition) {
    root.style.removeProperty('--pixel-wave-clip');
    root.classList.remove('pixel-wave-transitioning');
    applyThemeDom(nextTheme);
    if (onDone) onDone();
    return;
  }

  const width = window.innerWidth;
  const height = window.innerHeight;
  const cellSize = getPixelWaveCellSize(width);
  const cols = Math.ceil(width / cellSize);
  const rows = Math.ceil(height / cellSize);
  const maxDiag = cols + rows - 2;
  const direction = nextTheme === 'dark' ? 'tr-bl' : 'bl-tr';

  // Initialize clip-path to the very first square (k = 0) before the transition frame renders
  const firstFrameClip = buildDiagonalWavePolygon({
    width,
    height,
    cellSize,
    stepK: 0,
    direction,
  });
  root.style.setProperty('--pixel-wave-clip', firstFrameClip);
  root.classList.add('pixel-wave-transitioning');

  const vt = document.startViewTransition(() => {
    applyThemeDom(nextTheme);
  });
  activeViewTransition = vt;

  vt.ready
    .then(() => {
      if (activeViewTransition !== vt) return;

      const driver = { k: 0 };
      let lastRenderedK = 0;

      // Deliberate start, smooth diagonal wave acceleration across content, clean settle (~840ms)
      activeWaveAnim = animate(driver, {
        k: [0, maxDiag + 1],
        duration: 840,
        ease: 'inOut(2)',
        onUpdate: () => {
          const stepK = Math.floor(driver.k);
          if (stepK !== lastRenderedK) {
            lastRenderedK = stepK;
            const poly = buildDiagonalWavePolygon({
              width,
              height,
              cellSize,
              stepK,
              direction,
            });
            root.style.setProperty('--pixel-wave-clip', poly);
          }
        },
        onComplete: () => {
          root.style.setProperty(
            '--pixel-wave-clip',
            `polygon(0px 0px, ${width}px 0px, ${width}px ${height}px, 0px ${height}px)`
          );
          activeWaveAnim = null;
        },
      });
    })
    .catch(() => {
      // Transition skipped or aborted
    });

  vt.finished
    .finally(() => {
      if (activeViewTransition === vt) {
        activeViewTransition = null;
        root.classList.remove('pixel-wave-transitioning');
        root.style.removeProperty('--pixel-wave-clip');
        if (onDone) onDone();
      }
    });
}
