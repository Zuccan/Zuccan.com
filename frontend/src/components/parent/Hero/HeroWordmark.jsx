import React, { useRef } from 'react';
import { animate } from 'animejs';

/**
 * Custom hand-engineered vector SVG wordmark for Zuccano.
 * Reconstructed directly from the founder-approved reference on a unified
 * orthogonal pixel grid (viewBox: 0 0 750 128).
 *
 * Each letter is an independently addressable SVG group for Anime.js motion.
 */
export const HeroWordmark = ({ reducedMotion = false }) => {
  const redORef = useRef(null);

  const handleRedOEnter = () => {
    if (reducedMotion || !redORef.current) return;
    const isFinePointer = window.matchMedia?.('(pointer: fine)')?.matches;
    if (!isFinePointer) return;

    animate(redORef.current, {
      scaleX: [1, 1.06, 0.97, 1.02],
      scaleY: [1, 0.95, 1.04, 1],
      translateY: [0, -3, 0],
      duration: 340,
      ease: 'out(3)',
    });
  };

  const handleRedOLeave = () => {
    if (reducedMotion || !redORef.current) return;
    animate(redORef.current, {
      scaleX: 1,
      scaleY: 1,
      translateY: 0,
      duration: 240,
      ease: 'out(3)',
    });
  };

  return (
    <div className="hero-wordmark-wrap">
      <h1 className="hero-wordmark-heading">
        <span className="sr-only">Zuccano</span>
        <svg
          id="wordmark"
          className="hero-wordmark-svg"
          data-hero-wordmark
          viewBox="0 0 750 128"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          role="img"
          aria-label="Zuccano"
          shapeRendering="crispEdges"
        >
          {/* Z — Uppercase with thick top/bottom bars and 8-step square diagonal */}
          <g id="letter-z" className="wordmark-letter" data-wordmark-letter>
            <path
              d="M0 0H114V34H104V43H94V52H82V62H72V72H62V82H52V92H42V103H114V128H8V92H20V82H32V72H42V62H52V52H62V43H72V34H80V25H0Z"
              fill="var(--hero-foreground, #080808)"
            />
          </g>

          {/* u — Broad lowercase with stepped bottom corners */}
          <g id="letter-u" className="wordmark-letter" data-wordmark-letter transform="translate(125, 28)">
            <path
              d="M0 0H27V76H67V0H94V87H80V100H14V87H0Z"
              fill="var(--hero-foreground, #080808)"
            />
          </g>

          {/* c (1) — Thick open rectangular construction with stepped corners */}
          <g id="letter-c-1" className="wordmark-letter" data-wordmark-letter transform="translate(231, 28)">
            <path
              d="M14 0H80V13H94V37H67V24H27V76H67V63H94V87H80V100H14V87H0V13H14Z"
              fill="var(--hero-foreground, #080808)"
            />
          </g>

          {/* c (2) — Identical geometry to c (1) */}
          <g id="letter-c-2" className="wordmark-letter" data-wordmark-letter transform="translate(337, 28)">
            <path
              d="M14 0H80V13H94V37H67V24H27V76H67V63H94V87H80V100H14V87H0V13H14Z"
              fill="var(--hero-foreground, #080808)"
            />
          </g>

          {/* a — Single-storey pixel construction with rectangular internal counter */}
          <g id="letter-a" className="wordmark-letter" data-wordmark-letter transform="translate(443, 28)">
            <path
              fillRule="evenodd"
              clipRule="evenodd"
              d="M14 0H80V13H94V100H14V87H0V51H14V39H67V24H14ZM27 62H67V76H27Z"
              fill="var(--hero-foreground, #080808)"
            />
          </g>

          {/* n — Thick vertical strokes with square upper-left and stepped upper-right */}
          <g id="letter-n" className="wordmark-letter" data-wordmark-letter transform="translate(551, 28)">
            <path
              d="M0 0H80V13H94V100H67V24H27V100H0Z"
              fill="var(--hero-foreground, #080808)"
            />
          </g>

          {/* o — Signature Zuccano red with sharp rectangular counter and stepped corners */}
          <g
            id="letter-o"
            className="wordmark-letter wordmark-letter-o"
            transform="translate(656, 28)"
          >
            <g
              ref={redORef}
              className="wordmark-letter-o-inner"
              data-wordmark-red-o
              onPointerEnter={handleRedOEnter}
              onPointerLeave={handleRedOLeave}
            >
              <path
                fillRule="evenodd"
                clipRule="evenodd"
                d="M14 0H80V13H94V87H80V100H14V87H0V13H14ZM27 24H67V76H27Z"
                fill="var(--brand-red, #FF0000)"
              />
            </g>
          </g>
        </svg>
      </h1>
    </div>
  );
};

export default HeroWordmark;
