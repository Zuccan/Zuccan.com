import React, { useRef } from 'react';
import { Link } from 'react-router-dom';
import { animate } from 'animejs';
import { FEATURED_PRODUCT } from '../../../data/productConfig';
import { ProductHeadlineSvg } from './ProductHeadlineSvg';
import { ProductScreen } from './ProductScreen';
import './ProductShowcase.css';

/**
 * Large hollow stepped red pixel ring positioned behind the smartphone
 * matching the Section 3 reference (3 detached red squares upper-right,
 * 2 detached red squares lower-left).
 */
export const ProductRedRingSvg = () => (
  <svg
    className="product-bg-ring-svg"
    data-product-bg-ring
    viewBox="0 0 340 280"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    aria-hidden="true"
    shapeRendering="crispEdges"
  >
    {/* Hollow stepped red pixel ring */}
    <path
      fillRule="evenodd"
      clipRule="evenodd"
      d="M84 36H256V50H270V64H284V78H298V202H284V216H270V230H256V244H84V230H70V216H56V202H42V78H56V64H70V50H84ZM112 78H228V92H242V106H256V174H242V188H228V202H112V188H98V174H84V106H98V92H112Z"
      fill="var(--brand-red, #FF0000)"
    />
    {/* 3 detached red squares upper-right */}
    <g data-product-ring-det-tr>
      <rect x="292" y="24" width="14" height="14" fill="var(--brand-red, #FF0000)" />
      <rect x="314" y="6" width="14" height="14" fill="var(--brand-red, #FF0000)" />
      <rect x="308" y="42" width="14" height="14" fill="var(--brand-red, #FF0000)" />
    </g>
    {/* 2 detached red squares lower-left */}
    <g data-product-ring-det-bl>
      <rect x="26" y="232" width="14" height="14" fill="var(--brand-red, #FF0000)" />
      <rect x="10" y="250" width="14" height="14" fill="var(--brand-red, #FF0000)" />
    </g>
  </svg>
);

export const ProductShowcase = ({ interactive = true, showEmbeddedPhone = false }) => {
  const leftBracketRef = useRef(null);
  const rightBracketRef = useRef(null);
  const arrowRef = useRef(null);

  const handleCtaEnter = () => {
    if (leftBracketRef.current) animate(leftBracketRef.current, { translateX: -6, duration: 220, ease: 'out(3)' });
    if (rightBracketRef.current) animate(rightBracketRef.current, { translateX: 6, duration: 220, ease: 'out(3)' });
    if (arrowRef.current) animate(arrowRef.current, { translateX: 3, translateY: -3, duration: 220, ease: 'out(3)' });
  };

  const handleCtaLeave = () => {
    if (leftBracketRef.current) animate(leftBracketRef.current, { translateX: 0, duration: 240, ease: 'out(3)' });
    if (rightBracketRef.current) animate(rightBracketRef.current, { translateX: 0, duration: 240, ease: 'out(3)' });
    if (arrowRef.current) animate(arrowRef.current, { translateX: 0, translateY: 0, duration: 240, ease: 'out(3)' });
  };

  const handleScrollContact = () => {
    if (window.innerWidth >= 960) {
      window.dispatchEvent(new CustomEvent('zuccano:scroll-to-section', { detail: 'contact' }));
      return;
    }
    const contactSection = document.getElementById('contact');
    if (contactSection) {
      contactSection.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <section
      id="products-showcase"
      className="zuccano-product-section"
      aria-label="Our Products — Our first app."
    >
      {/* Continuous subtle plus-sign background grid */}
      <div className="product-plus-grid" aria-hidden="true" />

      <div className="product-stage">
        {/* Left Region: Product Editorial Copy */}
        <div className="product-left-col">
          {/* Eyebrow: ■ 03 / OUR PRODUCTS */}
         

          {/* Custom Pixel SVG Headline: Our first / app. */}
          <div className="product-headline-wrap" data-product-headline>
            <ProductHeadlineSvg />
          </div>

          {/* Supporting Description with Red Pixel Chevron */}
          <div className="product-desc-row" data-product-desc>
            <span className="product-pixel-chevron" aria-hidden="true">
              <svg width="16" height="18" viewBox="0 0 16 18" fill="none" shapeRendering="crispEdges">
                <rect x="0" y="0" width="4" height="3" fill="currentColor" />
                <rect x="4" y="3" width="4" height="3" fill="currentColor" />
                <rect x="8" y="6" width="4" height="3" fill="currentColor" />
                <rect x="12" y="7.5" width="4" height="3" fill="currentColor" />
                <rect x="8" y="9" width="4" height="3" fill="currentColor" />
                <rect x="4" y="12" width="4" height="3" fill="currentColor" />
                <rect x="0" y="15" width="4" height="3" fill="currentColor" />
              </svg>
            </span>
            <p className="product-description-text">{FEATURED_PRODUCT.description}</p>
          </div>

          {/* Bracket CTA: [ Explore app ↗ ] */}
          <div className="product-cta-wrap" data-product-cta>
            <Link
              to={FEATURED_PRODUCT.applicationUrl}
              className="product-explore-cta"
              aria-label="Explore Zuccano app"
              onPointerEnter={handleCtaEnter}
              onPointerLeave={handleCtaLeave}
              onFocus={handleCtaEnter}
              onBlur={handleCtaLeave}
            >
              <span ref={leftBracketRef} className="product-cta-bracket" aria-hidden="true">[</span>
              <span className="product-cta-label">{FEATURED_PRODUCT.ctaLabel}</span>
              <span ref={arrowRef} className="product-cta-arrow" aria-hidden="true">↗</span>
              <span ref={rightBracketRef} className="product-cta-bracket" aria-hidden="true">]</span>
            </Link>
          </div>
        </div>

        {/* Right Region: Red Ring Anchor + Smartphone Anchor (Desktop portal lands right here; Mobile renders embedded phone) */}
        <div className="product-right-col" data-product-right-anchor>
          <div className="product-ring-anchor" data-product-ring-wrap>
            <ProductRedRingSvg />
          </div>

          <div className="product-phone-anchor" data-product-phone-target>
            {showEmbeddedPhone && (
              <div className="smartphone-chassis is-embedded">
                <div className="smartphone-side-btn btn-vol-up" aria-hidden="true" />
                <div className="smartphone-side-btn btn-vol-down" aria-hidden="true" />
                <div className="smartphone-side-btn btn-power" aria-hidden="true" />
                <div className="smartphone-bezel">
                  <div className="smartphone-screen-clip">
                    <ProductScreen interactive={interactive} chromeProgress={1} />
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Bottom Scroll Control */}
      <div className="product-bottom-bar" data-product-bottom-bar>
        <div aria-hidden="true" />

        <button
          type="button"
          className="product-back-top-btn"
          onClick={handleScrollContact}
          aria-label="Scroll to Contact section"
        >
          <span>SCROLL</span>
          <span aria-hidden="true">↓</span>
        </button>
      </div>
    </section>
  );
};

export default ProductShowcase;
