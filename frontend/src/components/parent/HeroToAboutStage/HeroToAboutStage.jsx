import React, { useEffect, useRef, useState, useCallback } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Hero } from '../Hero/Hero';
import { AboutSection } from '../AboutSection/AboutSection';
import { ProductShowcase } from '../ProductPortalSection/ProductShowcase';
import { ProductScreen } from '../ProductPortalSection/ProductScreen';
import { ContactSection } from '../ContactSection/ContactSection';
import {
  PRODUCT_HEADLINE_CELLS,
  PRODUCT_HEADLINE_VIEWBOX,
} from '../ProductPortalSection/ProductHeadlineSvg';
import { buildGravityParticles, drawGravityFrame } from './PixelGravityCanvas';
import {
  buildPhase4Geometry,
  drawPhase34Frame,
  drawLoopFrame,
} from './Phase4PixelEngine';
import './HeroToAboutStage.css';

gsap.registerPlugin(ScrollTrigger);

// Canonical master scroll milestones (desktop >= 960px)
export const MASTER_TARGETS = {
  hero: 0.0,
  company: 0.24,
  products: 0.565,
  contact: 0.82,
};

function clamp01(v) {
  return v < 0 ? 0 : v > 1 ? 1 : v;
}

function remap(v, a, b) {
  return clamp01((v - a) / (b - a));
}

function easeOutCubic(t) {
  return 1 - Math.pow(1 - t, 3);
}

function easeInOutCubic(t) {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

function lerp(a, b, t) {
  return a + (b - a) * t;
}

/**
 * Exact stepped pixel polygon matching the inner hollow opening of the 15x15 red ring
 * (centered at cx, cy with outer ring size `ringSize`).
 */
function buildInnerPortalPolygon(cx, cy, ringSize) {
  const s = ringSize / 150;
  const x0 = cx - ringSize / 2;
  const y0 = cy - ringSize / 2;
  const pts = [
    [50, 30], [100, 30], [100, 40], [110, 40], [110, 50], [120, 50],
    [120, 100], [110, 100], [110, 110], [100, 110], [100, 120], [50, 120],
    [50, 110], [40, 110], [40, 100], [30, 100], [30, 50], [40, 50], [40, 40], [50, 40],
  ];
  return `polygon(${pts.map(([px, py]) => `${Math.round(x0 + px * s)}px ${Math.round(y0 + py * s)}px`).join(', ')})`;
}

/**
 * Unified 4-Section Infinite-Loop Master Scroll Experience:
 *   01 Hero -> Controlled Pixel Gravity -> 02 About (We make useful things.)
 *   -> Infinite Pixel Portal -> Fullscreen App -> Cinematic Smartphone Pullback -> 03 Product (Our first app.)
 *   -> Smartphone Pixel Deconstruction -> 04 Contact (ZUCCANO + hello@zuccano.com)
 *   -> Seamless Contact-to-Hero Infinite Loop -> Invisible Reset -> 01 Hero
 */
export const HeroToAboutStage = () => {
  const trackRef = useRef(null);
  const stickyRef = useRef(null);
  const canvasRef = useRef(null);
  const morphRedORef = useRef(null);
  const portalAppLayerRef = useRef(null);
  const phoneShellRef = useRef(null);
  const phoneBezelRef = useRef(null);
  const phoneScreenClipRef = useRef(null);
  const phoneButtonsRef = useRef(null);

  const [ringsInteractive, setRingsInteractive] = useState(false);
  const [productInteractive, setProductInteractive] = useState(false);
  const [contactInteractive, setContactInteractive] = useState(false);
  const [phoneChromeProgress, setPhoneChromeProgress] = useState(0);
  const [isMobileStack, setIsMobileStack] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth < 960 : false
  );

  useEffect(() => {
    const onResizeMode = () => setIsMobileStack(window.innerWidth < 960);
    window.addEventListener('resize', onResizeMode, { passive: true });
    return () => window.removeEventListener('resize', onResizeMode);
  }, []);

  /**
   * Clicking "SCROLL TO RESTART" animates smoothly through the Contact->Hero loop
   * (interruptible by user wheel/touch), then lands seamlessly at Hero 0.
   */
  const handleRestartLoop = useCallback(() => {
    const trackEl = trackRef.current;
    if (!trackEl || window.innerWidth < 960) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    const scrollSpan = trackEl.offsetHeight - window.innerHeight;
    const targetY = trackEl.offsetTop + Math.round(scrollSpan * 0.996);
    const lenis = window.__zuccanoLenis;

    if (lenis && typeof lenis.scrollTo === 'function') {
      lenis.scrollTo(targetY, {
        duration: 1.65,
        easing: (x) => (x < 0.5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2),
      });
    } else {
      window.scrollTo({ top: targetY, behavior: 'smooth' });
    }
  }, []);

  useEffect(() => {
    const trackEl = trackRef.current;
    const stickyEl = stickyRef.current;
    const canvasEl = canvasRef.current;
    const morphEl = morphRedORef.current;
    const portalLayerEl = portalAppLayerRef.current;
    const phoneShellEl = phoneShellRef.current;
    const phoneBezelEl = phoneBezelRef.current;
    const phoneClipEl = phoneScreenClipRef.current;
    const phoneBtnsEl = phoneButtonsRef.current;

    if (!trackEl || !stickyEl || !canvasEl || !morphEl || !portalLayerEl || !phoneShellEl) return;

    if (isMobileStack || window.innerWidth < 960) {
      setRingsInteractive(false);
      setProductInteractive(true);
      setContactInteractive(false);
      setPhoneChromeProgress(1);

      // Clear any desktop inline styles if user resized from desktop to mobile
      const clearSelectors = [
        '.stage-hero-layer', '.stage-about-layer', '.stage-product-layer', '.stage-contact-layer',
        '.hero-wordmark-wrap', '[data-hero-description]', '[data-hero-cta]', '[data-hero-footer-bar]',
        '[data-wordmark-letter]', '#letter-o', '.pixel-gate-layer',
        '[data-about-headline]', '[data-about-desc]', '[data-about-caption]', '[data-about-bottom-bar]',
        '[data-ring-neutral]', '[data-ring-red]', '.ring-detached-neutral', '.ring-detached-red',
        '[data-product-headline]', '[data-product-desc]', '[data-product-cta]', '[data-product-bottom-bar]', '[data-product-ring-wrap]',
        '[data-contact-wordmark-neutral]', '[data-contact-wordmark-red-o]', '[data-contact-wordmark-detached]',
        '[data-contact-email-wrap]', '[data-contact-underline]', '[data-contact-socials]', '[data-contact-bottom-bar]',
      ];
      clearSelectors.forEach((sel) => {
        stickyEl.querySelectorAll(sel).forEach((el) => {
          el.style.opacity = '';
          el.style.visibility = '';
          el.style.transform = '';
          el.style.clipPath = '';
          el.style.pointerEvents = '';
        });
      });
      const heroField = stickyEl.querySelector('.adaptive-pixel-field');
      if (heroField) heroField.classList.remove('is-disassembled');
      return;
    }

    const ctx = canvasEl.getContext('2d');
    if (!ctx) return;

    let geometry = { particles: [], redOSrc: null, redODst: null };
    let portalData = {
      aboutPixels: [],
      productHeadlinePixels: [],
      phoneDst: null,
    };
    let phase4Data = {
      ringSrc: null,
      contactRedODst: null,
      heroRedODst: null,
      s3ToS4Particles: [],
      loopWordmarkParticles: [],
      loopDecorParticles: [],
    };

    let currentMasterT = 0;
    let lastRingsInteractive = false;
    let lastProductInteractive = false;
    let lastContactInteractive = false;
    let lastActiveNav = 'hero';
    let lastChromeBucket = -1;
    let lastLoopResetAt = 0;

    const getThemeColors = () => {
      const style = getComputedStyle(document.documentElement);
      return {
        fg: style.getPropertyValue('--hero-foreground').trim() || '#080808',
        accent: style.getPropertyValue('--brand-red').trim() || style.getPropertyValue('--hero-accent').trim() || '#FF0000',
      };
    };

    const buildPortalGeometry = () => {
      const stageRect = stickyEl.getBoundingClientRect();
      const phoneAnchor = stickyEl.querySelector('[data-product-phone-target]');
      const prodHlSvg = stickyEl.querySelector('[data-product-headline-svg]');

      const phoneDst = phoneAnchor
        ? (() => {
            const r = phoneAnchor.getBoundingClientRect();
            return {
              left: r.left - stageRect.left,
              top: r.top - stageRect.top,
              width: r.width,
              height: r.height,
            };
          })()
        : null;

      const centerX = stageRect.width / 2;
      const centerY = stageRect.height / 2;
      const aboutPixels = geometry.particles.map((pt, idx) => ({
        sx: pt.dx,
        sy: pt.dy,
        size: pt.dstSize,
        colorType: pt.colorType,
        dx: centerX + ((idx % 7) - 3) * 14,
        dy: centerY + (((idx * 3) % 7) - 3) * 14,
        t0: 0.1 + (idx % 12) * 0.008,
        t1: 0.25 + (idx % 8) * 0.008,
      }));

      const productHeadlinePixels = [];
      if (prodHlSvg) {
        const hr = prodHlSvg.getBoundingClientRect();
        const hlLeft = hr.left - stageRect.left;
        const hlTop = hr.top - stageRect.top;
        const sx = hr.width / PRODUCT_HEADLINE_VIEWBOX.width;
        const sy = hr.height / PRODUCT_HEADLINE_VIEWBOX.height;

        PRODUCT_HEADLINE_CELLS.forEach((cell, idx) => {
          const normX = clamp01(cell.x / PRODUCT_HEADLINE_VIEWBOX.width);
          const isLine2 = cell.key.startsWith('p2');
          const dx = hlLeft + cell.x * sx;
          const dy = hlTop + cell.y * sy;
          const ox = dx - 40 - ((idx * 13) % 50);
          const oy = dy + 28 + ((idx * 17) % 36);
          productHeadlinePixels.push({
            sx: ox,
            sy: oy,
            dx,
            dy,
            size: Math.max(5, Math.ceil(cell.w * sx)),
            colorType: cell.isAccent ? 'accent' : 'fg',
            t0: cell.isAccent ? 0.84 : (isLine2 ? 0.78 : 0.74) + normX * 0.05,
            t1: cell.isAccent ? 0.9 : (isLine2 ? 0.88 : 0.84) + normX * 0.04,
          });
        });
      }

      portalData = { aboutPixels, productHeadlinePixels, phoneDst };
      phase4Data = buildPhase4Geometry(stickyEl, phoneDst);
    };

    const resizeAll = () => {
      const rect = stickyEl.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvasEl.width = Math.round(rect.width * dpr);
      canvasEl.height = Math.round(rect.height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      geometry = buildGravityParticles(stickyEl);
      buildPortalGeometry();
      renderMaster(currentMasterT);
    };

    const renderMaster = (t) => {
      currentMasterT = t;
      const rect = stickyEl.getBoundingClientRect();
      const vw = rect.width;
      const vh = rect.height;
      const colors = getThemeColors();

      // Master 4-section + infinite loop timeline split:
      //  [0.000 .. 0.220] -> Phase 1->2 (p12 = 0..1)
      //  [0.220 .. 0.260] -> Section 2 settled plateau
      //  [0.260 .. 0.540] -> Phase 2->3 Infinite Pixel Portal (p23 = 0..1)
      //  [0.540 .. 0.590] -> Section 3 settled plateau
      //  [0.590 .. 0.790] -> Phase 3->4 Smartphone Deconstruction & Contact Reveal (p34 = 0..1)
      //  [0.790 .. 0.850] -> Section 4 Contact settled reading plateau
      //  [0.850 .. 0.994] -> Phase 4->1 Contact-to-Hero Infinite Loop (pLoop = 0..1)
      //  [>= 0.994]       -> Invisible Boundary Reset to 0.000
      const p12 = remap(t, 0.0, 0.22);
      const p23 = remap(t, 0.26, 0.54);
      const p34 = remap(t, 0.59, 0.79);
      const pLoop = remap(t, 0.85, 0.994);

      const inPhase23 = p23 > 0 && p34 <= 0 && pLoop <= 0;
      const inPhase34 = p34 > 0 && pLoop <= 0;
      const inLoop = pLoop > 0;

      const heroLayer = stickyEl.querySelector('.stage-hero-layer');
      const aboutLayer = stickyEl.querySelector('.stage-about-layer');
      const productLayer = stickyEl.querySelector('.stage-product-layer');
      const contactLayer = stickyEl.querySelector('.stage-contact-layer');

      const wordmarkWrap = stickyEl.querySelector('.hero-wordmark-wrap');
      const heroDesc = stickyEl.querySelector('[data-hero-description]');
      const heroCta = stickyEl.querySelector('[data-hero-cta]');
      const heroBottom = stickyEl.querySelector('[data-hero-footer-bar]');
      const heroField = stickyEl.querySelector('.adaptive-pixel-field');
      const heroGates = stickyEl.querySelector('.pixel-gate-layer');
      const heroRedO = stickyEl.querySelector('#letter-o');
      const heroOtherLetters = stickyEl.querySelectorAll('[data-wordmark-letter]');

      const aboutEyebrow = stickyEl.querySelector('[data-about-eyebrow]');
      const aboutHeadline = stickyEl.querySelector('[data-about-headline]');
      const aboutDesc = stickyEl.querySelector('[data-about-desc]');
      const aboutCaption = stickyEl.querySelector('[data-about-caption]');
      const aboutBottom = stickyEl.querySelector('[data-about-bottom-bar]');
      const aboutNeutralRing = stickyEl.querySelector('[data-ring-neutral]');
      const aboutNeutralDet = stickyEl.querySelector('.ring-detached-neutral');
      const aboutRedRing = stickyEl.querySelector('[data-ring-red]');
      const aboutRedDet = stickyEl.querySelector('.ring-detached-red');

      const prodEyebrow = stickyEl.querySelector('[data-product-eyebrow]');
      const prodHeadline = stickyEl.querySelector('[data-product-headline]');
      const prodDesc = stickyEl.querySelector('[data-product-desc]');
      const prodCta = stickyEl.querySelector('[data-product-cta]');
      const prodBottom = stickyEl.querySelector('[data-product-bottom-bar]');
      const prodRingWrap = stickyEl.querySelector('[data-product-ring-wrap]');
      const prodRingDetTr = stickyEl.querySelector('[data-product-ring-det-tr]');
      const prodRingDetBl = stickyEl.querySelector('[data-product-ring-det-bl]');

      const contactEyebrow = stickyEl.querySelector('[data-contact-eyebrow]');
      const contactWmNeutral = stickyEl.querySelector('[data-contact-wordmark-neutral]');
      const contactWmRedO = stickyEl.querySelector('[data-contact-wordmark-red-o]');
      const contactWmDet = stickyEl.querySelector('[data-contact-wordmark-detached]');
      const contactEmailWrap = stickyEl.querySelector('[data-contact-email-wrap]');
      const contactUnderline = stickyEl.querySelector('[data-contact-underline]');
      const contactSocials = stickyEl.querySelector('[data-contact-socials]');
      const contactBottom = stickyEl.querySelector('[data-contact-bottom-bar]');
      const contactRestartArrow = stickyEl.querySelector('[data-contact-restart-arrow]');

      // ═══════════════════════════════════════════════════════
      // 1. HERO LAYER (Phase 1->2 Exit OR Loop Stage 5-7 Restoration)
      // ═══════════════════════════════════════════════════════
      if (!inLoop) {
        const s1 = remap(p12, 0.0, 0.12);
        if (wordmarkWrap) wordmarkWrap.style.transform = `scale(${1 - s1 * 0.03})`;
        const ctaFade = 1 - remap(p12, 0.02, 0.14);
        if (heroCta) {
          heroCta.style.opacity = String(ctaFade);
          heroCta.style.transform = `translate3d(0, ${(1 - ctaFade) * 14}px, 0)`;
        }
        if (heroDesc) heroDesc.style.opacity = String(1 - remap(p12, 0.04, 0.16));
        if (heroBottom) heroBottom.style.opacity = String(1 - remap(p12, 0.02, 0.14));

        const gateRetract = remap(p12, 0.0, 0.2);
        if (heroGates) {
          const trScroll = heroGates.querySelector('[data-pixel-gate-scroll="tr"]');
          const blScroll = heroGates.querySelector('[data-pixel-gate-scroll="bl"]');
          if (trScroll) trScroll.style.transform = `translate3d(0, ${-gateRetract * 115}%, 0)`;
          if (blScroll) blScroll.style.transform = `translate3d(0, ${gateRetract * 115}%, 0)`;
          heroGates.style.visibility = p12 >= 0.22 ? 'hidden' : 'visible';
        }
        if (heroField) heroField.classList.toggle('is-disassembled', p12 >= 0.12);
        heroOtherLetters.forEach((el) => {
          el.style.visibility = p12 >= 0.23 ? 'hidden' : 'visible';
        });
        if (heroRedO) heroRedO.style.visibility = p12 >= 0.2 ? 'hidden' : 'visible';

        if (heroLayer) {
          heroLayer.style.opacity = '1';
          heroLayer.style.pointerEvents = p12 < 0.2 ? 'auto' : 'none';
          heroLayer.style.visibility = p12 >= 0.9 ? 'hidden' : 'visible';
          heroLayer.style.zIndex = '10';
        }
      } else {
        // LOOP STAGES 5-7 (pLoop 0.60..1.00): Restore the REAL Hero directly to exact t=0 state!
        const showHeroLoop = pLoop >= 0.6;
        if (heroLayer) {
          heroLayer.style.visibility = showHeroLoop ? 'visible' : 'hidden';
          heroLayer.style.opacity = '1';
          heroLayer.style.pointerEvents = pLoop >= 0.95 ? 'auto' : 'none';
          heroLayer.style.zIndex = '26';
        }

        if (wordmarkWrap) wordmarkWrap.style.transform = 'scale(1)';

        // Hero wordmark hands off seamlessly from Canvas ZUCCAN->Zuccan at pLoop >= 0.76
        heroOtherLetters.forEach((el) => {
          el.style.visibility = pLoop >= 0.76 ? 'visible' : 'hidden';
        });
        // Red 'o' hands off seamlessly from morphRedORef at pLoop >= 0.76
        if (heroRedO) heroRedO.style.visibility = pLoop >= 0.76 ? 'visible' : 'hidden';

        // Adaptive Pixel Universe motifs restore as migrating foreground pixels arrive (0.72..0.86)
        if (heroField) heroField.classList.toggle('is-disassembled', pLoop < 0.74);

        // Corner stepped pixel gates smoothly return to exact resting 0% (0.64..0.88)
        const gateReturn = 1 - easeOutCubic(remap(pLoop, 0.64, 0.88));
        if (heroGates) {
          const trScroll = heroGates.querySelector('[data-pixel-gate-scroll="tr"]');
          const blScroll = heroGates.querySelector('[data-pixel-gate-scroll="bl"]');
          if (trScroll) trScroll.style.transform = `translate3d(0, ${-gateReturn * 115}%, 0)`;
          if (blScroll) blScroll.style.transform = `translate3d(0, ${gateReturn * 115}%, 0)`;
          heroGates.style.visibility = pLoop >= 0.64 ? 'visible' : 'hidden';
        }

        // Loop Stage 6 (0.78..0.95): Hero supporting content restores to exact resting values
        const descIn = easeOutCubic(remap(pLoop, 0.78, 0.9));
        const ctaIn = easeOutCubic(remap(pLoop, 0.82, 0.93));
        const barIn = easeOutCubic(remap(pLoop, 0.85, 0.95));
        if (heroDesc) heroDesc.style.opacity = String(descIn);
        if (heroCta) {
          heroCta.style.opacity = String(ctaIn);
          heroCta.style.transform = `translate3d(0, ${(1 - ctaIn) * 10}px, 0)`;
        }
        if (heroBottom) heroBottom.style.opacity = String(barIn);
      }

      // ═══════════════════════════════════════════════════════
      // 2. ABOUT LAYER (Section 2)
      // ═══════════════════════════════════════════════════════
      const showAboutLayer = p12 >= 0.65 && p23 < 0.52 && !inPhase34 && !inLoop;
      if (aboutLayer) {
        aboutLayer.style.opacity = showAboutLayer ? '1' : '0';
        aboutLayer.style.visibility = showAboutLayer ? 'visible' : 'hidden';
        aboutLayer.style.pointerEvents = p12 >= 0.92 && p23 < 0.02 && !inPhase34 && !inLoop ? 'auto' : 'none';
      }

      const aboutExit = 1 - remap(p23, 0.08, 0.2);
      const setAboutEl = (el, t0, t1, yDist = 12) => {
        if (!el) return;
        const enter = easeOutCubic(remap(p12, t0, t1));
        el.style.opacity = String(enter * aboutExit);
        el.style.transform = `translate3d(0, ${(1 - enter) * yDist}px, 0)`;
      };
      setAboutEl(aboutEyebrow, 0.75, 0.84, 10);
      setAboutEl(aboutDesc, 0.79, 0.89, 12);
      setAboutEl(aboutCaption, 0.83, 0.92, 10);
      setAboutEl(aboutBottom, 0.86, 0.95, 8);

      if (aboutHeadline) {
        aboutHeadline.style.opacity = p12 >= 0.86 && p23 < 0.11 ? '1' : '0';
      }

      const wake = remap(p23, 0.0, 0.1);
      if (aboutRedRing) {
        aboutRedRing.style.opacity = p12 >= 0.66 && p23 < 0.1 ? '1' : '0';
        aboutRedRing.style.transform = inPhase23 ? `scale(${1 + wake * 0.08})` : '';
      }
      if (aboutRedDet) {
        aboutRedDet.style.opacity = String(remap(p12, 0.68, 0.78) * (1 - remap(p23, 0.02, 0.1)));
      }
      if (aboutNeutralRing) {
        aboutNeutralRing.style.opacity = p12 >= 0.71 && p23 < 0.12 ? '1' : '0';
        aboutNeutralRing.style.transform = inPhase23
          ? `translate3d(${-wake * 18}px, ${wake * 14}px, 0)`
          : '';
      }
      if (aboutNeutralDet) {
        aboutNeutralDet.style.opacity = String(remap(p12, 0.72, 0.82) * (1 - remap(p23, 0.02, 0.1)));
      }

      // ═══════════════════════════════════════════════════════
      // 3. SHARED RED RING MORPH ACROSS ALL 4 SECTIONS + LOOP
      // ═══════════════════════════════════════════════════════
      const { redOSrc, redODst } = geometry;
      const inMorph12 = p12 >= 0.2 && p12 < 0.67 && !inPhase23 && !inPhase34 && !inLoop && redOSrc && redODst;
      const inPortal23 = inPhase23 && p23 >= 0.1 && p23 < 0.54 && redODst;
      const inMorph34 = inPhase34 && p34 >= 0.34 && p34 < 0.74 && phase4Data.ringSrc && phase4Data.contactRedODst;
      const inMorphLoop = inLoop && pLoop >= 0.38 && pLoop < 0.77 && phase4Data.contactRedODst && phase4Data.heroRedODst;

      let portalRingCenterX = vw / 2;
      let portalRingCenterY = vh / 2;
      let portalRingSize = redODst ? redODst.width : 200;

      if (inMorph12) {
        const mt = easeOutCubic(remap(p12, 0.2, 0.66));
        const cx = lerp(redOSrc.left, redODst.left, mt);
        const cy = lerp(redOSrc.top, redODst.top, mt);
        const cw = lerp(redOSrc.width, redODst.width, mt);
        const ch = lerp(redOSrc.height, redODst.height, mt);
        morphEl.style.visibility = 'visible';
        morphEl.style.opacity = '1';
        morphEl.style.transform = `translate3d(${cx}px, ${cy}px, 0)`;
        morphEl.style.width = `${cw}px`;
        morphEl.style.height = `${ch}px`;
      } else if (inPortal23) {
        const moveT = easeInOutCubic(remap(p23, 0.1, 0.24));
        const srcCx = redODst.left + redODst.width / 2;
        const srcCy = redODst.top + redODst.height / 2;
        portalRingCenterX = lerp(srcCx, vw / 2, moveT);
        portalRingCenterY = lerp(srcCy, vh / 2, moveT);

        const baseSize = redODst.width * 1.08;
        const innerRatio = 90 / 150;
        const targetSize = (Math.hypot(vw, vh) * 1.18) / innerRatio;
        const expandT = remap(p23, 0.22, 0.52);
        const scaleCurve = Math.pow(expandT, 1.85);
        portalRingSize = lerp(baseSize, targetSize, scaleCurve);

        morphEl.style.visibility = 'visible';
        morphEl.style.opacity = '1';
        morphEl.style.width = `${portalRingSize}px`;
        morphEl.style.height = `${portalRingSize}px`;
        morphEl.style.transform = `translate3d(${portalRingCenterX - portalRingSize / 2}px, ${portalRingCenterY - portalRingSize / 2}px, 0)`;
      } else if (inMorph34) {
        // Stage 4 (p34 0.34..0.72): Product red ring relocates cleanly to Contact's final red 'O'
        const mt = easeInOutCubic(remap(p34, 0.34, 0.68));
        const src = phase4Data.ringSrc;
        const dst = phase4Data.contactRedODst;
        const cx = lerp(src.left, dst.left, mt);
        const cy = lerp(src.top, dst.top, mt);
        const cw = lerp(src.width, dst.width, mt);
        const ch = lerp(src.height, dst.height, mt);
        morphEl.style.visibility = 'visible';
        morphEl.style.opacity = '1';
        morphEl.style.width = `${cw}px`;
        morphEl.style.height = `${ch}px`;
        morphEl.style.transform = `translate3d(${cx}px, ${cy}px, 0)`;
      } else if (inMorphLoop) {
        // Loop Stage 4 (pLoop 0.38..0.76): Contact red 'O' physically moves & resizes into Hero red 'o'
        const mt = easeInOutCubic(remap(pLoop, 0.38, 0.75));
        const src = phase4Data.contactRedODst;
        const dst = phase4Data.heroRedODst;
        const cx = lerp(src.left, dst.left, mt);
        const cy = lerp(src.top, dst.top, mt);
        const cw = lerp(src.width, dst.width, mt);
        const ch = lerp(src.height, dst.height, mt);
        morphEl.style.visibility = 'visible';
        morphEl.style.opacity = '1';
        morphEl.style.width = `${cw}px`;
        morphEl.style.height = `${ch}px`;
        morphEl.style.transform = `translate3d(${cx}px, ${cy}px, 0)`;
      } else {
        morphEl.style.visibility = 'hidden';
        morphEl.style.opacity = '0';
      }

      // ═══════════════════════════════════════════════════════
      // 4. CONTINUOUS SMARTPHONE LAYER (Portal -> Resting -> Deconstruction)
      // ═══════════════════════════════════════════════════════
      const showPortalApp = p23 >= 0.23 && p34 < 0.35 && !inLoop;
      if (showPortalApp) {
        portalLayerEl.style.visibility = 'visible';
        portalLayerEl.style.pointerEvents = p23 >= 0.9 && p34 < 0.02 ? 'auto' : 'none';

        if (p23 < 0.52) {
          portalLayerEl.style.clipPath = buildInnerPortalPolygon(
            portalRingCenterX,
            portalRingCenterY,
            portalRingSize
          );
        } else {
          portalLayerEl.style.clipPath = 'none';
        }

        const pullT = easeInOutCubic(remap(p23, 0.62, 0.8));
        const bezelT = remap(p23, 0.66, 0.76);
        const tiltT = easeOutCubic(remap(p23, 0.72, 0.82));

        // Phase 3->4 Stage 1 & 2 (p34 0..0.34): Straighten phone, center slightly, then hand off to pixel disassembly
        const disengageT = easeInOutCubic(remap(p34, 0.0, 0.14));
        const screenFadeOut = 1 - remap(p34, 0.2, 0.32);

        const dst = portalData.phoneDst || {
          left: vw * 0.63,
          top: vh * 0.14,
          width: Math.min(310, vw * 0.21),
          height: vh * 0.72,
        };

        const curW = lerp(vw, dst.width, pullT);
        const curH = lerp(vh, dst.height, pullT);
        const curX = lerp(0, dst.left, pullT) - disengageT * 28;
        const curY = lerp(0, dst.top, pullT);
        const radius = Math.round(bezelT * 44);
        const framePad = Math.round(bezelT * 5);
        const bezelPad = Math.round(bezelT * 7);

        const rotY = -10 * tiltT * (1 - disengageT);
        const rotX = 3 * tiltT * (1 - disengageT);
        const rotZ = 2.2 * tiltT * (1 - disengageT);

        portalLayerEl.style.opacity = String(screenFadeOut);
        phoneShellEl.style.width = `${curW}px`;
        phoneShellEl.style.height = `${curH}px`;
        phoneShellEl.style.borderRadius = `${radius}px`;
        phoneShellEl.style.padding = `${framePad}px`;
        phoneShellEl.style.background =
          bezelT > 0.05
            ? `linear-gradient(135deg, rgba(109,112,117,${bezelT}) 0%, rgba(58,60,64,${bezelT}) 28%, rgba(30,31,34,${bezelT}) 55%, rgba(85,88,94,${bezelT}) 82%, rgba(41,42,46,${bezelT}) 100%)`
            : 'transparent';
        phoneShellEl.style.boxShadow =
          bezelT > 0.1
            ? `inset 0 0 0 1px rgba(255,255,255,${0.24 * bezelT}), -8px 14px 28px rgba(0,0,0,${0.18 * bezelT * (1 - disengageT * 0.5)})`
            : 'none';
        phoneShellEl.style.transform = `translate3d(${curX}px, ${curY}px, 0) perspective(1400px) rotateY(${rotY.toFixed(2)}deg) rotateX(${rotX.toFixed(2)}deg) rotateZ(${rotZ.toFixed(2)}deg)`;

        if (phoneBezelEl) {
          phoneBezelEl.style.borderRadius = `${Math.max(0, radius - 5)}px`;
          phoneBezelEl.style.padding = `${bezelPad}px`;
          phoneBezelEl.style.background = bezelT > 0.05 ? `rgba(10,10,10,${bezelT})` : 'transparent';
        }
        if (phoneClipEl) {
          phoneClipEl.style.borderRadius = `${Math.max(0, radius - 11)}px`;
        }
        if (phoneBtnsEl) {
          phoneBtnsEl.style.opacity = String(remap(p23, 0.72, 0.78) * (1 - remap(p34, 0.22, 0.3)));
        }

        const depthT = remap(p23, 0.5, 0.64);
        const sunEl = portalLayerEl.querySelector('[data-app-sun]');
        const mtnEl = portalLayerEl.querySelector('[data-app-mountains]');
        if (sunEl) sunEl.style.transform = `translate3d(0, ${-depthT * 6 * (1 - pullT)}px, 0)`;
        if (mtnEl) mtnEl.style.transform = `translate3d(0, ${depthT * 4 * (1 - pullT)}px, 0)`;

        const nextChromeBucket = Math.round(bezelT * 10);
        if (nextChromeBucket !== lastChromeBucket) {
          lastChromeBucket = nextChromeBucket;
          setPhoneChromeProgress(bezelT);
        }
      } else {
        portalLayerEl.style.visibility = 'hidden';
        portalLayerEl.style.opacity = '0';
        portalLayerEl.style.pointerEvents = 'none';
      }

      // ═══════════════════════════════════════════════════════
      // 5. PRODUCT SHOWCASE LAYER (Section 3)
      // ═══════════════════════════════════════════════════════
      const showProductLayer = p23 >= 0.64 && p34 < 0.42 && !inLoop;
      if (productLayer) {
        productLayer.style.opacity = showProductLayer ? '1' : '0';
        productLayer.style.visibility = showProductLayer ? 'visible' : 'hidden';
        productLayer.style.pointerEvents = p23 >= 0.9 && p34 < 0.02 && !inLoop ? 'auto' : 'none';
      }

      if (prodRingWrap) {
        const rt = easeOutCubic(remap(p23, 0.74, 0.88));
        // Hand off Product red ring to shared morphRedORef at p34 >= 0.34
        const ringVisible = p34 < 0.34;
        prodRingWrap.style.opacity = ringVisible ? String(rt) : '0';
        prodRingWrap.style.transform = `scale(${lerp(0.76, 1, rt)})`;
      }
      // Stage 1 (p34 0..0.14): Pull detached red squares closer toward the ring
      const pullDet = easeInOutCubic(remap(p34, 0.0, 0.14));
      if (prodRingDetTr) prodRingDetTr.style.transform = `translate(${-pullDet * 16}px, ${pullDet * 16}px)`;
      if (prodRingDetBl) prodRingDetBl.style.transform = `translate(${pullDet * 14}px, ${-pullDet * 14}px)`;

      if (prodHeadline) {
        prodHeadline.style.opacity = p23 >= 0.9 && p34 < 0.25 ? '1' : '0';
      }

      const prodExit = 1 - remap(p34, 0.12, 0.28);
      const setProdReveal = (el, t0, t1, yDist = 12) => {
        if (!el) return;
        const r = easeOutCubic(remap(p23, t0, t1));
        el.style.opacity = String(r * prodExit);
        el.style.transform = `translate3d(0, ${(1 - r) * yDist}px, 0)`;
      };
      setProdReveal(prodEyebrow, 0.86, 0.93, 10);
      setProdReveal(prodDesc, 0.89, 0.95, 12);
      setProdReveal(prodCta, 0.91, 0.97, 10);
      setProdReveal(prodBottom, 0.92, 0.98, 8);

      // ═══════════════════════════════════════════════════════
      // 6. CONTACT LAYER (Section 4)
      // ═══════════════════════════════════════════════════════
      const showContactLayer = (p34 >= 0.56 || inLoop) && pLoop < 0.44;
      if (contactLayer) {
        contactLayer.style.opacity = showContactLayer ? '1' : '0';
        contactLayer.style.visibility = showContactLayer ? 'visible' : 'hidden';
        contactLayer.style.pointerEvents = p34 >= 0.9 && pLoop < 0.02 ? 'auto' : 'none';
      }

      // Wordmark neutral letters hand off from Canvas reconstruction at p34 >= 0.72,
      // and hand off BACK to Canvas for Wordmark Awakening at pLoop >= 0.24
      if (contactWmNeutral) {
        contactWmNeutral.style.opacity = p34 >= 0.72 && pLoop < 0.24 ? '1' : '0';
      }
      // Red 'O' hands off from morphRedORef at p34 >= 0.70, and back to morphRedORef at pLoop >= 0.38
      if (contactWmRedO) {
        const highlightScale = inLoop ? 1 + remap(pLoop, 0.0, 0.12) * 0.03 : 1;
        contactWmRedO.style.opacity = p34 >= 0.7 && pLoop < 0.38 ? '1' : '0';
        contactWmRedO.style.transformOrigin = 'center';
        contactWmRedO.style.transform = inLoop ? `scale(${highlightScale})` : '';
      }
      // 3 detached red squares settle with slight delay (0.74..0.88), pull into O on Loop Stage 1 (0..0.14)
      if (contactWmDet) {
        const detIn = easeOutCubic(remap(p34, 0.74, 0.88));
        const detLoopPull = easeInOutCubic(remap(pLoop, 0.02, 0.18));
        contactWmDet.style.opacity = String(detIn * (1 - remap(pLoop, 0.14, 0.24)));
        contactWmDet.style.transform = `translate(${(1 - detIn) * 14 - detLoopPull * 18}px, ${(1 - detIn) * -14 + detLoopPull * 18}px)`;
      }

      // Stage 6 (p34 0.65..0.85): Contact foreground reveals; Loop Stage 2 (pLoop 0.10..0.28): Disassembles
      const loopFgExit = 1 - remap(pLoop, 0.1, 0.24);
      const setContactEl = (el, t0, t1, yDist = 10) => {
        if (!el) return;
        const enter = easeOutCubic(remap(p34, t0, t1));
        el.style.opacity = String(enter * loopFgExit);
        el.style.transform = `translate3d(0, ${(1 - enter) * yDist}px, 0)`;
      };
      setContactEl(contactEyebrow, 0.65, 0.74, 8);
      setContactEl(contactSocials, 0.78, 0.88, 10);
      setContactEl(contactBottom, 0.84, 0.94, 8);

      // Email horizontal pixel-mask reveal (p34 0.70..0.84), clean disassemble exit on loop
      if (contactEmailWrap) {
        const maskT = easeOutCubic(remap(p34, 0.7, 0.84));
        const rightInset = Math.round((1 - maskT) * 100);
        contactEmailWrap.style.opacity = String(loopFgExit);
        contactEmailWrap.style.clipPath = rightInset > 0 ? `inset(0 ${rightInset}% 0 0)` : 'none';
      }
      if (contactUnderline) {
        const ulT = easeOutCubic(remap(p34, 0.74, 0.86));
        contactUnderline.style.transformOrigin = 'left center';
        contactUnderline.style.transform = `scaleX(${ulT * loopFgExit})`;
      }
      // Loop Stage 1 (pLoop 0..0.12): Subtle restart arrow signal
      if (contactRestartArrow) {
        const sig = remap(pLoop, 0.0, 0.12);
        contactRestartArrow.style.transform = sig > 0 ? `translate3d(${-sig * 5}px, ${-sig * 3}px, 0)` : '';
      }

      // ═══════════════════════════════════════════════════════
      // 7. UNIFIED CANVAS 2D RENDERER (Single active pass per phase)
      // ═══════════════════════════════════════════════════════
      if (inLoop) {
        drawLoopFrame(ctx, vw, vh, pLoop, phase4Data, colors);
      } else if (inPhase34) {
        drawPhase34Frame(ctx, vw, vh, p34, phase4Data, colors);
      } else if (inPhase23) {
        ctx.clearRect(0, 0, vw, vh);
        if (p23 >= 0.1 && p23 <= 0.3) {
          for (let i = 0; i < portalData.aboutPixels.length; i++) {
            const pt = portalData.aboutPixels[i];
            const u = remap(p23, pt.t0, pt.t1);
            if (u >= 1) continue;
            const e = easeInOutCubic(u);
            const x = Math.round(lerp(pt.sx, pt.dx, e));
            const y = Math.round(lerp(pt.sy, pt.dy, e));
            const sz = Math.max(3, Math.round(pt.size * (1 - e * 0.4)));
            ctx.fillStyle = pt.colorType === 'accent' ? colors.accent : colors.fg;
            ctx.fillRect(x, y, sz, sz);
          }
        }
        if (p23 >= 0.74 && p23 < 0.91) {
          for (let i = 0; i < portalData.productHeadlinePixels.length; i++) {
            const pt = portalData.productHeadlinePixels[i];
            const u = remap(p23, pt.t0, pt.t1);
            if (u <= 0) continue;
            const e = easeOutCubic(u);
            const x = Math.round(lerp(pt.sx, pt.dx, e));
            const y = Math.round(lerp(pt.sy, pt.dy, e));
            ctx.fillStyle = pt.colorType === 'accent' ? colors.accent : colors.fg;
            ctx.fillRect(x, y, pt.size, pt.size);
          }
        }
      } else {
        drawGravityFrame(ctx, vw, vh, geometry.particles, p12, colors);
      }

      // ═══════════════════════════════════════════════════════
      // 8. NAVBAR ACTIVE INDICATOR & RESTING INTERACTIVITY
      // ═══════════════════════════════════════════════════════
      const nextActiveNav =
        pLoop >= 0.75
          ? 'hero'
          : p34 >= 0.7
            ? 'contact'
            : p23 >= 0.75
              ? 'products'
              : p12 >= 0.75
                ? 'company'
                : 'hero';

      if (nextActiveNav !== lastActiveNav) {
        lastActiveNav = nextActiveNav;
        window.dispatchEvent(new CustomEvent('zuccano:active-section', { detail: nextActiveNav }));
      }

      const nextRingsInt = p12 >= 0.94 && p23 < 0.02;
      if (nextRingsInt !== lastRingsInteractive) {
        lastRingsInteractive = nextRingsInt;
        setRingsInteractive(nextRingsInt);
      }

      const nextProdInt = p23 >= 0.94 && p34 < 0.02;
      if (nextProdInt !== lastProductInteractive) {
        lastProductInteractive = nextProdInt;
        setProductInteractive(nextProdInt);
      }

      const nextContactInt = p34 >= 0.94 && pLoop < 0.02;
      if (nextContactInt !== lastContactInteractive) {
        lastContactInteractive = nextContactInt;
        setContactInteractive(nextContactInt);
      }

      // ═══════════════════════════════════════════════════════
      // 9. LOOP STAGE 7: INVISIBLE BOUNDARY RESET TO REAL HERO (scrollY = 0)
      // ═══════════════════════════════════════════════════════
      if (t >= 0.994) {
        const now = performance.now();
        if (now - lastLoopResetAt > 450) {
          lastLoopResetAt = now;
          const lenis = window.__zuccanoLenis;
          if (lenis && typeof lenis.scrollTo === 'function') {
            lenis.scrollTo(0, { immediate: true, force: true });
          }
          window.scrollTo(0, 0);
          ScrollTrigger.update();
          renderMaster(0);
        }
      }
    };

    // Subtle damped 3D pointer tilt on smartphone + opposing ring parallax when Section 3 is settled
    let tiltRaf = null;
    let curRx = 3;
    let curRy = -10;
    let tgtRx = 3;
    let tgtRy = -10;

    const runTiltLoop = () => {
      tiltRaf = null;
      if (!lastProductInteractive) return;
      curRx += (tgtRx - curRx) * 0.14;
      curRy += (tgtRy - curRy) * 0.14;

      const dst = portalData.phoneDst;
      if (dst && phoneShellEl) {
        phoneShellEl.style.transform = `translate3d(${dst.left}px, ${dst.top}px, 0) perspective(1400px) rotateY(${curRy.toFixed(2)}deg) rotateX(${curRx.toFixed(2)}deg) rotateZ(2.2deg)`;
      }
      const prodRingWrap = stickyEl.querySelector('[data-product-ring-wrap]');
      if (prodRingWrap) {
        const ox = (curRy + 10) * -1.1;
        const oy = (curRx - 3) * 1.1;
        prodRingWrap.style.transform = `translate3d(${ox.toFixed(1)}px, ${oy.toFixed(1)}px, 0) scale(1)`;
      }

      if (Math.abs(tgtRx - curRx) > 0.05 || Math.abs(tgtRy - curRy) > 0.05) {
        tiltRaf = requestAnimationFrame(runTiltLoop);
      }
    };

    const handlePointerMove = (e) => {
      if (!lastProductInteractive) return;
      const dst = portalData.phoneDst;
      if (!dst) return;
      const stageRect = stickyEl.getBoundingClientRect();
      const cx = stageRect.left + dst.left + dst.width / 2;
      const cy = stageRect.top + dst.top + dst.height / 2;
      const nx = Math.max(-1, Math.min(1, (e.clientX - cx) / 320));
      const ny = Math.max(-1, Math.min(1, (e.clientY - cy) / 320));
      tgtRy = -10 + nx * 8;
      tgtRx = 3 - ny * 5;
      if (!tiltRaf) tiltRaf = requestAnimationFrame(runTiltLoop);
    };

    const handlePointerLeave = () => {
      tgtRx = 3;
      tgtRy = -10;
      if (lastProductInteractive && !tiltRaf) {
        tiltRaf = requestAnimationFrame(runTiltLoop);
      }
    };

    // Unified navigation event for Logo / Products / Company / Contact / Section scroll cues
    const handleScrollToSection = (e) => {
      const targetKey = e.detail;
      if (targetKey === 'restart') {
        handleRestartLoop();
        return;
      }
      const ratio = MASTER_TARGETS[targetKey];
      if (typeof ratio !== 'number') return;
      const scrollSpan = trackEl.offsetHeight - window.innerHeight;
      const top = trackEl.offsetTop + Math.round(scrollSpan * ratio);
      const lenis = window.__zuccanoLenis;
      if (lenis && typeof lenis.scrollTo === 'function') {
        lenis.scrollTo(top, { duration: 1.1 });
      } else {
        window.scrollTo({ top, behavior: 'smooth' });
      }
    };

    window.addEventListener('zuccano:scroll-to-section', handleScrollToSection);
    stickyEl.addEventListener('pointermove', handlePointerMove, { passive: true });
    stickyEl.addEventListener('pointerleave', handlePointerLeave, { passive: true });

    const initTimer = setTimeout(resizeAll, 260);
    const settledTimer = setTimeout(() => {
      resizeAll();
      // Support direct hash navigation (e.g. from /products back to /#products-showcase)
      const hashMap = {
        '#about': 'company',
        '#products-showcase': 'products',
        '#contact': 'contact',
      };
      const targetKey = hashMap[window.location.hash];
      if (targetKey) {
        window.dispatchEvent(new CustomEvent('zuccano:scroll-to-section', { detail: targetKey }));
      }
    }, 760);

    const st = ScrollTrigger.create({
      trigger: trackEl,
      start: 'top top',
      end: 'bottom bottom',
      scrub: 0.25,
      onUpdate: (self) => {
        renderMaster(self.progress);
      },
    });

    const themeObserver = new MutationObserver(() => {
      renderMaster(currentMasterT);
    });
    themeObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['data-theme'],
    });

    let resizeRaf = null;
    const ro = new ResizeObserver(() => {
      if (resizeRaf) cancelAnimationFrame(resizeRaf);
      resizeRaf = requestAnimationFrame(() => {
        resizeAll();
        ScrollTrigger.refresh();
      });
    });
    ro.observe(stickyEl);

    return () => {
      clearTimeout(initTimer);
      clearTimeout(settledTimer);
      if (resizeRaf) cancelAnimationFrame(resizeRaf);
      if (tiltRaf) cancelAnimationFrame(tiltRaf);
      window.removeEventListener('zuccano:scroll-to-section', handleScrollToSection);
      stickyEl.removeEventListener('pointermove', handlePointerMove);
      stickyEl.removeEventListener('pointerleave', handlePointerLeave);
      st.kill();
      themeObserver.disconnect();
      ro.disconnect();
    };
  }, [handleRestartLoop, isMobileStack]);

  return (
    <div ref={trackRef} className="hero-to-about-track">
      <div ref={stickyRef} className="hero-to-about-sticky">
        {/* Layer 1: Approved Hero (Section 01 / 04) */}
        <div className="stage-layer stage-hero-layer">
          <Hero />
        </div>

        {/* Layer 2: About Zuccano (Section 02 / 04) */}
        <div className="stage-layer stage-about-layer">
          <AboutSection ringsInteractive={ringsInteractive} />
        </div>

        {/* Layer 3: Product Showcase (Section 03 / 04) */}
        <div className="stage-layer stage-product-layer">
          <ProductShowcase
            interactive={productInteractive}
            showEmbeddedPhone={isMobileStack}
          />
        </div>

        {/* Layer 4: Contact Experience & Editorial Footer (Section 04 / 04) */}
        <div className="stage-layer stage-contact-layer">
          <ContactSection
            interactive={contactInteractive}
            onRestart={handleRestartLoop}
          />
        </div>

        {/* Layer 5: High-DPI Canvas 2D Pixel Gravity, Deconstruction & Loop Engine */}
        <canvas
          ref={canvasRef}
          className="stage-gravity-canvas"
          aria-hidden="true"
        />

        {/* Layer 6: Shared Red Ring (Hero 'o' -> BUILD Ring -> Portal -> Contact 'O' -> Hero 'o') */}
        <svg
          ref={morphRedORef}
          className="stage-morph-red-o"
          viewBox="0 0 150 150"
          fill="none"
          aria-hidden="true"
          shapeRendering="crispEdges"
        >
          <path
            fillRule="evenodd"
            clipRule="evenodd"
            d="M30 0H120V10H130V20H140V30H150V120H140V130H130V140H120V150H30V140H20V130H10V120H0V30H10V20H20V10H30ZM50 30H100V40H110V50H120V100H110V110H100V120H50V110H40V100H30V50H40V40H50Z"
            fill="var(--brand-red, #FF0000)"
          />
        </svg>

        {/* Layer 7: Continuous Product Portal -> Fullscreen Immersion -> 3D Smartphone */}
        <div ref={portalAppLayerRef} className="stage-portal-app-layer">
          <div ref={phoneShellRef} className="stage-portal-phone-shell">
            <div ref={phoneButtonsRef} className="stage-phone-buttons" aria-hidden="true">
              <div className="smartphone-side-btn btn-vol-up" />
              <div className="smartphone-side-btn btn-vol-down" />
              <div className="smartphone-side-btn btn-power" />
            </div>
            <div ref={phoneBezelRef} className="stage-phone-bezel">
              <div ref={phoneScreenClipRef} className="stage-phone-screen-clip">
                <ProductScreen
                  interactive={productInteractive}
                  chromeProgress={phoneChromeProgress}
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default HeroToAboutStage;
