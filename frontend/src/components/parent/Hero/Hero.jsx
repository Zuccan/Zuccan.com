import React, { useEffect, useRef, useState, useCallback } from 'react';
import { createTimeline, stagger } from 'animejs';
import { HeroWordmark } from './HeroWordmark';
import { HeroDescription } from './HeroDescription';
import { ExploreProductsLink } from './ExploreProductsLink';
import { PixelGate } from './PixelGate';
import { AdaptivePixelField } from './AdaptivePixelField/AdaptivePixelField';
import './Hero.css';

export const Hero = () => {
  const heroRef = useRef(null);
  const [gateConfig, setGateConfig] = useState({
    showCornerSteps: true,
    cornerStepSize: 32,
  });

  const [isMobileViewport, setIsMobileViewport] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth < 768 : false
  );

  // Listen for live viewport width changes (mobile < 768px disables non-gate animations)
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const onResize = () => setIsMobileViewport(window.innerWidth < 768);
    window.addEventListener('resize', onResize, { passive: true });
    return () => window.removeEventListener('resize', onResize);
  }, []);

  const handleBudgetChange = useCallback((budget) => {
    setGateConfig((prev) => {
      if (
        prev.showCornerSteps === budget.showCornerSteps &&
        prev.cornerStepSize === budget.cornerStepSize
      ) {
        return prev;
      }
      return {
        showCornerSteps: budget.showCornerSteps,
        cornerStepSize: budget.cornerStepSize,
      };
    });
  }, []);

  // Coordinated hero entrance timeline powered by Anime.js (desktop/tablet only; mobile keeps only Pixel Gate scroll motion)
  useEffect(() => {
    if (!heroRef.current) return;
    if (isMobileViewport) return;
    const root = heroRef.current;

    const gateTR = root.querySelector('[data-pixel-gate-enter="tr"]');
    const gateBL = root.querySelector('[data-pixel-gate-enter="bl"]');
    const letters = root.querySelectorAll('[data-wordmark-letter]');
    const redO = root.querySelector('[data-wordmark-red-o]');
    const descChars = root.querySelectorAll('[data-desc-char]');
    const leftBracket = root.querySelector('[data-cta-bracket-left]');
    const rightBracket = root.querySelector('[data-cta-bracket-right]');
    const ctaWrap = root.querySelector('[data-hero-cta]');
    const footerBar = root.querySelector('[data-hero-footer-bar]');

    const tl = createTimeline({
      defaults: {
        ease: 'out(4)',
      },
    });

    // 1. Pixel Gate vertical entrance (no rotation, no distortion, clipped inside gate containers)
    if (gateTR) {
      tl.add(
        gateTR,
        {
          translateY: ['-105%', '0%'],
          duration: 620,
        },
        100
      );
    }

    if (gateBL) {
      tl.add(
        gateBL,
        {
          translateY: ['105%', '0%'],
          duration: 620,
        },
        100
      );
    }

    // 2. Custom SVG Wordmark letter-by-letter pixel reveal
    if (letters.length) {
      tl.add(
        letters,
        {
          opacity: [0, 1],
          duration: 380,
          delay: stagger(55),
          ease: 'out(3)',
        },
        200
      );
    }

    if (redO) {
      tl.add(
        redO,
        {
          scale: [0.84, 1],
          opacity: [0, 1],
          duration: 420,
          ease: 'out(3)',
        },
        520
      );
    }

    // 3. Description one-time typing-style reveal
    if (descChars.length) {
      tl.add(
        descChars,
        {
          opacity: [0, 1],
          duration: 40,
          delay: stagger(18),
          ease: 'linear',
        },
        560
      );
    }

    // 4. CTA brackets and arrow settle
    if (ctaWrap) {
      tl.add(
        ctaWrap,
        {
          opacity: [0, 1],
          duration: 340,
          ease: 'out(3)',
        },
        800
      );
    }

    if (leftBracket && rightBracket) {
      tl.add(
        leftBracket,
        {
          translateX: [-14, 0],
          duration: 380,
          ease: 'out(3)',
        },
        800
      );
      tl.add(
        rightBracket,
        {
          translateX: [14, 0],
          duration: 380,
          ease: 'out(3)',
        },
        800
      );
    }

    // 5. Bottom indicators appear
    if (footerBar) {
      tl.add(
        footerBar,
        {
          opacity: [0, 1],
          duration: 320,
          ease: 'out(3)',
        },
        980
      );
    }

    return () => {
      if (tl && typeof tl.pause === 'function') {
        tl.pause();
      }
    };
  }, [isMobileViewport]);

  const handleScrollDown = () => {
    if (window.innerWidth >= 960) {
      window.dispatchEvent(new CustomEvent('zuccano:scroll-to-section', { detail: 'company' }));
      return;
    }
    const nextSection = document.getElementById('about');
    if (nextSection) {
      nextSection.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <section
      ref={heroRef}
      className="zuccano-hero-root"
      aria-label="Zuccano Hero"
    >
      {/* Responsive Adaptive Pixel Universe Background */}
      <AdaptivePixelField
        heroRef={heroRef}
        reducedMotion={isMobileViewport}
        onBudgetChange={handleBudgetChange}
      />

      {/* Signature Pixel Gate Corner Motion System (kept active on both desktop & phone) */}
      <PixelGate
        heroRef={heroRef}
        stepSize={gateConfig.cornerStepSize}
        visible={gateConfig.showCornerSteps}
        reducedMotion={false}
      />

      {/* Unified Centered Editorial Composition */}
      <div className="hero-stage">
        <HeroWordmark reducedMotion={isMobileViewport} />
        <HeroDescription />
        <ExploreProductsLink reducedMotion={isMobileViewport} />
      </div>

      {/* Bottom Scroll Control */}
      <div className="hero-bottom-bar" data-hero-footer-bar>
        <div aria-hidden="true" />

        <button
          type="button"
          className="hero-scroll-btn"
          onClick={handleScrollDown}
          aria-label="Scroll to next section"
        >
          <span className="hero-mouse-icon" aria-hidden="true">
            <svg width="20" height="30" viewBox="0 0 20 30" fill="none">
              <rect
                x="1"
                y="1"
                width="18"
                height="28"
                rx="9"
                stroke="currentColor"
                strokeWidth="1.6"
              />
              <rect
                x="9"
                y="7"
                width="2"
                height="6"
                rx="1"
                fill="currentColor"
              />
            </svg>
          </span>
          <span className="hero-scroll-text">SCROLL</span>
        </button>
      </div>
    </section>
  );
};

export default Hero;
