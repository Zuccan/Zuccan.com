import React, { useState } from 'react';
import { FEATURED_PRODUCT } from '../../../data/productConfig';

/**
 * Crisp custom SVG pixel-art illustration matching the reference smartphone display:
 *   - Stepped pixel red sun
 *   - Stepped pixel black-and-white snow-capped mountains
 * Scales cleanly from fullscreen portal immersion down to the smartphone display.
 */
const PixelMountainSunSvg = () => (
  <svg
    className="app-pixel-art-svg"
    viewBox="0 0 240 130"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    aria-hidden="true"
    shapeRendering="crispEdges"
  >
    {/* Stepped Pixel Red Sun */}
    <g className="app-sun-layer" data-app-sun>
      <rect x="96" y="10" width="48" height="8" fill="#FF2222" />
      <rect x="80" y="18" width="80" height="8" fill="#FF2222" />
      <rect x="72" y="26" width="96" height="8" fill="#FF2222" />
      <rect x="64" y="34" width="112" height="16" fill="#FF2222" />
      <rect x="56" y="50" width="128" height="24" fill="#FF2222" />
      <rect x="64" y="74" width="112" height="16" fill="#FF2222" />
    </g>

    {/* Stepped Pixel Mountains (Foreground) */}
    <g className="app-mountain-layer" data-app-mountains>
      {/* Left peak snow cap & black ridge */}
      <polygon
        points="0,130 0,92 16,92 16,84 32,84 32,76 48,76 48,68 64,68 64,76 80,76 80,84 96,84 96,76 112,76 112,68 128,68 128,60 144,60 144,52 160,52 160,60 176,60 176,68 192,68 192,76 208,76 208,84 224,84 224,92 240,92 240,130"
        fill="#0A0A0A"
      />
      {/* Crisp white pixel snow caps */}
      <rect x="48" y="72" width="16" height="8" fill="#FFFFFF" />
      <rect x="36" y="80" width="20" height="8" fill="#FFFFFF" />
      <rect x="144" y="56" width="16" height="8" fill="#FFFFFF" />
      <rect x="128" y="64" width="48" height="8" fill="#FFFFFF" />
      <rect x="116" y="72" width="32" height="8" fill="#FFFFFF" />
      <rect x="164" y="72" width="24" height="8" fill="#FFFFFF" />
      <rect x="104" y="80" width="24" height="8" fill="#FFFFFF" />
      <rect x="180" y="80" width="20" height="8" fill="#FFFFFF" />
      {/* Subtle ridge highlight */}
      <rect x="8" y="96" width="16" height="6" fill="#FFFFFF" />
      <rect x="24" y="88" width="12" height="6" fill="#FFFFFF" />
    </g>
  </svg>
);

/**
 * Continuous live product interface rendered both during fullscreen Portal Immersion
 * and seamlessly inside the realistic 3D smartphone display during/after pullback.
 */
export const ProductScreen = ({ interactive = true, chromeProgress = 1 }) => {
  const screen = FEATURED_PRODUCT.applicationScreens[0];
  const [doneIds, setDoneIds] = useState(() => new Set());

  const toggleTask = (id) => {
    if (!interactive) return;
    setDoneIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  return (
    <div className="product-app-surface" data-product-app-surface>
      {/* iOS-style Status Bar & Dynamic Island (fades in smoothly during smartphone pullback) */}
      <div
        className="app-status-bar"
        style={{ opacity: chromeProgress }}
        aria-hidden="true"
      >
        <span className="app-status-time">{screen.time}</span>
        <div className="app-dynamic-island" />
        <div className="app-status-icons">
          <svg width="16" height="10" viewBox="0 0 16 10" fill="none">
            <rect x="0" y="7" width="2.5" height="3" fill="#0A0A0A" />
            <rect x="4" y="5" width="2.5" height="5" fill="#0A0A0A" />
            <rect x="8" y="2.5" width="2.5" height="7.5" fill="#0A0A0A" />
            <rect x="12" y="0" width="2.5" height="10" fill="#0A0A0A" />
          </svg>
          <svg width="20" height="10" viewBox="0 0 20 10" fill="none">
            <rect x="0.75" y="0.75" width="16.5" height="8.5" rx="2" stroke="#0A0A0A" strokeWidth="1.2" />
            <rect x="2.5" y="2.5" width="12" height="5" rx="1" fill="#0A0A0A" />
            <rect x="18" y="3" width="1.5" height="4" rx="0.5" fill="#0A0A0A" />
          </svg>
        </div>
      </div>

      {/* Main App Content Container */}
      <div className="app-content-body">
        <div className="app-header-block">
          <h3 className="app-today-title">{screen.heading}</h3>
          <span className="app-today-date">{screen.dateLabel}</span>
        </div>

        {/* Pixel Red Sun & Mountain Illustration */}
        <div className="app-hero-illustration">
          <PixelMountainSunSvg />
        </div>

        {/* Minimal Task List */}
        <ul className="app-task-list">
          {screen.tasks.map((task) => {
            const isDone = doneIds.has(task.id);
            return (
              <li key={task.id} className="app-task-item">
                <button
                  type="button"
                  className={`app-task-btn ${isDone ? 'is-done' : ''}`}
                  onClick={() => toggleTask(task.id)}
                  tabIndex={interactive ? 0 : -1}
                >
                  <span className="app-task-checkbox" aria-hidden="true">
                    {isDone && <span className="app-task-check-fill" />}
                  </span>
                  <span className="app-task-label">{task.label}</span>
                </button>
              </li>
            );
          })}
        </ul>
      </div>

      {/* Bottom App Tab Bar */}
      <div
        className="app-tab-bar"
        style={{ opacity: chromeProgress }}
        aria-hidden="true"
      >
        <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
          <path d="M2 7L8 2L14 7V14H10V10H6V14H2V7Z" fill="#0A0A0A" />
        </svg>
        <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
          <rect x="2" y="3" width="12" height="11" stroke="#0A0A0A" strokeWidth="1.5" />
          <line x1="2" y1="6.5" x2="14" y2="6.5" stroke="#0A0A0A" strokeWidth="1.5" />
        </svg>
        <span className="app-tab-add">+</span>
        <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
          <rect x="2" y="9" width="2.5" height="5" fill="#0A0A0A" />
          <rect x="6.5" y="6" width="2.5" height="8" fill="#0A0A0A" />
          <rect x="11" y="3" width="2.5" height="11" fill="#0A0A0A" />
        </svg>
        <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
          <circle cx="8" cy="5.5" r="2.75" stroke="#0A0A0A" strokeWidth="1.5" />
          <path d="M3 14C3 11.2 5.2 9.5 8 9.5C10.8 9.5 13 11.2 13 14" stroke="#0A0A0A" strokeWidth="1.5" />
        </svg>
      </div>
    </div>
  );
};

export default ProductScreen;
