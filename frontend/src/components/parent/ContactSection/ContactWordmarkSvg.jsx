import React, { useEffect, useRef } from 'react';

const CELL = 10;

/**
 * Modular 10-row uppercase pixel bitmaps for the oversized Contact background wordmark:
 * Z U C C A N O  (plus 3 detached red squares upper-right of O)
 * Constructed on a unified 10x10 unit grid matching the reference proportions.
 */
const LETTER_GRIDS = [
  {
    id: 'Z',
    isRedO: false,
    rows: [
      '111111111',
      '111111111',
      '000001110',
      '000011100',
      '000111000',
      '001110000',
      '011100000',
      '111000000',
      '111111111',
      '111111111',
    ],
  },
  {
    id: 'U',
    isRedO: false,
    rows: [
      '110000011',
      '110000011',
      '110000011',
      '110000011',
      '110000011',
      '110000011',
      '110000011',
      '110000011',
      '011111110',
      '001111100',
    ],
  },
  {
    id: 'C1',
    isRedO: false,
    rows: [
      '001111100',
      '011111110',
      '111000111',
      '110000000',
      '110000000',
      '110000000',
      '110000000',
      '111000111',
      '011111110',
      '001111100',
    ],
  },
  {
    id: 'C2',
    isRedO: false,
    rows: [
      '001111100',
      '011111110',
      '111000111',
      '110000000',
      '110000000',
      '110000000',
      '110000000',
      '111000111',
      '011111110',
      '001111100',
    ],
  },
  {
    id: 'A',
    isRedO: false,
    rows: [
      '001111100',
      '011111110',
      '111000111',
      '110000011',
      '110000011',
      '111111111',
      '111111111',
      '110000011',
      '110000011',
      '110000011',
    ],
  },
  {
    id: 'N',
    isRedO: false,
    rows: [
      '111000011',
      '111100011',
      '111110011',
      '110111011',
      '110011111',
      '110001111',
      '110000111',
      '110000011',
      '110000011',
      '110000011',
    ],
  },
  {
    id: 'O',
    isRedO: true,
    rows: [
      '0011111100',
      '0111111110',
      '1110000111',
      '1110000111',
      '1110000111',
      '1110000111',
      '1110000111',
      '1110000111',
      '0111111110',
      '0011111100',
    ],
  },
];

// Top offset leaves headroom for the 3 detached red squares above upper-right of O
const TOP_PAD = 28;
const LETTER_GAP = 10;

function buildWordmarkLayout() {
  const neutralCells = [];
  const redOCells = [];
  let cursorX = 0;
  let redOBounds = null;

  LETTER_GRIDS.forEach((letter, letterIndex) => {
    const cols = letter.rows[0].length;
    const rowsCount = letter.rows.length;
    if (letter.isRedO) {
      redOBounds = {
        x: cursorX,
        y: TOP_PAD,
        width: cols * CELL,
        height: rowsCount * CELL,
      };
    }

    for (let r = 0; r < rowsCount; r++) {
      const rowStr = letter.rows[r];
      for (let c = 0; c < cols; c++) {
        if (rowStr[c] === '1') {
          const cellObj = {
            key: `${letter.id}-${r}-${c}`,
            letterIndex,
            isRedO: letter.isRedO,
            x: cursorX + c * CELL,
            y: TOP_PAD + r * CELL,
            w: CELL,
            h: CELL,
          };
          if (letter.isRedO) {
            redOCells.push(cellObj);
          } else {
            neutralCells.push(cellObj);
          }
        }
      }
    }
    cursorX += cols * CELL + LETTER_GAP;
  });

  // 3 detached red squares floating above upper-right of O (matching reference)
  const ox = redOBounds.x;
  const detachedRedSquares = [
    { key: 'det-0', x: ox + 76, y: 12, w: 9, h: 9 },
    { key: 'det-1', x: ox + 92, y: 2, w: 9, h: 9 },
    { key: 'det-2', x: ox + 88, y: 22, w: 9, h: 9 },
  ];

  const totalWidth = cursorX - LETTER_GAP + 4;
  const totalHeight = TOP_PAD + 10 * CELL + 4;

  return {
    neutralCells,
    redOCells,
    detachedRedSquares,
    redOBounds,
    viewBox: { width: totalWidth, height: totalHeight },
  };
}

const LAYOUT = buildWordmarkLayout();

export const CONTACT_NEUTRAL_CELLS = LAYOUT.neutralCells;
export const CONTACT_RED_O_CELLS = LAYOUT.redOCells;
export const CONTACT_DETACHED_RED = LAYOUT.detachedRedSquares;
export const CONTACT_RED_O_BOUNDS = LAYOUT.redOBounds;
export const CONTACT_WORDMARK_VIEWBOX = LAYOUT.viewBox;

/**
 * Interactive oversized uppercase ZUCCANO SVG wordmark.
 * Supports localized pointer-proximity modular pixel displacement (70-110px radius,
 * 3-7px max displacement, slightly stronger on the red O) with zero React re-renders.
 */
export const ContactWordmarkSvg = ({ interactive = false }) => {
  const svgRef = useRef(null);

  useEffect(() => {
    const svgEl = svgRef.current;
    if (!svgEl) return;

    const cellNodes = Array.from(svgEl.querySelectorAll('[data-wm-cell]'));
    if (!cellNodes.length) return;

    if (!interactive) {
      // Reset any active displacements cleanly when leaving Contact resting state
      for (let i = 0; i < cellNodes.length; i++) {
        cellNodes[i].style.transform = '';
        cellNodes[i].style.opacity = '';
      }
      return;
    }

    const isFinePointer = window.matchMedia?.('(pointer: fine)')?.matches;
    if (!isFinePointer) return;

    // Cache cell metadata & current smoothed offsets in flat typed arrays (60fps, zero GC)
    const count = cellNodes.length;
    const baseX = new Float32Array(count);
    const baseY = new Float32Array(count);
    const isRedArr = new Uint8Array(count);
    const curDx = new Float32Array(count);
    const curDy = new Float32Array(count);
    const curBoost = new Float32Array(count);

    for (let i = 0; i < count; i++) {
      const node = cellNodes[i];
      baseX[i] = parseFloat(node.getAttribute('x')) + parseFloat(node.getAttribute('width')) * 0.5;
      baseY[i] = parseFloat(node.getAttribute('y')) + parseFloat(node.getAttribute('height')) * 0.5;
      isRedArr[i] = node.dataset.wmRed === '1' ? 1 : 0;
    }

    let pointerActive = false;
    let ptrSvgX = -9999;
    let ptrSvgY = -9999;
    let rafId = null;

    const step = () => {
      rafId = null;
      const rect = svgEl.getBoundingClientRect();
      if (rect.width < 10) return;

      const pxToSvg = CONTACT_WORDMARK_VIEWBOX.width / rect.width;
      const radiusSvg = 95 * pxToSvg; // ~95px screen-space influence radius
      const radiusSq = radiusSvg * radiusSvg;
      let stillMoving = false;

      for (let i = 0; i < count; i++) {
        let tgtDx = 0;
        let tgtDy = 0;
        let tgtBoost = 0;

        if (pointerActive) {
          const dx = baseX[i] - ptrSvgX;
          const dy = baseY[i] - ptrSvgY;
          const dSq = dx * dx + dy * dy;
          if (dSq < radiusSq && dSq > 0.01) {
            const dist = Math.sqrt(dSq);
            const falloff = 1 - dist / radiusSvg;
            const smooth = falloff * falloff * (3 - 2 * falloff);
            const maxDisp = (isRedArr[i] ? 6.5 : 4.2) * pxToSvg;
            tgtDx = (dx / dist) * maxDisp * smooth;
            tgtDy = (dy / dist) * maxDisp * smooth;
            tgtBoost = smooth;
          }
        }

        curDx[i] += (tgtDx - curDx[i]) * 0.18;
        curDy[i] += (tgtDy - curDy[i]) * 0.18;
        curBoost[i] += (tgtBoost - curBoost[i]) * 0.18;

        const absMove = Math.abs(curDx[i]) + Math.abs(curDy[i]) + Math.abs(curBoost[i]);
        if (absMove > 0.02 || Math.abs(tgtDx - curDx[i]) > 0.02) {
          stillMoving = true;
          const screenDx = curDx[i] / pxToSvg;
          const screenDy = curDy[i] / pxToSvg;
          cellNodes[i].style.transform = `translate3d(${screenDx.toFixed(2)}px, ${screenDy.toFixed(2)}px, 0)`;
          if (!isRedArr[i]) {
            cellNodes[i].style.opacity = (1 + curBoost[i] * 0.45).toFixed(2);
          }
        } else if (cellNodes[i].style.transform) {
          curDx[i] = 0;
          curDy[i] = 0;
          curBoost[i] = 0;
          cellNodes[i].style.transform = '';
          cellNodes[i].style.opacity = '';
        }
      }

      if (stillMoving || pointerActive) {
        rafId = requestAnimationFrame(step);
      }
    };

    const onPointerMove = (e) => {
      const rect = svgEl.getBoundingClientRect();
      if (rect.width < 10) return;
      const sx = CONTACT_WORDMARK_VIEWBOX.width / rect.width;
      const sy = CONTACT_WORDMARK_VIEWBOX.height / rect.height;
      ptrSvgX = (e.clientX - rect.left) * sx;
      ptrSvgY = (e.clientY - rect.top) * sy;
      pointerActive = true;
      if (!rafId) rafId = requestAnimationFrame(step);
    };

    const onPointerLeave = () => {
      pointerActive = false;
      if (!rafId) rafId = requestAnimationFrame(step);
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    document.addEventListener('pointerleave', onPointerLeave, { passive: true });

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      window.removeEventListener('pointermove', onPointerMove);
      document.removeEventListener('pointerleave', onPointerLeave);
      for (let i = 0; i < count; i++) {
        cellNodes[i].style.transform = '';
        cellNodes[i].style.opacity = '';
      }
    };
  }, [interactive]);

  return (
    <svg
      ref={svgRef}
      className="contact-wordmark-svg"
      data-contact-wordmark-svg
      viewBox={`0 0 ${CONTACT_WORDMARK_VIEWBOX.width} ${CONTACT_WORDMARK_VIEWBOX.height}`}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      shapeRendering="crispEdges"
    >
      {/* First 6 letters: Z U C C A N in subtle low-contrast neutral tone */}
      <g className="contact-wordmark-neutral" data-contact-wordmark-neutral>
        {CONTACT_NEUTRAL_CELLS.map((cell) => (
          <rect
            key={cell.key}
            data-wm-cell
            data-wm-red="0"
            data-wm-letter={cell.letterIndex}
            x={cell.x}
            y={cell.y}
            width={cell.w + 0.35}
            height={cell.h + 0.35}
            fill="var(--contact-wordmark-neutral, #E2E2E0)"
          />
        ))}
      </g>

      {/* Final O in full brand red (same visual DNA as Hero red 'o' and BUILD ring) */}
      <g className="contact-wordmark-red-o" data-contact-wordmark-red-o>
        {CONTACT_RED_O_CELLS.map((cell) => (
          <rect
            key={cell.key}
            data-wm-cell
            data-wm-red="1"
            x={cell.x}
            y={cell.y}
            width={cell.w + 0.35}
            height={cell.h + 0.35}
            fill="var(--brand-red, #FF0000)"
          />
        ))}
      </g>

      {/* 3 detached red squares upper-right of O */}
      <g className="contact-wordmark-detached" data-contact-wordmark-detached>
        {CONTACT_DETACHED_RED.map((sq) => (
          <rect
            key={sq.key}
            data-wm-cell
            data-wm-red="1"
            x={sq.x}
            y={sq.y}
            width={sq.w}
            height={sq.h}
            fill="var(--brand-red, #FF0000)"
          />
        ))}
      </g>
    </svg>
  );
};

export default ContactWordmarkSvg;
