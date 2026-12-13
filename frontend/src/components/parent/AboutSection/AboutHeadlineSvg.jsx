import React from 'react';

/**
 * Heavy modular square-pixel glyph library matching Zuccano's custom hero
 * typography (thick strokes, stepped pixel corners, sharp 90-deg edges).
 *
 * Grid: 10 rows total
 *   - Rows 0..1 : Cap / ascender height & 'i' square dot
 *   - Rows 2..7 : Lowercase x-height (baseline at row 7)
 *   - Rows 8..9 : Lowercase descenders ('g') — never clipped
 */
const GLYPHS = {
  W: [
    '##....##',
    '##....##',
    '##....##',
    '##.##.##',
    '##.##.##',
    '##.##.##',
    '########',
    '.##..##.',
    '........',
    '........',
  ],
  e: [
    '......',
    '......',
    '.####.',
    '######',
    '##..##',
    '######',
    '##....',
    '.#####',
    '......',
    '......',
  ],
  m: [
    '........',
    '........',
    '#######.',
    '########',
    '##.##.##',
    '##.##.##',
    '##.##.##',
    '##.##.##',
    '........',
    '........',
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
  k: [
    '##....',
    '##....',
    '##..##',
    '##.##.',
    '####..',
    '##.##.',
    '##..##',
    '##..##',
    '......',
    '......',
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
  l: [
    '##',
    '##',
    '##',
    '##',
    '##',
    '##',
    '##',
    '##',
    '..',
    '..',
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
  h: [
    '##....',
    '##....',
    '#####.',
    '######',
    '##..##',
    '##..##',
    '##..##',
    '##..##',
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
  n: [
    '......',
    '......',
    '#####.',
    '######',
    '##..##',
    '##..##',
    '##..##',
    '##..##',
    '......',
    '......',
  ],
  g: [
    '......',
    '......',
    '.#####',
    '######',
    '##..##',
    '##..##',
    '######',
    '.#####',
    '....##',
    '.####.',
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

const CELL = 10; // SVG units per pixel cell
const LINE_HEIGHT = 8 * CELL;
const LINE_GAP = 2.4 * CELL;
const LETTER_GAP = 1.1 * CELL;

/**
 * Compile a text line into crisp pixel rectangles with color metadata.
 */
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

const LINE_1 = buildLineCells('We make', 0, 'l1');
const LINE_2 = buildLineCells('useful things.', LINE_HEIGHT + LINE_GAP, 'l2');

// Include full 2-row descender clearance at the bottom so lowercase 'g' never clips
export const ABOUT_HEADLINE_VIEWBOX = {
  width: Math.max(LINE_1.width, LINE_2.width),
  height: LINE_HEIGHT + LINE_GAP + 10 * CELL,
};

export const ABOUT_HEADLINE_CELLS = [...LINE_1.cells, ...LINE_2.cells];

/**
 * Custom modular pixel-display SVG headline:
 *   We make
 *   useful things.
 */
export const AboutHeadlineSvg = () => {
  return (
    <h2 className="about-pixel-heading">
      <span className="sr-only">We make useful things.</span>
      <svg
        className="about-headline-svg"
        data-about-headline-svg
        viewBox={`0 0 ${ABOUT_HEADLINE_VIEWBOX.width} ${ABOUT_HEADLINE_VIEWBOX.height}`}
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        role="img"
        aria-label="We make useful things."
        shapeRendering="crispEdges"
      >
        <g data-headline-line="1">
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
        <g data-headline-line="2">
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

export default AboutHeadlineSvg;
