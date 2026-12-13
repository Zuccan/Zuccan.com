import React, { useRef } from 'react';
import { animate } from 'animejs';
import { useTheme } from '../../../context/ThemeContext';

/**
 * Custom square-pixel theme toggle button for Zuccano's dual-theme system.
 * - Light mode: 7x7 square-pixel sun (click to switch to dark)
 * - Dark mode: 7x7 square-pixel crescent (click to switch to light)
 */
export const ThemeToggle = () => {
  const { theme, toggleTheme } = useTheme();
  const iconRef = useRef(null);
  const isDark = theme === 'dark';

  const handleClick = () => {
    if (iconRef.current) {
      animate(iconRef.current, {
        rotate: [0, 90],
        scale: [1, 0.84, 1],
        duration: 280,
        ease: 'out(3)',
      });
    }
    toggleTheme();
  };

  return (
    <button
      type="button"
      className="theme-pixel-toggle"
      onClick={handleClick}
      aria-label={isDark ? 'Switch to light theme' : 'Switch to dark theme'}
      aria-pressed={isDark}
      title={isDark ? 'Switch to light theme' : 'Switch to dark theme'}
      data-theme-toggle
    >
      <svg
        ref={iconRef}
        width="20"
        height="20"
        viewBox="0 0 21 21"
        fill="none"
        aria-hidden="true"
        shapeRendering="crispEdges"
        className="theme-toggle-svg"
      >
        {isDark ? (
          /* Square-pixel crescent moon */
          <>
            <rect x="9" y="3" width="6" height="3" fill="currentColor" />
            <rect x="6" y="6" width="3" height="3" fill="currentColor" />
            <rect x="3" y="9" width="3" height="6" fill="currentColor" />
            <rect x="6" y="15" width="3" height="3" fill="currentColor" />
            <rect x="9" y="15" width="6" height="3" fill="currentColor" />
            <rect x="15" y="12" width="3" height="3" fill="currentColor" />
            <rect x="15" y="6" width="3" height="3" fill="var(--brand-red, #FF0000)" />
          </>
        ) : (
          /* Square-pixel sun */
          <>
            <rect x="9" y="0" width="3" height="3" fill="currentColor" />
            <rect x="9" y="18" width="3" height="3" fill="currentColor" />
            <rect x="0" y="9" width="3" height="3" fill="currentColor" />
            <rect x="18" y="9" width="3" height="3" fill="currentColor" />
            <rect x="3" y="3" width="3" height="3" fill="currentColor" />
            <rect x="15" y="3" width="3" height="3" fill="currentColor" />
            <rect x="3" y="15" width="3" height="3" fill="currentColor" />
            <rect x="15" y="15" width="3" height="3" fill="currentColor" />
            <rect x="6" y="6" width="9" height="9" fill="currentColor" />
            <rect x="9" y="9" width="3" height="3" fill="var(--brand-red, #FF0000)" />
          </>
        )}
      </svg>
    </button>
  );
};

export default ThemeToggle;
