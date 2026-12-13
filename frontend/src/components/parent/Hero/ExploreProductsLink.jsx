import React, { useRef } from 'react';
import { Link } from 'react-router-dom';
import { animate } from 'animejs';

export const ExploreProductsLink = ({ reducedMotion = false }) => {
  const leftBracketRef = useRef(null);
  const rightBracketRef = useRef(null);
  const arrowRef = useRef(null);

  const handleActivate = () => {
    if (reducedMotion) return;
    if (leftBracketRef.current) {
      animate(leftBracketRef.current, {
        translateX: -8,
        duration: 240,
        ease: 'out(3)',
      });
    }
    if (rightBracketRef.current) {
      animate(rightBracketRef.current, {
        translateX: 8,
        duration: 240,
        ease: 'out(3)',
      });
    }
    if (arrowRef.current) {
      animate(arrowRef.current, {
        translateX: 4,
        translateY: -4,
        duration: 240,
        ease: 'out(3)',
      });
    }
  };

  const handleDeactivate = () => {
    if (reducedMotion) return;
    if (leftBracketRef.current) {
      animate(leftBracketRef.current, {
        translateX: 0,
        duration: 260,
        ease: 'out(3)',
      });
    }
    if (rightBracketRef.current) {
      animate(rightBracketRef.current, {
        translateX: 0,
        duration: 260,
        ease: 'out(3)',
      });
    }
    if (arrowRef.current) {
      animate(arrowRef.current, {
        translateX: 0,
        translateY: 0,
        duration: 260,
        ease: 'out(3)',
      });
    }
  };

  return (
    <div className="hero-cta-wrap" data-hero-cta>
      <Link
        to="/products"
        className="hero-explore-cta"
        aria-label="Explore Zuccano products"
        onPointerEnter={handleActivate}
        onPointerLeave={handleDeactivate}
        onFocus={handleActivate}
        onBlur={handleDeactivate}
      >
        {/* Tall crisp red square opening bracket */}
        <span
          ref={leftBracketRef}
          className="cta-bracket cta-bracket-left"
          data-cta-bracket-left
          aria-hidden="true"
        >
          <svg viewBox="0 0 14 44" fill="none" shapeRendering="crispEdges">
            <path d="M14 0H0V44H14V40.5H3.5V3.5H14V0Z" fill="currentColor" />
          </svg>
        </span>

        <span className="cta-label">Explore products</span>

        {/* Crisp bold diagonal arrow */}
        <span ref={arrowRef} className="cta-arrow" aria-hidden="true">
          <svg viewBox="0 0 20 20" fill="none">
            <path
              d="M4.5 15.5L15.5 4.5M15.5 4.5H6.5M15.5 4.5V13.5"
              stroke="currentColor"
              strokeWidth="2.4"
              strokeLinecap="square"
              strokeLinejoin="miter"
            />
          </svg>
        </span>

        {/* Tall crisp red square closing bracket */}
        <span
          ref={rightBracketRef}
          className="cta-bracket cta-bracket-right"
          data-cta-bracket-right
          aria-hidden="true"
        >
          <svg viewBox="0 0 14 44" fill="none" shapeRendering="crispEdges">
            <path d="M0 0H14V44H0V40.5H10.5V3.5H0V0Z" fill="currentColor" />
          </svg>
        </span>
      </Link>
    </div>
  );
};

export default ExploreProductsLink;
