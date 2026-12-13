import React, { useEffect, useRef, useState, useCallback } from 'react';
import { createTimeline } from 'animejs';
import {
  extractSourcePixels,
  extractDestinationPixels,
  buildPixelMigrations,
} from './PixelDisassemblyEngine';
import './PixelDisassemblyTransition.css';

const TIMELINE_DURATION = 1000;

/**
 * Continuous, deterministic, reversible scroll-driven transition:
 *   Hero peripheral motifs -> square pixel disassembly -> grid-aligned migration
 *   -> reconstructed geometric composition inside AboutSection.
 *
 * Driven by a single Anime.js `createTimeline({ autoplay: false })` sought via
 * `timeline.seek(progress * 1000)` on scroll.
 */
export const PixelDisassemblyTransition = ({ homeRef }) => {
  const svgRef = useRef(null);
  const pixelNodeMapRef = useRef(new Map());
  const timelineRef = useRef(null);
  const scrollRangeRef = useRef({ startY: 0, distance: 900 });
  const lastModeRef = useRef('hero'); // 'hero' | 'migrating' | 'settled'

  const [scene, setScene] = useState({
    width: 0,
    height: 0,
    migrations: [],
  });

  // Measure source motifs in Hero and destination slots in AboutSection
  const rebuildScene = useCallback(() => {
    const homeEl = homeRef?.current;
    if (!homeEl) return;

    const heroEl = homeEl.querySelector('.zuccano-hero-root');
    const aboutEl = homeEl.querySelector('#about');
    if (!heroEl || !aboutEl) return;

    const homeRect = homeEl.getBoundingClientRect();
    const heroRect = heroEl.getBoundingClientRect();
    const aboutRect = aboutEl.getBoundingClientRect();

    // Shared coordinate canvas spans Hero + AboutSection
    const canvasWidth = homeRect.width;
    const canvasHeight = Math.ceil(aboutRect.bottom - homeRect.top);

    // Scroll progress range: 0 at top of Hero -> 1 when AboutSection becomes primary view
    const heroTopDoc = heroRect.top + window.scrollY;
    const aboutTopDoc = aboutRect.top + window.scrollY;
    scrollRangeRef.current = {
      startY: heroTopDoc,
      distance: Math.max(360, aboutTopDoc - heroTopDoc),
    };

    const sourcePixels = extractSourcePixels(heroEl, homeRect);
    const destPixels = extractDestinationPixels(aboutEl, homeRect, window.innerWidth);
    const migrations = buildPixelMigrations(sourcePixels, destPixels);

    setScene({
      width: canvasWidth,
      height: canvasHeight,
      migrations,
    });
  }, [homeRef]);

  // Observe layout & motif changes via ResizeObserver + initial settled measure
  useEffect(() => {
    const homeEl = homeRef?.current;
    if (!homeEl) return;

    let rafId = null;
    const scheduleRebuild = () => {
      if (rafId) cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(rebuildScene);
    };

    // Wait briefly so AdaptivePixelField finishes placing Hero motifs
    const t1 = setTimeout(scheduleRebuild, 180);
    const t2 = setTimeout(scheduleRebuild, 680);

    const observer = new ResizeObserver(scheduleRebuild);
    observer.observe(homeEl);

    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(scheduleRebuild);
    }

    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
      if (rafId) cancelAnimationFrame(rafId);
      observer.disconnect();
    };
  }, [homeRef, rebuildScene]);

  // Build single seekable Anime.js master timeline whenever migrations change
  useEffect(() => {
    const homeEl = homeRef?.current;
    const svgEl = svgRef.current;
    if (!homeEl || !svgEl || scene.migrations.length === 0) return;

    const heroField = homeEl.querySelector('.adaptive-pixel-field');

    // Clean up previous timeline
    if (timelineRef.current && typeof timelineRef.current.pause === 'function') {
      timelineRef.current.pause();
      timelineRef.current = null;
    }

    const tl = createTimeline({
      autoplay: false,
      defaults: {
        ease: 'inOut(2)',
      },
    });

    // Choreography (1000ms normalized timeline):
    //   0..100ms   : Pixel Gate retracts (Hero motifs still at rest)
    // 100..250ms   : Disassembly (pixels expand outward along grid directions)
    // 250..560ms   : Grid-aligned migration (waypoint toward AboutSection)
    // 560..880ms   : Reconstruction into AboutSection destination slots
    // 880..1000ms  : Final settled destination composition
    scene.migrations.forEach((m) => {
      const node = pixelNodeMapRef.current.get(m.id);
      if (!node) return;

      const s = m.staggerMs;

      // Phase 2: Disassembly expansion (100 -> 250ms)
      tl.add(
        node,
        {
          translateX: [m.sx, m.ex],
          translateY: [m.sy, m.ey],
          duration: 150,
          ease: 'out(2)',
        },
        100 + s
      );

      // Phase 3: Grid-aligned migration waypoint (250 -> 560ms)
      tl.add(
        node,
        {
          translateX: [m.ex, m.midX],
          translateY: [m.ey, m.midY],
          duration: 300,
          ease: 'inOut(2)',
        },
        250 + s
      );

      // Phase 4: Reconstruction into destination coordinates (560 -> 870ms)
      tl.add(
        node,
        {
          translateX: [m.midX, m.dx],
          translateY: [m.midY, m.dy],
          opacity: m.isSurplus ? [1, 0] : [1, 1],
          duration: 310,
          ease: 'out(3)',
        },
        550 + s
      );
    });

    timelineRef.current = tl;

    const applyProgress = () => {
      const { startY, distance } = scrollRangeRef.current;
      const raw = (window.scrollY - startY) / distance;
      const progress = Math.max(0, Math.min(1, raw));

      // Seamless shared-pixel handoff at 0.04 progress (immediate visible disassembly on scroll)
      const isActive = progress >= 0.04;
      const nextMode = !isActive ? 'hero' : progress >= 0.96 ? 'settled' : 'migrating';

      if (lastModeRef.current !== nextMode) {
        lastModeRef.current = nextMode;
        if (heroField) {
          heroField.classList.toggle('is-disassembled', isActive);
        }
        svgEl.style.opacity = isActive ? '1' : '0';
        svgEl.style.visibility = isActive ? 'visible' : 'hidden';
      }

      tl.seek(progress * TIMELINE_DURATION);
    };

    let rafId = null;
    const onScroll = () => {
      if (!rafId) {
        rafId = requestAnimationFrame(() => {
          rafId = null;
          applyProgress();
        });
      }
    };

    // Immediately sync to current scroll position (preserves state across resize/theme switch)
    lastModeRef.current = '';
    applyProgress();

    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', onScroll);
      if (heroField) {
        heroField.classList.remove('is-disassembled');
      }
      if (timelineRef.current && typeof timelineRef.current.pause === 'function') {
        timelineRef.current.pause();
      }
    };
  }, [homeRef, scene.migrations]);

  if (!scene.width || !scene.height) return null;

  return (
    <svg
      ref={svgRef}
      className="pixel-disassembly-layer"
      width={scene.width}
      height={scene.height}
      viewBox={`0 0 ${scene.width} ${scene.height}`}
      fill="none"
      aria-hidden="true"
      shapeRendering="crispEdges"
      data-pixel-transition-count={scene.migrations.length}
    >
      {scene.migrations.map((m) => (
        <rect
          key={m.id}
          ref={(el) => {
            if (el) {
              pixelNodeMapRef.current.set(m.id, el);
            } else {
              pixelNodeMapRef.current.delete(m.id);
            }
          }}
          data-migrating-pixel={m.id}
          x={0}
          y={0}
          width={m.size}
          height={m.size}
          fill={
            m.colorType === 'accent'
              ? 'var(--hero-accent, #FF2222)'
              : 'var(--hero-foreground, #080808)'
          }
          style={{
            transform: `translate3d(${m.sx}px, ${m.sy}px, 0px)`,
            willChange: 'transform, opacity',
          }}
        />
      ))}
    </svg>
  );
};

export default PixelDisassemblyTransition;
