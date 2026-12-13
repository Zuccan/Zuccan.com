import React from 'react';

/**
 * Heavy modular square-pixel glyph library for Section 3:
 *   Our first
 *   app.
 *
 * Grid: 10 rows total
 *   - Rows 0..1 : Cap / ascender height & 'i' square dot
 *   - Rows 2..7 : Lowercase x-height (baseline at row 7)
 *   - Rows 8..9 : Lowercase descenders ('p') — never clipped
 */
const GLYPHS = {
  O: [
    '.#####.',
    '#######',
    '##...##',
    '##...##',
    '##...##',
    '##...##',
    '#######',
    '.#####.',
    '.......',
    '.......',
  ],
  u: [
    '......',
    '......',
    '##..##',
    '##..##',
    '##..##',
    '##..##',
    '######',
    '.####.',
    '......',
    '......',
  ],
  r: [
    '......',
    '......',
    '##.###',
    '######',
    '###...',
    '##....',
    '##....',
    '##....',
    '......',
    '......',
  ],
  f: [
    '..###.',
    '.##...',
    '#####.',
    '#####.',
    '.##...',
    '.##...',
    '.##...',
    '.##...',
    '......',
    '......',
  ],
  i: [
    '##',
    '..',
    '##',
    '##',
    '##',
    '##',
    '##',
    '##',
    '..',
    '..',
  ],
  s: [
    '......',
    '......',
    '.#####',
    '##....',
    '.####.',
    '....##',
    '#####.',
    '.####.',
    '......',
    '......',
  ],
  t: [
    '.##..',
    '.##..',
    '#####',
    '#####',
    '.##..',
    '.##..',
    '.##..',
    '..###',
    '.....',
    '.....',
  ],
  a: [
    '......',
    '......',
    '.####.',
    '....##',
    '.#####',
    '##..##',
    '######',
    '.#####',
    '......',
    '......',
  ],
  p: [
    '......',
    '......',
    '#####.',
    '######',
    '##..##',
    '##..##',
    '######',
    '#####.',
    '##....',
    '##....',
  ],
  '.': [
    '..',
    '..',
    '..',
    '..',
    '..',
    '..',
    '##',
    '##',
    '..',
    '..',
  ],
  ' ': [
    '...',
    '...',
    '...',
    '...',
    '...',
    '...',
    '...',
    '...',
    '...',
    '...',
  ],
};

const CELL = 10;
const LINE_HEIGHT = 8 * CELL;
const LINE_GAP = 2.4 * CELL;
const LETTER_GAP = 1.15 * CELL;

function buildLineCells(text, yOffset, lineKey) {
  let cursorX = 0;
  const cells = [];

  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    const bitmap = GLYPHS[ch];
    if (!bitmap) continue;

    const isAccent = ch === '.';
    const cols = bitmap[0].length;

    if (ch !== ' ') {
      for (let r = 0; r < bitmap.length; r++) {
        for (let c = 0; c < cols; c++) {
          if (bitmap[r][c] === '#') {
            cells.push({
              key: `${lineKey}-${i}-${r}-${c}`,
              x: cursorX + c * CELL,
              y: yOffset + r * CELL,
              w: CELL,
              h: CELL,
              isAccent,
            });
          }
        }
      }
    }

    cursorX += cols * CELL + (ch === ' ' ? 0 : LETTER_GAP);
  }

  return { cells, width: cursorX };
}

const LINE_1 = buildLineCells('Our first', 0, 'p1');
const LINE_2 = buildLineCells('app.', LINE_HEIGHT + LINE_GAP, 'p2');

export const PRODUCT_HEADLINE_VIEWBOX = {
  width: Math.max(LINE_1.width, LINE_2.width),
  height: LINE_HEIGHT + LINE_GAP + 10 * CELL,
};

export const PRODUCT_HEADLINE_CELLS = [...LINE_1.cells, ...LINE_2.cells];

export const ProductHeadlineSvg = () => {
  return (
    <h2 className="product-pixel-heading">
      <span className="sr-only">Our first app.</span>
      <svg
        className="product-headline-svg"
        data-product-headline-svg
        viewBox={`0 0 ${PRODUCT_HEADLINE_VIEWBOX.width} ${PRODUCT_HEADLINE_VIEWBOX.height}`}
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        role="img"
        aria-label="Our first app."
        shapeRendering="crispEdges"
      >
        <g data-product-headline-line="1">
          {LINE_1.cells.map((cell) => (
            <rect
              key={cell.key}
              x={cell.x}
              y={cell.y}
              width={cell.w}
              height={cell.h}
              fill="var(--hero-foreground, #080808)"
            />
          ))}
        </g>
        <g data-product-headline-line="2">
          {LINE_2.cells.map((cell) => (
            <rect
              key={cell.key}
              x={cell.x}
              y={cell.y}
              width={cell.w}
              height={cell.h}
              fill={cell.isAccent ? 'var(--brand-red, #FF0000)' : 'var(--hero-foreground, #080808)'}
            />
          ))}
        </g>
      </svg>
    </h2>
  );
};

export default ProductHeadlineSvg;
