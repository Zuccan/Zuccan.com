import React, { useRef } from 'react';
import { animate } from 'animejs';

/**
 * Modular 15x15 stepped hollow pixel ring bitmap (3-unit thick outline,
 * stepped 45-degree corners, hollow square interior) matching the approved
 * Section 2 references.
 */
const RING_BITMAP = [
  '...#########...',
  '..###########..',
  '.#############.',
  '#####.....#####',
  '####.......####',
  '###.........###',
  '###.........###',
  '###.........###',
  '###.........###',
  '###.........###',
  '####.......####',
  '#####.....#####',
  '.#############.',
  '..###########..',
  '...#########...',
];

const U = 10; // Modular pixel unit in SVG coordinates
const NEUTRAL_ORIGIN = { x: 3 * U, y: 11 * U }; // Lower-left neutral ring
const RED_ORIGIN = { x: 10 * U, y: 4 * U };     // Upper-right red ring

// 3 detached neutral squares near lower-left
const NEUTRAL_DETACHED = [
  { x: 2 * U, y: 25 * U, size: U },
  { x: 3 * U, y: 26 * U, size: U },
  { x: 1 * U, y: 27 * U, size: U },
];

// 3 detached red squares near upper-right
const RED_DETACHED = [
  { x: 24 * U, y: 2 * U, size: U },
  { x: 26 * U, y: 1 * U, size: U },
  { x: 25 * U, y: 3 * U, size: U },
];

function extractRingCells(origin, colorType) {
  const cells = [];
  for (let r = 0; r < RING_BITMAP.length; r++) {
    for (let c = 0; c < RING_BITMAP[r].length; c++) {
      if (RING_BITMAP[r][c] === '#') {
        cells.push({
          key: `${colorType}-${r}-${c}`,
          x: origin.x + c * U,
          y: origin.y + r * U,
          size: U,
          colorType,
        });
      }
    }
  }
  return cells;
}

export const INTERLOCKING_RINGS_VIEWBOX = { width: 280, height: 290 };
export const NEUTRAL_RING_CELLS = [
  ...extractRingCells(NEUTRAL_ORIGIN, 'fg'),
  ...NEUTRAL_DETACHED.map((d, i) => ({ ...d, key: `fg-det-${i}`, colorType: 'fg' })),
];
export const RED_RING_CELLS = [
  ...extractRingCells(RED_ORIGIN, 'accent'),
  ...RED_DETACHED.map((d, i) => ({ ...d, key: `acc-det-${i}`, colorType: 'accent' })),
];

/**
 * Custom responsive SVG for Zuccano's Interlocking Pixel Rings (THINK + BUILD).
 * Neutral ring = THINK, Red ring = BUILD.
 * Features genuine over-under interlocking crossings, stepped corners,
 * 3 detached red squares (top-right), 3 detached neutral squares (bottom-left),
 * and restrained Anime.js pointer interactions when settled.
 */
export const InterlockingRingsSvg = ({ interactive = true, onHoverRing }) => {
  const redGroupRef = useRef(null);
  const neutralGroupRef = useRef(null);
  const redDetRef = useRef(null);
  const neutralDetRef = useRef(null);

  const handleRingEnter = (which) => {
    if (!interactive) return;
    if (onHoverRing) onHoverRing(which);

    if (which === 'build' && redGroupRef.current) {
      animate(redGroupRef.current, {
        translateX: 6,
        translateY: -6,
        duration: 280,
        ease: 'out(3)',
      });
      if (redDetRef.current) {
        animate(redDetRef.current, {
          translateX: 9,
          translateY: -9,
          duration: 300,
          ease: 'out(3)',
        });
      }
    } else if (which === 'think' && neutralGroupRef.current) {
      animate(neutralGroupRef.current, {
        translateX: -6,
        translateY: 6,
        duration: 280,
        ease: 'out(3)',
      });
      if (neutralDetRef.current) {
        animate(neutralDetRef.current, {
          translateX: -9,
          translateY: 9,
          duration: 300,
          ease: 'out(3)',
        });
      }
    }
  };

  const handleRingLeave = (which) => {
    if (onHoverRing) onHoverRing(null);

    if (which === 'build' && redGroupRef.current) {
      animate(redGroupRef.current, {
        translateX: 0,
        translateY: 0,
        duration: 300,
        ease: 'out(3)',
      });
      if (redDetRef.current) {
        animate(redDetRef.current, {
          translateX: 0,
          translateY: 0,
          duration: 300,
          ease: 'out(3)',
        });
      }
    } else if (which === 'think' && neutralGroupRef.current) {
      animate(neutralGroupRef.current, {
        translateX: 0,
        translateY: 0,
        duration: 300,
        ease: 'out(3)',
      });
      if (neutralDetRef.current) {
        animate(neutralDetRef.current, {
          translateX: 0,
          translateY: 0,
          duration: 300,
          ease: 'out(3)',
        });
      }
    }
  };

  return (
    <svg
      className="interlocking-rings-svg"
      data-about-rings-svg
      viewBox={`0 0 ${INTERLOCKING_RINGS_VIEWBOX.width} ${INTERLOCKING_RINGS_VIEWBOX.height}`}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-label="Interlocking Zuccano THINK and BUILD pixel rings"
      shapeRendering="crispEdges"
    >
      {/* Lower-Left Neutral Ring (THINK) */}
      <g
        ref={neutralGroupRef}
        className="ring-group ring-group-neutral"
        data-ring-neutral
        onPointerEnter={() => handleRingEnter('think')}
        onPointerLeave={() => handleRingLeave('think')}
      >
        {extractRingCells(NEUTRAL_ORIGIN, 'fg').map((cell) => (
          <rect
            key={cell.key}
            x={cell.x}
            y={cell.y}
            width={cell.size}
            height={cell.size}
            fill="var(--hero-foreground, #080808)"
          />
        ))}
      </g>

      {/* Detached Neutral Squares (Lower-Left) */}
      <g ref={neutralDetRef} className="ring-detached-neutral" aria-hidden="true">
        {NEUTRAL_DETACHED.map((d, i) => (
          <rect
            key={`nd-${i}`}
            x={d.x}
            y={d.y}
            width={d.size}
            height={d.size}
            fill="var(--hero-foreground, #080808)"
          />
        ))}
      </g>

      {/* Upper-Right Red Ring (BUILD) — crosses over Neutral Ring */}
      <g
        ref={redGroupRef}
        className="ring-group ring-group-red"
        data-ring-red
        onPointerEnter={() => handleRingEnter('build')}
        onPointerLeave={() => handleRingLeave('build')}
      >
        {extractRingCells(RED_ORIGIN, 'accent').map((cell) => (
          <rect
            key={cell.key}
            x={cell.x}
            y={cell.y}
            width={cell.size}
            height={cell.size}
            fill="var(--brand-red, #FF0000)"
          />
        ))}
      </g>

      {/* Detached Red Squares (Upper-Right) */}
      <g ref={redDetRef} className="ring-detached-red" aria-hidden="true">
        {RED_DETACHED.map((d, i) => (
          <rect
            key={`rd-${i}`}
            x={d.x}
            y={d.y}
            width={d.size}
            height={d.size}
            fill="var(--brand-red, #FF0000)"
          />
        ))}
      </g>
    </svg>
  );
};

export default InterlockingRingsSvg;
