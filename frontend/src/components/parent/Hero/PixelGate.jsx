import React, { useEffect, useRef } from 'react';
import { createAnimatable } from 'animejs';
import { PixelStep } from './AdaptivePixelField/PixelPrimitives';

/**
 * Exact normalized hero scroll progress -> retraction factor [0..1] mapping:
 *  - 0%  -> 0%   (0.00)
 *  - 5%  -> 25%  (0.25)
 *  - 10% -> 60%  (0.60)
 *  - 15% -> 85%  (0.85)
 *  - 20% -> 100% (1.00 — completely retracted outside clipped hero boundary)
 */
const RETRACT_STOPS = [
  [0.0, 0.0],
  [0.05, 0.25],
  [0.1, 0.6],
  [0.15, 0.85],
  [0.2, 1.0],
];

export function computeGateRetraction(scrollProgress) {
  if (scrollProgress <= 0) return 0;
  if (scrollProgress >= 0.2) return 1;

  for (let i = 0; i < RETRACT_STOPS.length - 1; i++) {
    const [p0, r0] = RETRACT_STOPS[i];
    const [p1, r1] = RETRACT_STOPS[i + 1];
    if (scrollProgress >= p0 && scrollProgress <= p1) {
      const localT = (scrollProgress - p0) / (p1 - p0);
      return r0 + (r1 - r0) * localT;
    }
  }
  return 1;
}

/**
 * Signature Pixel Gate System with strict transform separation:
 *
 *   UpperGateClippingContainer (overflow: hidden, anchored below navbar)
 *     └── ScrollWrapper        (exclusively controlled by Anime.js scroll animatable)
 *          └── EntranceWrapper (exclusively controlled by Anime.js entrance timeline)
 *               └── UpperGateSVG
 *
 *   LowerGateClippingContainer (overflow: hidden, anchored to hero bottom)
 *     └── ScrollWrapper        (exclusively controlled by Anime.js scroll animatable)
 *          └── EntranceWrapper (exclusively controlled by Anime.js entrance timeline)
 *               └── LowerGateSVG
 */
export const PixelGate = ({ heroRef, stepSize = 32, visible = true, reducedMotion = false }) => {
  const trClipRef = useRef(null);
  const blClipRef = useRef(null);
  const trScrollRef = useRef(null);
  const blScrollRef = useRef(null);

  useEffect(() => {
    if (!visible) return;
    const heroEl = heroRef?.current;
    const trEl = trScrollRef.current;
    const blEl = blScrollRef.current;
    const trClipEl = trClipRef.current;
    const blClipEl = blClipRef.current;
    if (!heroEl || !trEl || !blEl || !trClipEl || !blClipEl) return;

    // Single persistent Anime.js animatable controller per gate (no new animation per scroll event)
    const trAnim = reducedMotion
      ? null
      : createAnimatable(trEl, {
          translateY: { duration: 85, unit: 'px', ease: 'out(2)' },
        });
    const blAnim = reducedMotion
      ? null
      : createAnimatable(blEl, {
          translateY: { duration: 85, unit: 'px', ease: 'out(2)' },
        });

    const CLEARANCE_PX = 24;
    let trHeight = trClipEl.getBoundingClientRect().height || stepSize * 5;
    let blHeight = blClipEl.getBoundingClientRect().height || stepSize * 5.8;
    let rafId = null;

    const measureGateHeights = () => {
      const trRect = trClipEl.getBoundingClientRect();
      const blRect = blClipEl.getBoundingClientRect();
      if (trRect.height > 0) trHeight = trRect.height;
      if (blRect.height > 0) blHeight = blRect.height;
    };

    const syncGatesToScroll = (immediate = false) => {
      rafId = null;
      const heroRect = heroEl.getBoundingClientRect();
      const heroHeight = heroRect.height || window.innerHeight || 1;
      const scrollProgress = Math.max(0, Math.min(1, -heroRect.top / heroHeight));
      const retract = computeGateRetraction(scrollProgress);

      // Upper-right retracts strictly vertically UPWARD past hero upper boundary
      const trTargetY = -(retract * (trHeight + CLEARANCE_PX));
      // Lower-left retracts strictly vertically DOWNWARD past hero lower boundary
      // (faster than document scroll-up so it visibly sinks into the lower hero edge)
      const blTargetY = retract * (blHeight + CLEARANCE_PX);

      if (reducedMotion || !trAnim || !blAnim) {
        trEl.style.transform = `translate3d(0px, ${trTargetY}px, 0px)`;
        blEl.style.transform = `translate3d(0px, ${blTargetY}px, 0px)`;
      } else if (immediate) {
        trAnim.translateY(trTargetY, 0);
        blAnim.translateY(blTargetY, 0);
      } else {
        trAnim.translateY(trTargetY);
        blAnim.translateY(blTargetY);
      }
    };

    const scheduleSync = () => {
      if (!rafId) {
        rafId = requestAnimationFrame(() => syncGatesToScroll(false));
      }
    };

    const handleResize = () => {
      measureGateHeights();
      syncGatesToScroll(true);
    };

    const resizeObserver = new ResizeObserver(handleResize);
    resizeObserver.observe(heroEl);
    resizeObserver.observe(trClipEl);
    resizeObserver.observe(blClipEl);

    // Initial sync (handles reloads while already scrolled)
    measureGateHeights();
    syncGatesToScroll(true);

    window.addEventListener('scroll', scheduleSync, { passive: true });
    window.addEventListener('resize', handleResize, { passive: true });

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      window.removeEventListener('scroll', scheduleSync);
      window.removeEventListener('resize', handleResize);
      if (trAnim && typeof trAnim.revert === 'function') trAnim.revert();
      if (blAnim && typeof blAnim.revert === 'function') blAnim.revert();
    };
  }, [heroRef, visible, reducedMotion, stepSize]);

  if (!visible) return null;

  return (
    <div className="pixel-gate-layer" aria-hidden="true">
      {/* Upper-Right Gate Clipping Container (flush below navbar) */}
      <div ref={trClipRef} className="pixel-gate-clip pixel-gate-clip-tr">
        <div
          ref={trScrollRef}
          className="pixel-gate-scroll-wrap"
          data-pixel-gate-scroll="tr"
        >
          <div className="pixel-gate-enter-wrap" data-pixel-gate-enter="tr">
            <PixelStep corner="top-right" stepSize={stepSize} />
          </div>
        </div>
      </div>

      {/* Lower-Left Gate Clipping Container (flush at hero bottom boundary) */}
      <div ref={blClipRef} className="pixel-gate-clip pixel-gate-clip-bl">
        <div
          ref={blScrollRef}
          className="pixel-gate-scroll-wrap"
          data-pixel-gate-scroll="bl"
        >
          <div className="pixel-gate-enter-wrap" data-pixel-gate-enter="bl">
            <PixelStep corner="bottom-left" stepSize={stepSize} />
          </div>
        </div>
      </div>
    </div>
  );
};

export default PixelGate;
