import React, { useState } from 'react';
import { AboutHeadlineSvg } from './AboutHeadlineSvg';
import { InterlockingRingsSvg } from './InterlockingRingsSvg';
import './AboutSection.css';

export const AboutSection = ({ ringsInteractive = true }) => {
  const [hoveredRing, setHoveredRing] = useState(null); // 'think' | 'build' | null

  const handleScrollNext = () => {
    if (window.innerWidth >= 960) {
      window.dispatchEvent(new CustomEvent('zuccano:scroll-to-section', { detail: 'products' }));
      return;
    }
    const nextSection = document.getElementById('products-showcase');
    if (nextSection) {
      nextSection.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <section
      id="about"
      className="zuccano-about-section"
      aria-label="About Zuccano — We make useful things."
    >
      {/* Continuous subtle plus-sign background grid */}
      <div className="about-plus-grid" aria-hidden="true" />

      <div className="about-stage">
        {/* Left Region (~58%) */}
        <div className="about-left-col">
          {/* Eyebrow: ■ 02 / ABOUT ZUCCANO */}
         

          {/* Two-line Custom Pixel SVG Headline */}
          <div className="about-headline-wrap" data-about-headline>
            <AboutHeadlineSvg />
          </div>

          {/* Supporting Description with Custom Red Pixel Chevron */}
          <div className="about-desc-row" data-about-desc>
            <span className="about-pixel-chevron" aria-hidden="true">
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
            <p className="about-description-text">
              Zuccano builds digital products around
              <br className="about-desc-br" />
              real problems people face every day.
            </p>
          </div>
        </div>

        {/* Right Region (~42%): Interlocking Pixel Rings + THINK + BUILD */}
        <div className="about-right-col">
          <div className="about-rings-wrap" data-about-rings>
            <InterlockingRingsSvg
              interactive={ringsInteractive}
              onHoverRing={setHoveredRing}
            />
          </div>

          <div className="about-rings-caption" data-about-caption>
            <span className={`caption-token ${hoveredRing === 'think' ? 'is-emphasized' : hoveredRing === 'build' ? 'is-dimmed' : ''}`}>
              THINK
            </span>
            <span className="caption-plus" aria-hidden="true">+</span>
            <span className={`caption-token caption-build ${hoveredRing === 'build' ? 'is-emphasized-red' : hoveredRing === 'think' ? 'is-dimmed' : ''}`}>
              BUILD
            </span>
          </div>
        </div>
      </div>

      {/* Bottom Scroll Control */}
      <div className="about-bottom-bar" data-about-bottom-bar>
        <div aria-hidden="true" />

        <button
          type="button"
          className="about-scroll-btn"
          onClick={handleScrollNext}
          aria-label="Scroll to next section"
        >
          <span>SCROLL</span>
          <span className="about-scroll-arrow" aria-hidden="true">↓</span>
        </button>
      </div>
    </section>
  );
};

export default AboutSection;
