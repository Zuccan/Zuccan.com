import { useEffect } from 'react';

/**
 * Attempts to enter browser fullscreen when the website opens.
 * Because modern browsers require a user gesture for requestFullscreen(),
 * it tries immediately on load and falls back to the user's first interaction
 * (click, tap, or non-Escape keydown). Pressing Escape exits fullscreen cleanly
 * and prevents re-entering automatically for the rest of the session.
 */
export const useAutoFullscreen = () => {
  useEffect(() => {
    if (typeof document === 'undefined') return;
    const docEl = document.documentElement;
    const reqFs =
      docEl.requestFullscreen ||
      docEl.webkitRequestFullscreen ||
      docEl.mozRequestFullScreen ||
      docEl.msRequestFullscreen;

    if (!reqFs) return;

    let userExited = false;
    let enteredOnce = false;

    const getFullscreenElement = () =>
      document.fullscreenElement ||
      document.webkitFullscreenElement ||
      document.mozFullScreenElement ||
      document.msFullscreenElement;

    const enterFullscreen = () => {
      if (userExited || enteredOnce || getFullscreenElement()) return;
      try {
        const result = reqFs.call(docEl);
        if (result && typeof result.then === 'function') {
          result
            .then(() => {
              enteredOnce = true;
              removeGestureListeners();
            })
            .catch(() => {
              // Blocked until first user gesture; keep listeners active
            });
        } else {
          enteredOnce = true;
          removeGestureListeners();
        }
      } catch {
        // Ignore browser gesture-policy rejection until user interacts
      }
    };

    const onFirstGesture = (e) => {
      if (e.type === 'keydown' && e.key === 'Escape') {
        userExited = true;
        removeGestureListeners();
        return;
      }
      enterFullscreen();
    };

    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        userExited = true;
        removeGestureListeners();
        if (getFullscreenElement()) {
          const exitFs =
            document.exitFullscreen ||
            document.webkitExitFullscreen ||
            document.mozCancelFullScreen ||
            document.msExitFullscreen;
          if (exitFs) {
            try {
              const res = exitFs.call(document);
              if (res && typeof res.catch === 'function') res.catch(() => {});
            } catch {
              // Ignore
            }
          }
        }
      }
    };

    const onFullscreenChange = () => {
      if (getFullscreenElement()) {
        enteredOnce = true;
        removeGestureListeners();
      } else if (enteredOnce) {
        // User exited fullscreen (e.g. via Escape or browser UI) — respect their choice
        userExited = true;
      }
    };

    function removeGestureListeners() {
      window.removeEventListener('pointerdown', onFirstGesture, true);
      window.removeEventListener('keydown', onFirstGesture, true);
    }

    // 1. Try immediately on open (succeeds in kiosk/PWA/permissive contexts)
    enterFullscreen();

    // 2. Fallback to first user interaction for standard browser gesture policies
    window.addEventListener('pointerdown', onFirstGesture, { capture: true, passive: true });
    window.addEventListener('keydown', onFirstGesture, { capture: true, passive: true });
    window.addEventListener('keydown', onKeyDown, true);
    document.addEventListener('fullscreenchange', onFullscreenChange);
    document.addEventListener('webkitfullscreenchange', onFullscreenChange);

    return () => {
      removeGestureListeners();
      window.removeEventListener('keydown', onKeyDown, true);
      document.removeEventListener('fullscreenchange', onFullscreenChange);
      document.removeEventListener('webkitfullscreenchange', onFullscreenChange);
    };
  }, []);
};

