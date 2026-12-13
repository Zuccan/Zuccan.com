import React from 'react';

const BLACK = 'var(--hero-foreground, #080808)';
const WHITE = 'var(--hero-background, #FFFFFF)';
const RED = 'var(--brand-red, #FF0000)';

/**
 * G. Stepped Corner Geometry
 * Large red stepped corner staircases matching the approved reference.
 */
export const PixelStep = ({ corner = 'top-right', stepSize = 32, className = '' }) => {
  if (corner === 'top-right') {
    const steps = 5;
    const size = steps * stepSize;
    return (
      <svg
        width={size}
        height={size}
        viewBox={`0 0 ${size} ${size}`}
        fill="none"
        aria-hidden="true"
        shapeRendering="crispEdges"
        className={`pixel-step pixel-step-tr ${className}`}
      >
        {Array.from({ length: steps }).map((_, row) => {
          const cols = steps - row;
          const x = row * stepSize;
          const y = row * stepSize;
          return (
            <rect
              key={row}
              data-pixel-step-row
              x={x}
              y={y}
              width={cols * stepSize}
              height={stepSize}
              fill={RED}
            />
          );
        })}
      </svg>
    );
  }

  const w = stepSize * 4;
  const h = stepSize * 5.8;
  const rows = [
    { y: 0, h: stepSize, cols: 1 },
    { y: stepSize, h: stepSize, cols: 2 },
    { y: stepSize * 2, h: stepSize, cols: 3 },
    { y: stepSize * 3, h: h - stepSize * 3, cols: 4 },
  ];
  return (
    <svg
      width={w}
      height={h}
      viewBox={`0 0 ${w} ${h}`}
      fill="none"
      aria-hidden="true"
      shapeRendering="crispEdges"
      className={`pixel-step pixel-step-bl ${className}`}
    >
      {rows.map((r, idx) => (
        <rect
          key={idx}
          data-pixel-step-row
          x={0}
          y={r.y}
          width={r.cols * stepSize}
          height={r.h}
          fill={RED}
        />
      ))}
    </svg>
  );
};

/**
 * A. Pixel Flower Heads — 4 Sophisticated Geometric Variations
 * Constructed strictly from square pixels on a unified grid (black, white, red only).
 * Each petal carries data-dx / data-dy for outward geometric bloom animation.
 */
export const PixelFlowerHead = ({ unit = 9, variant = 'bloom-4' }) => {
  const u = unit;

  if (variant === 'bloom-8') {
    // 8-direction geometric bloom (5x5 grid: cardinal + diagonal petals, hollow ring, red core)
    const size = u * 5;
    const petals = [
      { x: 2, y: 0, dx: 0, dy: -1, color: BLACK, swap: true },
      { x: 4, y: 2, dx: 1, dy: 0, color: BLACK, swap: true },
      { x: 2, y: 4, dx: 0, dy: 1, color: BLACK, swap: true },
      { x: 0, y: 2, dx: -1, dy: 0, color: BLACK, swap: true },
      { x: 1, y: 1, dx: -0.7, dy: -0.7, color: BLACK, swap: false },
      { x: 3, y: 1, dx: 0.7, dy: -0.7, color: BLACK, swap: false },
      { x: 3, y: 3, dx: 0.7, dy: 0.7, color: BLACK, swap: false },
      { x: 1, y: 3, dx: -0.7, dy: 0.7, color: BLACK, swap: false },
    ];
    return (
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} fill="none" aria-hidden="true" shapeRendering="crispEdges" overflow="visible">
        {petals.map((p, i) => (
          <rect
            key={i}
            data-flower-petal
            data-dx={p.dx}
            data-dy={p.dy}
            data-swap={p.swap ? '1' : '0'}
            x={p.x * u}
            y={p.y * u}
            width={u}
            height={u}
            fill={p.color}
          />
        ))}
        <rect data-pixel-accent x={2 * u} y={2 * u} width={u} height={u} fill={RED} />
      </svg>
    );
  }

  if (variant === 'bloom-hollow') {
    // Hollow pixel bloom (5x5 ring framing negative space + red diagonal accent)
    const size = u * 5;
    const petals = [
      { x: 1, y: 0, dx: -0.4, dy: -1, color: BLACK, swap: false },
      { x: 3, y: 0, dx: 0.4, dy: -1, color: BLACK, swap: true },
      { x: 4, y: 1, dx: 1, dy: -0.4, color: BLACK, swap: false },
      { x: 4, y: 3, dx: 1, dy: 0.4, color: BLACK, swap: true },
      { x: 3, y: 4, dx: 0.4, dy: 1, color: BLACK, swap: false },
      { x: 1, y: 4, dx: -0.4, dy: 1, color: BLACK, swap: true },
      { x: 0, y: 3, dx: -1, dy: 0.4, color: BLACK, swap: false },
      { x: 0, y: 1, dx: -1, dy: -0.4, color: BLACK, swap: true },
    ];
    return (
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} fill="none" aria-hidden="true" shapeRendering="crispEdges" overflow="visible">
        {petals.map((p, i) => (
          <rect
            key={i}
            data-flower-petal
            data-dx={p.dx}
            data-dy={p.dy}
            data-swap={p.swap ? '1' : '0'}
            x={p.x * u}
            y={p.y * u}
            width={u}
            height={u}
            fill={p.color}
          />
        ))}
        <rect data-pixel-accent x={2 * u} y={2 * u} width={u} height={u} fill={RED} />
      </svg>
    );
  }

  if (variant === 'bloom-layered') {
    // 5. Layered modular flower (red cross petals + foreground center, matching dark-theme reference)
    const size = u * 5;
    const petals = [
      { x: 2, y: 0, dx: 0, dy: -1, color: RED, swap: false },
      { x: 4, y: 2, dx: 1, dy: 0, color: RED, swap: false },
      { x: 2, y: 4, dx: 0, dy: 1, color: RED, swap: false },
      { x: 0, y: 2, dx: -1, dy: 0, color: RED, swap: false },
      { x: 1, y: 1, dx: -0.6, dy: -0.6, color: BLACK, swap: true },
      { x: 3, y: 3, dx: 0.6, dy: 0.6, color: BLACK, swap: true },
    ];
    return (
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} fill="none" aria-hidden="true" shapeRendering="crispEdges" overflow="visible">
        {petals.map((p, i) => (
          <rect
            key={i}
            data-flower-petal
            data-dx={p.dx}
            data-dy={p.dy}
            data-swap={p.swap ? '1' : '0'}
            x={p.x * u}
            y={p.y * u}
            width={u}
            height={u}
            fill={p.color}
          />
        ))}
        <rect data-pixel-accent x={2 * u} y={2 * u} width={u} height={u} fill={BLACK} />
      </svg>
    );
  }

  if (variant === 'bloom-red-core') {
    // 6. Red-center monochrome diamond bloom (matching upper-center flower in dark-theme reference)
    const size = u * 5;
    const petals = [
      { x: 2, y: 0, dx: 0, dy: -1, color: BLACK, swap: true },
      { x: 1, y: 1, dx: -0.7, dy: -0.7, color: BLACK, swap: false },
      { x: 3, y: 1, dx: 0.7, dy: -0.7, color: BLACK, swap: false },
      { x: 0, y: 2, dx: -1, dy: 0, color: BLACK, swap: true },
      { x: 4, y: 2, dx: 1, dy: 0, color: BLACK, swap: true },
      { x: 1, y: 3, dx: -0.7, dy: 0.7, color: BLACK, swap: false },
      { x: 3, y: 3, dx: 0.7, dy: 0.7, color: BLACK, swap: false },
      { x: 2, y: 4, dx: 0, dy: 1, color: BLACK, swap: true },
    ];
    return (
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} fill="none" aria-hidden="true" shapeRendering="crispEdges" overflow="visible">
        {petals.map((p, i) => (
          <rect
            key={i}
            data-flower-petal
            data-dx={p.dx}
            data-dy={p.dy}
            data-swap={p.swap ? '1' : '0'}
            x={p.x * u}
            y={p.y * u}
            width={u}
            height={u}
            fill={p.color}
          />
        ))}
        <rect data-pixel-accent x={2 * u} y={2 * u} width={u} height={u} fill={RED} />
      </svg>
    );
  }

  if (variant === 'bloom-modular') {
    // Asymmetric modular bloom (5x5 architectural stepped petals + red focal block)
    const size = u * 5;
    const petals = [
      { x: 2, y: 0, dx: 0, dy: -1, color: BLACK, swap: true },
      { x: 3, y: 0, dx: 0.7, dy: -1, color: BLACK, swap: false },
      { x: 4, y: 2, dx: 1, dy: 0, color: BLACK, swap: true },
      { x: 4, y: 3, dx: 1, dy: 0.7, color: BLACK, swap: false },
      { x: 1, y: 4, dx: -0.5, dy: 1, color: BLACK, swap: true },
      { x: 2, y: 4, dx: 0, dy: 1, color: BLACK, swap: false },
      { x: 0, y: 1, dx: -1, dy: -0.5, color: BLACK, swap: false },
      { x: 0, y: 2, dx: -1, dy: 0, color: BLACK, swap: true },
    ];
    return (
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} fill="none" aria-hidden="true" shapeRendering="crispEdges" overflow="visible">
        {petals.map((p, i) => (
          <rect
            key={i}
            data-flower-petal
            data-dx={p.dx}
            data-dy={p.dy}
            data-swap={p.swap ? '1' : '0'}
            x={p.x * u}
            y={p.y * u}
            width={u}
            height={u}
            fill={p.color}
          />
        ))}
        <rect data-pixel-accent x={2 * u} y={2 * u} width={u} height={u} fill={RED} />
      </svg>
    );
  }

  // Default: bloom-4 (Four-direction pixel bloom on 5x5 grid with crisp negative space)
  const size = u * 5;
  const petals = [
    { x: 2, y: 0, dx: 0, dy: -1, color: BLACK, swap: true },
    { x: 2, y: 1, dx: 0, dy: -0.4, color: BLACK, swap: false },
    { x: 4, y: 2, dx: 1, dy: 0, color: BLACK, swap: true },
    { x: 3, y: 2, dx: 0.4, dy: 0, color: BLACK, swap: false },
    { x: 2, y: 4, dx: 0, dy: 1, color: BLACK, swap: true },
    { x: 2, y: 3, dx: 0, dy: 0.4, color: BLACK, swap: false },
    { x: 0, y: 2, dx: -1, dy: 0, color: BLACK, swap: true },
    { x: 1, y: 2, dx: -0.4, dy: 0, color: BLACK, swap: false },
  ];
  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} fill="none" aria-hidden="true" shapeRendering="crispEdges" overflow="visible">
      {petals.map((p, i) => (
        <rect
          key={i}
          data-flower-petal
          data-dx={p.dx}
          data-dy={p.dy}
          data-swap={p.swap ? '1' : '0'}
          x={p.x * u}
          y={p.y * u}
          width={u}
          height={u}
          fill={p.color}
        />
      ))}
      <rect data-pixel-accent x={2 * u} y={2 * u} width={u} height={u} fill={RED} />
    </svg>
  );
};

/**
 * B. Modular Pixel Clusters — 4 Distinct Geometric Compositions
 */
export const PixelCluster = ({ unit = 9, variant = 'cluster-stepped' }) => {
  const u = unit;

  if (variant === 'cluster-interlock') {
    const w = u * 5;
    const h = u * 4;
    return (
      <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} fill="none" aria-hidden="true" shapeRendering="crispEdges" overflow="visible">
        <rect data-cluster-block data-dx={-1} data-dy={0} x={0} y={u} width={u * 2} height={u * 2} fill={BLACK} />
        <rect data-cluster-block data-dx={1} data-dy={-1} x={u * 2} y={0} width={u * 2} height={u * 2} fill={WHITE} stroke={BLACK} strokeWidth={1.8} />
        <rect data-pixel-accent data-dx={1} data-dy={1} x={u * 3} y={u * 2} width={u} height={u} fill={RED} />
      </svg>
    );
  }

  if (variant === 'cluster-hollow') {
    const size = u * 4;
    return (
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} fill="none" aria-hidden="true" shapeRendering="crispEdges" overflow="visible">
        <rect data-cluster-block data-dx={0} data-dy={-1} x={u} y={0} width={u * 2} height={u} fill={BLACK} />
        <rect data-cluster-block data-dx={-1} data-dy={0} x={0} y={u} width={u} height={u * 2} fill={BLACK} />
        <rect data-cluster-block data-dx={1} data-dy={0} x={u * 3} y={u} width={u} height={u * 2} fill={BLACK} />
        <rect data-cluster-block data-dx={0} data-dy={1} x={u} y={u * 3} width={u} height={u} fill={BLACK} />
        <rect data-pixel-accent data-dx={1} data-dy={1} x={u * 2} y={u * 2} width={u} height={u} fill={RED} />
      </svg>
    );
  }

  if (variant === 'cluster-grid') {
    const w = u * 5;
    const h = u * 4;
    return (
      <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} fill="none" aria-hidden="true" shapeRendering="crispEdges" overflow="visible">
        <rect data-cluster-block data-dx={-1} data-dy={-1} x={0} y={0} width={u} height={u} fill={BLACK} />
        <rect data-cluster-block data-dx={0} data-dy={-1} x={u} y={0} width={u} height={u} fill={BLACK} />
        <rect data-cluster-block data-dx={0} data-dy={1} x={u} y={u * 2} width={u} height={u} fill={BLACK} />
        <rect data-cluster-block data-dx={1} data-dy={0} x={u * 2} y={u} width={u} height={u} fill={BLACK} />
        <rect data-cluster-block data-dx={1} data-dy={1} x={u * 3} y={u * 2} width={u} height={u} fill={BLACK} />
        <rect data-pixel-accent data-dx={1} data-dy={-1} x={u * 3} y={0} width={u} height={u} fill={RED} />
      </svg>
    );
  }

  // Default: cluster-stepped
  const w = u * 5;
  const h = u * 4;
  return (
    <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} fill="none" aria-hidden="true" shapeRendering="crispEdges" overflow="visible">
      <rect data-cluster-block data-dx={-1} data-dy={0} x={0} y={u * 2} width={u} height={u} fill={BLACK} />
      <rect data-cluster-block data-dx={0} data-dy={-1} x={u} y={u} width={u} height={u} fill={BLACK} />
      <rect data-cluster-block data-dx={1} data-dy={-1} x={u * 2} y={0} width={u} height={u} fill={BLACK} />
      <rect data-cluster-block data-dx={0} data-dy={1} x={u * 2} y={u * 2} width={u} height={u} fill={BLACK} />
      <rect data-pixel-accent data-dx={1} data-dy={1} x={u * 3} y={u * 2} width={u} height={u} fill={RED} />
    </svg>
  );
};

/**
 * C. Outlined Square Systems (single, double, offset)
 */
export const OutlinedSquare = ({ unit = 9, variant = 'single' }) => {
  if (variant === 'double') {
    const w = unit * 7.8;
    const h = unit * 7.4;
    const sq = unit * 4.4;
    const redSq = unit * 1.9;
    return (
      <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} fill="none" aria-hidden="true" shapeRendering="crispEdges" overflow="visible">
        <rect
          data-pixel-frame
          x={unit * 0.35}
          y={unit * 2.15}
          width={sq}
          height={sq}
          fill={WHITE}
          stroke={BLACK}
          strokeWidth={2.2}
        />
        <rect
          data-pixel-frame-top
          x={unit * 2.35}
          y={unit * 0.35}
          width={sq}
          height={sq}
          fill={WHITE}
          stroke={BLACK}
          strokeWidth={2.2}
        />
        <rect
          data-pixel-accent
          x={unit * 5.45}
          y={unit * 5.15}
          width={redSq}
          height={redSq}
          fill={RED}
        />
      </svg>
    );
  }

  if (variant === 'offset') {
    const w = unit * 7.2;
    const h = unit * 6.2;
    const sq = unit * 3.8;
    const redSq = unit * 1.6;
    return (
      <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} fill="none" aria-hidden="true" shapeRendering="crispEdges" overflow="visible">
        <rect
          data-pixel-frame
          x={unit * 0.35}
          y={unit * 0.35}
          width={sq}
          height={sq}
          fill={WHITE}
          stroke={BLACK}
          strokeWidth={2}
        />
        <rect
          data-pixel-frame-top
          x={unit * 2.1}
          y={unit * 1.6}
          width={sq}
          height={sq}
          fill={WHITE}
          stroke={BLACK}
          strokeWidth={2}
        />
        <rect
          data-pixel-accent
          x={unit * 4.8}
          y={unit * 0.4}
          width={redSq}
          height={redSq}
          fill={RED}
        />
      </svg>
    );
  }

  // Reference upper-left single outlined square with overlapping red corner square
  const w = unit * 6.8;
  const h = unit * 5.9;
  const sq = unit * 4.4;
  const redSq = unit * 2.75;
  return (
    <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} fill="none" aria-hidden="true" shapeRendering="crispEdges" overflow="visible">
      <rect
        data-pixel-frame
        x={unit * 0.35}
        y={unit * 0.35}
        width={sq}
        height={sq}
        fill={WHITE}
        stroke={BLACK}
        strokeWidth={2.2}
      />
      <rect
        data-pixel-accent
        x={unit * 3.6}
        y={unit * 2.8}
        width={redSq}
        height={redSq}
        fill={RED}
      />
    </svg>
  );
};

/**
 * D. Slash Triplets (///)
 */
export const SlashTriplet = ({ unit = 9, redIndex = 0 }) => {
  const w = unit * 8.5;
  const h = unit * 3;
  const barW = unit * 0.85;
  const skew = unit * 1.9;
  const spacing = unit * 2.1;

  return (
    <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} fill="none" aria-hidden="true" overflow="visible">
      {[0, 1, 2].map((idx) => {
        const x0 = idx * spacing + skew;
        const x1 = x0 + barW;
        const x2 = idx * spacing + barW;
        const x3 = idx * spacing;
        const points = `${x0},0 ${x1},0 ${x2},${h} ${x3},${h}`;
        return (
          <polygon
            key={idx}
            data-pixel-slash
            points={points}
            fill={idx === redIndex ? RED : BLACK}
          />
        );
      })}
    </svg>
  );
};

/**
 * E. Square Dot Matrices (3x3, 4x4, or selectively incomplete matrices)
 */
export const DotMatrix = ({ unit = 9, rows = 3, cols = 3, variant = 'full' }) => {
  const dot = Math.max(4, Math.round(unit * 0.6));
  const gap = Math.max(6, Math.round(unit * 0.9));
  const w = cols * dot + (cols - 1) * gap;
  const h = rows * dot + (rows - 1) * gap;

  const skipSet =
    variant === 'incomplete-a'
      ? new Set(['0-2', '2-0', '1-1'])
      : variant === 'incomplete-b'
        ? new Set(['0-0', '0-3', '3-0', '2-2'])
        : new Set();

  const cells = [];
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const key = `${r}-${c}`;
      if (!skipSet.has(key)) {
        cells.push({ r, c, key });
      }
    }
  }

  return (
    <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} fill="none" aria-hidden="true" shapeRendering="crispEdges">
      {cells.map(({ r, c, key }) => (
        <rect
          key={key}
          data-pixel-dot
          x={c * (dot + gap)}
          y={r * (dot + gap)}
          width={dot}
          height={dot}
          fill={BLACK}
        />
      ))}
    </svg>
  );
};

/**
 * F. Pixel Rosettes — Mathematical Rotational Stepped Pixel Symbols
 */
export const PixelRosette = ({ unit = 9, variant = 'pinwheel' }) => {
  const u = unit;
  const size = u * 5;

  if (variant === 'cross-step') {
    const blocks = [
      [2, 0], [3, 1], [4, 2], [3, 3], [2, 4], [1, 3], [0, 2], [1, 1],
    ];
    return (
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} fill="none" aria-hidden="true" shapeRendering="crispEdges" overflow="visible">
        <g data-rosette-ring style={{ transformOrigin: `${size / 2}px ${size / 2}px` }}>
          {blocks.map(([bx, by], i) => (
            <rect key={i} x={bx * u} y={by * u} width={u} height={u} fill={i % 2 === 0 ? BLACK : BLACK} />
          ))}
        </g>
        <rect data-pixel-accent x={2 * u} y={2 * u} width={u} height={u} fill={RED} />
      </svg>
    );
  }

  // Pinwheel rotational stepped rosette
  const blocks = [
    [1, 0], [2, 0], [4, 1], [4, 2], [2, 4], [3, 4], [0, 2], [0, 3],
  ];
  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} fill="none" aria-hidden="true" shapeRendering="crispEdges" overflow="visible">
      <g data-rosette-ring style={{ transformOrigin: `${size / 2}px ${size / 2}px` }}>
        {blocks.map(([bx, by], i) => (
          <rect key={i} x={bx * u} y={by * u} width={u} height={u} fill={BLACK} />
        ))}
      </g>
      <rect data-pixel-accent x={2 * u} y={2 * u} width={u} height={u} fill={RED} />
    </svg>
  );
};

/**
 * Single crisp red pixel accent.
 */
export const RedPixel = ({ unit = 9 }) => {
  const s = unit * 1.5;
  return (
    <svg width={s} height={s} viewBox={`0 0 ${s} ${s}`} fill="none" aria-hidden="true" shapeRendering="crispEdges">
      <rect data-pixel-accent x={0} y={0} width={s} height={s} fill={RED} />
    </svg>
  );
};

/**
 * Minimal geometric L-corner bracket with a red pixel accent.
 */
export const SquareCorner = ({ unit = 9, flip = false }) => {
  const u = unit;
  const size = u * 4;
  return (
    <svg
      width={size}
      height={size}
      viewBox={`0 0 ${size} ${size}`}
      fill="none"
      aria-hidden="true"
      shapeRendering="crispEdges"
      style={flip ? { transform: 'scaleX(-1)' } : undefined}
    >
      <path
        data-pixel-frame
        d={`M ${u * 0.5} ${u * 3.5} V ${u * 0.5} H ${u * 3.5}`}
        stroke={BLACK}
        strokeWidth={2}
        strokeLinecap="square"
      />
      <rect data-pixel-accent x={u * 2} y={u * 2} width={u * 1.25} height={u * 1.25} fill={RED} />
    </svg>
  );
};
