import React, { useEffect, useRef, useState, useCallback } from 'react';
import { animate } from 'animejs';
import {
  OutlinedSquare,
  SlashTriplet,
  DotMatrix,
  PixelCluster,
  PixelFlowerHead,
  PixelRosette,
  RedPixel,
  SquareCorner,
} from './PixelPrimitives';
import { computeAdaptiveMotifs } from './PlacementEngine';

function renderMotif(motif, unit) {
  switch (motif.type) {
    case 'OutlinedSquareSingle':
      return <OutlinedSquare unit={unit} variant="single" />;
    case 'OutlinedSquareDouble':
      return <OutlinedSquare unit={unit} variant="double" />;
    case 'OutlinedSquareOffset':
      return <OutlinedSquare unit={unit} variant="offset" />;
    case 'SlashTriplet':
      return <SlashTriplet unit={unit} redIndex={motif.props?.redIndex ?? 0} />;
    case 'DotMatrix':
      return (
        <DotMatrix
          unit={unit}
          rows={motif.props?.rows ?? 3}
          cols={motif.props?.cols ?? 3}
          variant={motif.props?.variant ?? 'full'}
        />
      );
    case 'PixelCluster':
      return <PixelCluster unit={unit} variant={motif.props?.variant ?? 'cluster-stepped'} />;
    case 'PixelFlowerHead':
      return <PixelFlowerHead unit={unit} variant={motif.props?.variant ?? 'bloom-4'} />;
    case 'PixelRosette':
      return <PixelRosette unit={unit} variant={motif.props?.variant ?? 'pinwheel'} />;
    case 'RedPixel':
      return <RedPixel unit={unit} />;
    case 'SquareCorner':
      return <SquareCorner unit={unit} flip={Boolean(motif.props?.flip)} />;
    default:
      return null;
  }
}

export const AdaptivePixelField = ({ heroRef, reducedMotion = false, onBudgetChange }) => {
  const fieldRef = useRef(null);
  const motifNodesRef = useRef(new Map());
  const activeProxRef = useRef(new Set());
  const prevMotifIdsRef = useRef(new Set());
  const isOnScreenRef = useRef(true);
  const motifsRef = useRef([]);

  const [layout, setLayout] = useState({
    budget: {
      tier: 'standard-desktop',
      unit: 9,
      maxMotifs: 8,
      maxFlowers: 2,
      showCornerSteps: true,
      cornerStepSize: 32,
    },
    motifs: [],
  });

  const measureAndCompute = useCallback(() => {
    const heroEl = heroRef?.current;
    if (!heroEl) return;

    const heroRect = heroEl.getBoundingClientRect();
    const container = {
      width: heroRect.width,
      height: heroRect.height,
    };

    const protectedSelectors = [
      { selector: '[data-hero-nav]', kind: 'nav' },
      { selector: '[data-hero-wordmark]', kind: 'wordmark' },
      { selector: '[data-hero-description]', kind: 'description' },
      { selector: '[data-hero-cta]', kind: 'cta' },
      { selector: '[data-hero-footer-bar]', kind: 'footer-bar' },
    ];

    const protectedZones = [];
    for (const item of protectedSelectors) {
      const el =
        item.kind === 'nav'
          ? document.querySelector(item.selector)
          : heroEl.querySelector(item.selector);
      if (!el) continue;
      const r = el.getBoundingClientRect();
      if (r.width === 0 && r.height === 0) continue;
      protectedZones.push({
        x: r.left - heroRect.left,
        y: r.top - heroRect.top,
        width: r.width,
        height: r.height,
        kind: item.kind,
      });
    }

    const nextLayout = computeAdaptiveMotifs({ container, protectedZones });
    motifsRef.current = nextLayout.motifs;
    setLayout(nextLayout);
    if (onBudgetChange) {
      onBudgetChange(nextLayout.budget);
    }
  }, [heroRef, onBudgetChange]);

  // Observe hero container size changes and font readiness (live resize reconciliation)
  useEffect(() => {
    const heroEl = heroRef?.current;
    if (!heroEl) return;

    let rafId = null;
    const scheduleMeasure = () => {
      if (rafId) cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(() => {
        measureAndCompute();
      });
    };

    scheduleMeasure();
    const settledTimer = setTimeout(scheduleMeasure, 520);

    const observer = new ResizeObserver(scheduleMeasure);
    observer.observe(heroEl);

    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(scheduleMeasure);
    }

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      clearTimeout(settledTimer);
      observer.disconnect();
    };
  }, [heroRef, measureAndCompute]);

  // Track visibility to pause nonessential pointer/scroll motion when offscreen
  useEffect(() => {
    const heroEl = heroRef?.current;
    if (!heroEl || typeof IntersectionObserver === 'undefined') return;

    const io = new IntersectionObserver(
      (entries) => {
        if (entries[0]) {
          isOnScreenRef.current = entries[0].isIntersecting;
        }
      },
      { threshold: 0.05 }
    );
    io.observe(heroEl);
    return () => io.disconnect();
  }, [heroRef]);

  // Animate newly added motifs on initial load and viewport expansion
  useEffect(() => {
    const currentIds = new Set(layout.motifs.map((m) => m.id));
    const newlyAdded = [];

    for (const motif of layout.motifs) {
      if (!prevMotifIdsRef.current.has(motif.id)) {
        const node = motifNodesRef.current.get(motif.id);
        if (node) newlyAdded.push(node);
      }
    }
    prevMotifIdsRef.current = currentIds;

    if (newlyAdded.length === 0) return;

    if (reducedMotion) {
      newlyAdded.forEach((node) => {
        node.style.opacity = '1';
      });
      return;
    }

    animate(newlyAdded, {
      opacity: [0, 1],
      scale: [0.85, 1],
      duration: 400,
      delay: (_, idx) => 120 + idx * 38,
      ease: 'out(3)',
    });
  }, [layout.motifs, reducedMotion]);

  // Living geometric cursor proximity interactions (fine pointer only, throttled via rAF)
  useEffect(() => {
    if (reducedMotion) return;
    const isFinePointer = window.matchMedia?.('(pointer: fine)')?.matches;
    if (!isFinePointer) return;

    const heroEl = heroRef?.current;
    if (!heroEl) return;

    const PROXIMITY_RADIUS = 175;
    const activeProx = activeProxRef.current;
    let rafId = null;
    let pointerX = -9999;
    let pointerY = -9999;

    const triggerMotifState = (node, motifType, active) => {
      if (motifType === 'PixelFlowerHead') {
        const petals = node.querySelectorAll('[data-flower-petal]');
        const core = node.querySelector('[data-pixel-accent]');
        petals.forEach((petal, idx) => {
          const dx = parseFloat(petal.getAttribute('data-dx') || '0');
          const dy = parseFloat(petal.getAttribute('data-dy') || '0');
          const shouldSwap = petal.getAttribute('data-swap') === '1';
          const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
          const fgHex = isDark ? '#FFFFFF' : '#080808';
          animate(petal, {
            translateX: active ? dx * 5 : 0,
            translateY: active ? dy * 5 : 0,
            ...(shouldSwap ? { fill: active ? '#FF0000' : fgHex } : {}),
            duration: 300,
            delay: idx * 14,
            ease: 'out(3)',
          });
        });
        if (core) {
          animate(core, {
            scale: active ? 1.15 : 1,
            duration: 280,
            ease: 'out(3)',
          });
        }
        return;
      }

      if (motifType === 'PixelCluster') {
        const blocks = node.querySelectorAll('[data-cluster-block]');
        const accent = node.querySelector('[data-pixel-accent]');
        blocks.forEach((blk, idx) => {
          const dx = parseFloat(blk.getAttribute('data-dx') || '0');
          const dy = parseFloat(blk.getAttribute('data-dy') || '0');
          animate(blk, {
            translateX: active ? dx * 4 : 0,
            translateY: active ? dy * 4 : 0,
            duration: 280,
            delay: idx * 20,
            ease: 'out(3)',
          });
        });
        if (accent) {
          const dx = parseFloat(accent.getAttribute('data-dx') || '1');
          const dy = parseFloat(accent.getAttribute('data-dy') || '-1');
          animate(accent, {
            translateX: active ? dx * 6 : 0,
            translateY: active ? dy * 6 : 0,
            duration: 280,
            ease: 'out(3)',
          });
        }
        return;
      }

      if (
        motifType === 'OutlinedSquareSingle' ||
        motifType === 'OutlinedSquareDouble' ||
        motifType === 'OutlinedSquareOffset'
      ) {
        const frame = node.querySelector('[data-pixel-frame]');
        const frameTop = node.querySelector('[data-pixel-frame-top]');
        const accent = node.querySelector('[data-pixel-accent]');
        if (frame) {
          animate(frame, {
            translateX: active ? -3 : 0,
            translateY: active ? 3 : 0,
            duration: 280,
            ease: 'out(3)',
          });
        }
        if (frameTop) {
          animate(frameTop, {
            translateX: active ? 3 : 0,
            translateY: active ? -3 : 0,
            duration: 280,
            ease: 'out(3)',
          });
        }
        if (accent) {
          animate(accent, {
            translateX: active ? 5 : 0,
            translateY: active ? -5 : 0,
            duration: 280,
            ease: 'out(3)',
          });
        }
        return;
      }

      if (motifType === 'SlashTriplet') {
        const slashes = node.querySelectorAll('[data-pixel-slash]');
        if (slashes.length) {
          animate(slashes, {
            translateX: active ? 5 : 0,
            translateY: active ? -3 : 0,
            duration: 260,
            delay: (_, idx) => idx * 32,
            ease: 'out(3)',
          });
        }
        return;
      }

      if (motifType === 'DotMatrix') {
        const dots = node.querySelectorAll('[data-pixel-dot]');
        if (dots.length) {
          animate(dots, {
            opacity: active ? [1, 0.35, 1] : 1,
            translateY: active ? -2 : 0,
            duration: 260,
            delay: (_, idx) => idx * 20,
            ease: 'out(2)',
          });
        }
        return;
      }

      if (motifType === 'PixelRosette') {
        const ring = node.querySelector('[data-rosette-ring]');
        if (ring) {
          animate(ring, {
            rotate: active ? 45 : 0,
            duration: 340,
            ease: 'out(3)',
          });
        }
        return;
      }

      const accent = node.querySelector('[data-pixel-accent]');
      if (accent) {
        animate(accent, {
          translateX: active ? 5 : 0,
          duration: 240,
          ease: 'out(3)',
        });
      }
    };

    const evaluateProximity = () => {
      rafId = null;
      if (!isOnScreenRef.current) return;
      if (fieldRef.current?.classList.contains('is-disassembled')) return;

      const heroRect = heroEl.getBoundingClientRect();
      const relX = pointerX - heroRect.left;
      const relY = pointerY - heroRect.top;

      for (const motif of motifsRef.current) {
        const node = motifNodesRef.current.get(motif.id);
        if (!node) continue;

        const cx = motif.x + motif.rect.width / 2;
        const cy = motif.y + motif.rect.height / 2;
        const dist = Math.hypot(relX - cx, relY - cy);
        const isNear = dist < PROXIMITY_RADIUS;
        const wasNear = activeProx.has(motif.id);

        if (isNear && !wasNear) {
          activeProx.add(motif.id);
          triggerMotifState(node, motif.type, true);
        } else if (!isNear && wasNear) {
          activeProx.delete(motif.id);
          triggerMotifState(node, motif.type, false);
        }
      }
    };

    const handlePointerMove = (e) => {
      pointerX = e.clientX;
      pointerY = e.clientY;
      if (!rafId) {
        rafId = requestAnimationFrame(evaluateProximity);
      }
    };

    const handlePointerLeave = () => {
      pointerX = -9999;
      pointerY = -9999;
      if (!rafId) {
        rafId = requestAnimationFrame(evaluateProximity);
      }
    };

    heroEl.addEventListener('pointermove', handlePointerMove, { passive: true });
    heroEl.addEventListener('pointerleave', handlePointerLeave, { passive: true });

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      heroEl.removeEventListener('pointermove', handlePointerMove);
      heroEl.removeEventListener('pointerleave', handlePointerLeave);
      activeProx.clear();
    };
  }, [heroRef, reducedMotion]);

  const { budget, motifs } = layout;

  return (
    <div
      ref={fieldRef}
      className="adaptive-pixel-field"
      aria-hidden="true"
      data-tier={budget.tier}
      data-motif-count={motifs.length}
    >
      {/* Subtle Plus-Sign Technical Grid */}
      <div className="pixel-plus-grid" />

      {/* Deterministic Adaptive Pixel Universe Motifs */}
      {motifs.map((motif) => (
        <div
          key={motif.id}
          ref={(el) => {
            if (el) {
              motifNodesRef.current.set(motif.id, el);
            } else {
              motifNodesRef.current.delete(motif.id);
            }
          }}
          className="adaptive-motif-node"
          data-motif-id={motif.id}
          data-motif-type={motif.type}
          style={{
            transform: `translate3d(${motif.x}px, ${motif.y}px, 0)`,
          }}
        >
          {renderMotif(motif, budget.unit)}
        </div>
      ))}
    </div>
  );
};

export default AdaptivePixelField;
