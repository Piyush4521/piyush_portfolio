/**
 * Unified Adaptive Animation & Graphics Engine (A01, A02, A11, A15)
 * Adapts interactions across standard, lightweight, and reduced-motion modes
 * using local capability hints, viewport, pointer type, and page visibility.
 */

const modeListeners = new Set();
let initializedGlobalListeners = false;

export function prefersReducedMotion() {
  return (
    typeof window !== 'undefined' &&
    window.matchMedia &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );
}

export function hasFinePointer() {
  return (
    typeof window !== 'undefined' &&
    window.matchMedia &&
    window.matchMedia('(pointer: fine) and (hover: hover)').matches
  );
}

/**
 * Determines the current adaptive graphics mode:
 * - 'reduced': OS/browser prefers-reduced-motion is active
 * - 'lightweight': touch/coarse pointer, narrow viewport, Save-Data, or low core hint
 * - 'standard': capable fine-pointer environment without reduced-motion
 */
export function getGraphicsMode() {
  if (prefersReducedMotion()) return 'reduced';
  if (typeof window === 'undefined') return 'lightweight';

  const fine = hasFinePointer();
  const narrow = window.innerWidth < 900;
  const saveData = Boolean(navigator.connection && navigator.connection.saveData);
  const lowCores =
    typeof navigator.hardwareConcurrency === 'number' &&
    navigator.hardwareConcurrency > 0 &&
    navigator.hardwareConcurrency <= 2;

  if (!fine || narrow || saveData || lowCores) {
    return 'lightweight';
  }
  return 'standard';
}

export function syncGraphicsModeAttribute() {
  if (typeof document === 'undefined') return 'lightweight';
  const mode = getGraphicsMode();
  document.documentElement.dataset.graphicsMode = mode;
  return mode;
}

export function subscribeGraphicsCapabilities(callback) {
  if (typeof callback !== 'function') return () => {};
  modeListeners.add(callback);

  if (!initializedGlobalListeners && typeof window !== 'undefined') {
    initializedGlobalListeners = true;
    const notify = () => {
      const mode = syncGraphicsModeAttribute();
      modeListeners.forEach((fn) => {
        try {
          fn(mode);
        } catch {
          // Isolate listener errors
        }
      });
    };

    const rmQuery = window.matchMedia?.('(prefers-reduced-motion: reduce)');
    const ptrQuery = window.matchMedia?.('(pointer: fine) and (hover: hover)');
    rmQuery?.addEventListener?.('change', notify);
    ptrQuery?.addEventListener?.('change', notify);
    window.addEventListener('resize', notify, { passive: true });
    if (navigator.connection?.addEventListener) {
      navigator.connection.addEventListener('change', notify);
    }
  }

  callback(syncGraphicsModeAttribute());
  return () => modeListeners.delete(callback);
}

/**
 * Shared fine-pointer perspective tilt helper.
 * Automatically disables and resets transforms outside 'standard' graphics mode.
 */
export function bindPointerTilt(el, { maxDeg = 5, perspective = 950, onMoveExtra, onLeaveExtra } = {}) {
  if (!el) return () => {};
  let active = getGraphicsMode() === 'standard';

  const handleMove = (e) => {
    if (!active) return;
    const rect = el.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    el.style.transform = `perspective(${perspective}px) rotateX(${(-ny * maxDeg * 2).toFixed(2)}deg) rotateY(${(nx * maxDeg * 2).toFixed(2)}deg)`;
    if (onMoveExtra) onMoveExtra(nx + 0.5, ny + 0.5, e, rect);
  };

  const handleLeave = () => {
    el.style.transform = '';
    if (onLeaveExtra) onLeaveExtra();
  };

  el.addEventListener('mousemove', handleMove);
  el.addEventListener('mouseleave', handleLeave);

  const unsub = subscribeGraphicsCapabilities((mode) => {
    active = mode === 'standard';
    if (!active) handleLeave();
  });

  return () => {
    el.removeEventListener('mousemove', handleMove);
    el.removeEventListener('mouseleave', handleLeave);
    handleLeave();
    unsub();
  };
}

export function initScrollProgress(barEl) {
  if (!barEl) return () => {};
  let ticking = false;

  const update = () => {
    ticking = false;
    const doc = document.documentElement;
    const max = doc.scrollHeight - window.innerHeight;
    const ratio = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
    barEl.style.transform = `scaleX(${ratio.toFixed(4)})`;
  };

  const onScroll = () => {
    if (!ticking) {
      ticking = true;
      requestAnimationFrame(update);
    }
  };

  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll, { passive: true });
  update();

  return () => {
    window.removeEventListener('scroll', onScroll);
    window.removeEventListener('resize', onScroll);
  };
}

export function initScrollReveals() {
  const targets = [...document.querySelectorAll('.chapter, .exp-card, .achievement-card')];
  if (!targets.length) return () => {};

  if (prefersReducedMotion() || !('IntersectionObserver' in window)) {
    targets.forEach((el) => el.classList.add('is-revealed'));
    return () => {};
  }

  targets.forEach((el) => el.classList.add('reveal-ready'));

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-revealed');
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.08, rootMargin: '0px 0px -24px 0px' }
  );

  targets.forEach((el) => observer.observe(el));

  const unsub = subscribeGraphicsCapabilities((mode) => {
    if (mode === 'reduced') {
      targets.forEach((el) => {
        el.classList.add('is-revealed');
        observer.unobserve(el);
      });
    }
  });

  return () => {
    observer.disconnect();
    unsub();
  };
}

export function initHeroLayeredMotion() {
  const frame = document.querySelector('.portrait-frame');
  if (!frame) return () => {};
  return bindPointerTilt(frame, { maxDeg: 2, perspective: 1000 });
}

/**
 * Interactive 3D Engineering Core (A02) — Conceptual 3-layer stack module.
 * Adapts to Standard, Lightweight, and Reduced-Motion modes without removing manual controls.
 */
export function mountEngineeringCore3D(container) {
  if (!container) return () => {};

  let mode = getGraphicsMode();
  let rx = 24;
  let ry = -28;
  let isHovered = false;
  let isVisible = true;
  let autoSpin = mode === 'standard';
  let rafId = null;

  container.innerHTML = `
    <div class="core3d-card">
      <div class="core3d-head">
        <span class="core3d-badge">CONCEPTUAL 3D STACK · INTERACTIVE</span>
        <div class="core3d-controls">
          <button type="button" class="core3d-btn" data-core-action="rotate" aria-label="Rotate 3D engineering core 45 degrees">Rotate</button>
          <button type="button" class="core3d-btn" data-core-action="reset" aria-label="Reset 3D engineering core angle">Reset</button>
        </div>
      </div>

      <div class="core3d-viewport" tabindex="0" aria-label="Conceptual 3D layered engineering module representing Web/AI, API Bus, and Embedded Hardware. Use left and right arrow keys to rotate.">
        <div class="core3d-assembly" id="core3d-assembly">
          <div class="core3d-layer layer-top">
            <span class="layer-tag">L3</span>
            <span class="layer-name">WEB &amp; AI UI</span>
          </div>
          <div class="core3d-layer layer-mid">
            <span class="layer-tag">L2</span>
            <span class="layer-name">API &amp; DATA BUS</span>
          </div>
          <div class="core3d-layer layer-bot">
            <span class="layer-tag">L1</span>
            <span class="layer-name">ESP32 &amp; ACTUATORS</span>
          </div>
        </div>
      </div>
    </div>
  `;

  const viewport = container.querySelector('.core3d-viewport');
  const assembly = container.querySelector('#core3d-assembly');
  const rotateBtn = container.querySelector('[data-core-action="rotate"]');
  const resetBtn = container.querySelector('[data-core-action="reset"]');

  const applyTransform = () => {
    if (!assembly) return;
    assembly.style.transform = `rotateX(${rx.toFixed(1)}deg) rotateY(${ry.toFixed(1)}deg)`;
  };

  const stopLoop = () => {
    if (rafId) {
      cancelAnimationFrame(rafId);
      rafId = null;
    }
  };

  const loop = () => {
    if (!autoSpin || isHovered || !isVisible || document.hidden || mode !== 'standard') {
      rafId = null;
      return;
    }
    ry = (ry + 0.18) % 360;
    applyTransform();
    rafId = requestAnimationFrame(loop);
  };

  const startLoop = () => {
    if (!rafId && autoSpin && !isHovered && isVisible && !document.hidden && mode === 'standard') {
      rafId = requestAnimationFrame(loop);
    }
  };

  if (viewport) {
    viewport.addEventListener('mousemove', (e) => {
      if (mode !== 'standard') return;
      isHovered = true;
      const rect = viewport.getBoundingClientRect();
      const nx = (e.clientX - rect.left) / rect.width - 0.5;
      const ny = (e.clientY - rect.top) / rect.height - 0.5;
      rx = 24 - ny * 22;
      ry = -28 + nx * 36;
      applyTransform();
    });

    viewport.addEventListener('mouseleave', () => {
      isHovered = false;
      startLoop();
    });

    viewport.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowRight') {
        e.preventDefault();
        autoSpin = false;
        ry = (ry + 20) % 360;
        applyTransform();
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        autoSpin = false;
        ry = (ry - 20 + 360) % 360;
        applyTransform();
      }
    });
  }

  rotateBtn?.addEventListener('click', () => {
    autoSpin = false;
    stopLoop();
    ry = (ry + 45) % 360;
    applyTransform();
  });

  resetBtn?.addEventListener('click', () => {
    rx = 24;
    ry = -28;
    autoSpin = mode === 'standard';
    applyTransform();
    startLoop();
  });

  const unsubMode = subscribeGraphicsCapabilities((nextMode) => {
    mode = nextMode;
    autoSpin = mode === 'standard';
    if (mode !== 'standard') {
      stopLoop();
    } else {
      startLoop();
    }
  });

  const visObserver =
    'IntersectionObserver' in window
      ? new IntersectionObserver(
          (entries) => {
            isVisible = entries[0]?.isIntersecting ?? true;
            if (isVisible) startLoop();
            else stopLoop();
          },
          { threshold: 0.1 }
        )
      : null;

  if (visObserver) visObserver.observe(container);

  const onVisChange = () => {
    if (document.hidden) stopLoop();
    else if (isVisible) startLoop();
  };
  document.addEventListener('visibilitychange', onVisChange);

  applyTransform();
  startLoop();

  return () => {
    autoSpin = false;
    stopLoop();
    unsubMode();
    visObserver?.disconnect();
    document.removeEventListener('visibilitychange', onVisChange);
  };
}
