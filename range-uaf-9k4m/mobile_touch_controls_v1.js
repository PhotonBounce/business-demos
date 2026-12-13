/* mobile_touch_controls_v1.js -- Occupant Killer Multi-Touch Controls (Non-Overlapping Dock + Scoped Aim Zone) */
(function (global) {
  'use strict';

  const STYLE_ID = 'ok-mobile-controls-style-v1';
  const ROOT_ID = 'ok-mobile-controls-root-v1';

  const CSS = `
/* Inline tactical dock inside #okMobileDeckSlot (zero overlap with #vwrap, #eveHudBot, or #pb-arena-manifest-bar) */
#${ROOT_ID}.ok-docked {
  position: relative;
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 20px;
  padding: 10px max(16px, env(safe-area-inset-right, 0px)) max(10px, env(safe-area-inset-bottom, 0px)) max(16px, env(safe-area-inset-left, 0px));
  background: #070e18;
  border-top: 1px solid rgba(56, 189, 248, 0.25);
  border-bottom: 1px solid rgba(56, 189, 248, 0.25);
  box-sizing: border-box;
  pointer-events: auto;
  touch-action: none;
  user-select: none;
  -webkit-user-select: none;
  -webkit-touch-callout: none;
  font-family: system-ui, -apple-system, sans-serif;
}
#${ROOT_ID}.ok-docked .ok-actions-cluster {
  display: flex;
  align-items: center;
  gap: 20px;
  flex: 0 0 auto;
}
#${ROOT_ID}.ok-docked .ok-joy-base,
#${ROOT_ID}.ok-docked .ok-btn-fire,
#${ROOT_ID}.ok-docked .ok-btn-reload {
  position: relative;
  left: auto;
  right: auto;
  bottom: auto;
  flex: 0 0 auto;
}

/* Fallback fixed overlay mode for pages without #okMobileDeckSlot */
#${ROOT_ID}.ok-fixed {
  position: fixed;
  inset: 0;
  pointer-events: none;
  z-index: 9500;
  touch-action: none;
  user-select: none;
  -webkit-user-select: none;
  -webkit-touch-callout: none;
  font-family: system-ui, -apple-system, sans-serif;
}
#${ROOT_ID}.ok-fixed .ok-joy-base {
  position: absolute;
  left: max(20px, env(safe-area-inset-left));
  bottom: max(76px, calc(env(safe-area-inset-bottom) + 64px));
}
#${ROOT_ID}.ok-fixed .ok-actions-cluster {
  position: absolute;
  right: max(20px, env(safe-area-inset-right));
  bottom: max(78px, calc(env(safe-area-inset-bottom) + 66px));
  display: flex;
  align-items: center;
  gap: 20px;
}

/* Aim zone: strictly bounded inside #vwrap right half when mounted inside #vwrap */
.ok-aim-zone {
  position: absolute;
  top: 0;
  right: 0;
  bottom: 0;
  left: 48%;
  z-index: 15;
  pointer-events: auto;
  touch-action: none;
  box-sizing: border-box;
}
#${ROOT_ID}.ok-fixed .ok-aim-zone {
  top: max(64px, env(safe-area-inset-top));
  bottom: calc(210px + env(safe-area-inset-bottom));
}

.ok-joy-base {
  width: 124px;
  height: 124px;
  border-radius: 50%;
  background: rgba(16, 26, 40, 0.72);
  border: 2px solid rgba(125, 211, 252, 0.45);
  pointer-events: auto;
  touch-action: none;
  box-sizing: border-box;
  position: relative;
}
.ok-joy-puck {
  position: absolute;
  left: 50%;
  top: 50%;
  width: 54px;
  height: 54px;
  margin-left: -27px;
  margin-top: -27px;
  border-radius: 50%;
  background: rgba(235, 242, 248, 0.84);
  border: 2px solid rgba(255, 255, 255, 0.95);
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.45);
  pointer-events: none;
  transform: translate3d(0, 0, 0);
}
.ok-btn {
  border-radius: 50%;
  border: 2px solid rgba(255, 255, 255, 0.6);
  color: #fff;
  font-weight: 800;
  letter-spacing: 0.04em;
  display: flex;
  align-items: center;
  justify-content: center;
  pointer-events: auto;
  touch-action: none;
  box-sizing: border-box;
  transition: transform 60ms ease, background 60ms ease;
  cursor: pointer;
}
.ok-btn-fire {
  width: 72px;
  height: 72px;
  font-size: 13px;
  background: rgba(220, 38, 38, 0.88);
}
.ok-btn-fire.active {
  background: rgba(255, 71, 71, 0.98);
  transform: scale(0.94);
}
.ok-btn-reload {
  width: 54px;
  height: 54px;
  font-size: 11px;
  background: rgba(30, 41, 59, 0.92);
}
.ok-btn-reload.active {
  background: rgba(56, 103, 214, 0.96);
  transform: scale(0.94);
}

@media (max-width: 390px) {
  #${ROOT_ID}.ok-docked {
    padding: 8px max(12px, env(safe-area-inset-right, 0px)) max(8px, env(safe-area-inset-bottom, 0px)) max(12px, env(safe-area-inset-left, 0px));
    gap: 16px;
  }
  #${ROOT_ID}.ok-docked .ok-actions-cluster {
    gap: 18px;
  }
  .ok-joy-base {
    width: 108px;
    height: 108px;
  }
  .ok-joy-puck {
    width: 48px;
    height: 48px;
    margin-left: -24px;
    margin-top: -24px;
  }
  .ok-btn-fire {
    width: 66px;
    height: 66px;
  }
  .ok-btn-reload {
    width: 50px;
    height: 50px;
  }
}

@media (max-width: 340px) {
  #${ROOT_ID}.ok-docked {
    padding: 8px max(10px, env(safe-area-inset-right, 0px)) max(8px, env(safe-area-inset-bottom, 0px)) max(10px, env(safe-area-inset-left, 0px));
    gap: 12px;
  }
  #${ROOT_ID}.ok-docked .ok-actions-cluster {
    gap: 16px;
  }
  .ok-joy-base {
    width: 96px;
    height: 96px;
  }
  .ok-joy-puck {
    width: 44px;
    height: 44px;
    margin-left: -22px;
    margin-top: -22px;
  }
  .ok-btn-fire {
    width: 60px;
    height: 60px;
  }
  .ok-btn-reload {
    width: 48px;
    height: 48px;
  }
}

@media (max-height: 440px) {
  #${ROOT_ID}.ok-docked {
    padding: 4px max(16px, env(safe-area-inset-right, 0px)) max(4px, env(safe-area-inset-bottom, 0px)) max(16px, env(safe-area-inset-left, 0px));
  }
  #${ROOT_ID}.ok-docked .ok-actions-cluster {
    gap: 18px;
  }
  .ok-joy-base {
    width: 84px;
    height: 84px;
  }
  .ok-joy-puck {
    width: 38px;
    height: 38px;
    margin-left: -19px;
    margin-top: -19px;
  }
  .ok-btn-fire {
    width: 58px;
    height: 58px;
  }
  .ok-btn-reload {
    width: 48px;
    height: 48px;
  }
}
`;

  function createMobileControls(options) {
    const opts = Object.assign(
      {
        deadzoneRatio: 0.24,
        aimMicroDeadzonePx: 3,
        aimSensitivity: 0.0044,
        reloadDebounceMs: 250,
        onMove: null,
        onAim: null,
        onFireChange: null,
        onReload: null,
      },
      options || {}
    );

    const state = {
      mounted: false,
      mode: 'docked',
      move: { pointerId: null, x: 0, y: 0, keys: { w: false, a: false, s: false, d: false } },
      aim: { pointerId: null, lastX: 0, lastY: 0, totalDx: 0, totalDy: 0 },
      fire: { pointerId: null, active: false },
      reload: { lastTs: 0, count: 0 },
    };

    let rootEl = null;
    let joyBase = null;
    let joyPuck = null;
    let aimZone = null;
    let fireBtn = null;
    let reloadBtn = null;

    function emitKey(key, pressed) {
      if (state.move.keys[key] === pressed) return;
      state.move.keys[key] = pressed;
      try {
        global.dispatchEvent(
          new KeyboardEvent(pressed ? 'keydown' : 'keyup', {
            key: key,
            code: 'Key' + key.toUpperCase(),
            bubbles: true,
            cancelable: true,
          })
        );
      } catch (_) {
        /* headless fallback */
      }
    }

    function releaseAllMoveKeys() {
      emitKey('w', false);
      emitKey('a', false);
      emitKey('s', false);
      emitKey('d', false);
      state.move.x = 0;
      state.move.y = 0;
      if (joyPuck) joyPuck.style.transform = 'translate3d(0, 0, 0)';
      if (typeof opts.onMove === 'function') opts.onMove(0, 0);
    }

    function updateJoystickFromEvent(e) {
      const rect = joyBase.getBoundingClientRect();
      const cx = rect.left + rect.width * 0.5;
      const cy = rect.top + rect.height * 0.5;
      const maxR = Math.max(24, rect.width * 0.5);
      let dx = e.clientX - cx;
      let dy = e.clientY - cy;
      const dist = Math.hypot(dx, dy);
      if (dist > maxR) {
        dx = (dx / dist) * maxR;
        dy = (dy / dist) * maxR;
      }
      joyPuck.style.transform = `translate3d(${dx.toFixed(1)}px, ${dy.toFixed(1)}px, 0)`;
      const deadPx = maxR * opts.deadzoneRatio;
      if (dist < deadPx) {
        emitKey('w', false);
        emitKey('s', false);
        emitKey('a', false);
        emitKey('d', false);
        state.move.x = 0;
        state.move.y = 0;
      } else {
        const norm = (Math.min(dist, maxR) - deadPx) / (maxR - deadPx);
        const nx = (dx / Math.max(dist, 1e-4)) * norm;
        const ny = (dy / Math.max(dist, 1e-4)) * norm;
        state.move.x = Number(nx.toFixed(3));
        state.move.y = Number(ny.toFixed(3));
        emitKey('w', ny < -0.25);
        emitKey('s', ny > 0.25);
        emitKey('a', nx < -0.25);
        emitKey('d', nx > 0.25);
      }
      if (typeof opts.onMove === 'function') opts.onMove(state.move.x, state.move.y);
    }

    function bridgeFire(pressed) {
      if (state.fire.active === pressed) return;
      state.fire.active = pressed;
      if (fireBtn) fireBtn.classList.toggle('active', pressed);
      const target = document.getElementById('fire') || document.getElementById('eveFireBtn');
      if (target) {
        target.dispatchEvent(new PointerEvent(pressed ? 'pointerdown' : 'pointerup', { bubbles: true, cancelable: true }));
      }
      if (typeof opts.onFireChange === 'function') opts.onFireChange(pressed);
    }

    function bridgeReload() {
      const now = performance.now();
      if (now - state.reload.lastTs < opts.reloadDebounceMs) return;
      state.reload.lastTs = now;
      state.reload.count += 1;
      if (reloadBtn) {
        reloadBtn.classList.add('active');
        setTimeout(() => reloadBtn && reloadBtn.classList.remove('active'), 140);
      }
      const target = document.getElementById('reload') || document.getElementById('eveReloadBtn');
      if (target) target.click();
      if (typeof opts.onReload === 'function') opts.onReload(state.reload.count);
    }

    function bridgeAim(dx, dy) {
      if (Math.hypot(dx, dy) < opts.aimMicroDeadzonePx) return;
      state.aim.totalDx += dx;
      state.aim.totalDy += dy;
      const yawEl = document.getElementById('yaw');
      if (yawEl && !opts.onAim) {
        const cur = parseFloat(yawEl.value) || 0;
        const mn = parseFloat(yawEl.min) || -60;
        const mx = parseFloat(yawEl.max) || 60;
        const next = Math.max(mn, Math.min(mx, cur + dx * 0.22));
        yawEl.value = String(next.toFixed(1));
        yawEl.dispatchEvent(new Event('input', { bubbles: true }));
      }
      if (typeof opts.onAim === 'function') {
        opts.onAim(dx * opts.aimSensitivity, dy * opts.aimSensitivity, dx, dy);
      }
    }

    function onWindowBlur() {
      state.move.pointerId = null;
      state.aim.pointerId = null;
      state.fire.pointerId = null;
      releaseAllMoveKeys();
      bridgeFire(false);
    }

    function mount() {
      if (state.mounted) return;
      if (!document.getElementById(STYLE_ID)) {
        const st = document.createElement('style');
        st.id = STYLE_ID;
        st.textContent = CSS;
        document.head.appendChild(st);
      }
      const deckSlot = document.getElementById('okMobileDeckSlot');
      const vwrap = document.getElementById('vwrap');
      const useDocked = Boolean(deckSlot && vwrap);
      state.mode = useDocked ? 'docked' : 'fixed';

      rootEl = document.createElement('div');
      rootEl.id = ROOT_ID;
      rootEl.className = useDocked ? 'ok-docked' : 'ok-fixed';
      rootEl.setAttribute('aria-label', 'Mobile Touch Controls');

      aimZone = document.createElement('div');
      aimZone.className = 'ok-aim-zone';
      aimZone.dataset.control = 'aim';

      joyBase = document.createElement('div');
      joyBase.className = 'ok-joy-base';
      joyBase.dataset.control = 'move';
      joyPuck = document.createElement('div');
      joyPuck.className = 'ok-joy-puck';
      joyBase.appendChild(joyPuck);

      const cluster = document.createElement('div');
      cluster.className = 'ok-actions-cluster';

      reloadBtn = document.createElement('button');
      reloadBtn.type = 'button';
      reloadBtn.className = 'ok-btn ok-btn-reload';
      reloadBtn.dataset.control = 'reload';
      reloadBtn.textContent = 'RLD';

      fireBtn = document.createElement('button');
      fireBtn.type = 'button';
      fireBtn.className = 'ok-btn ok-btn-fire';
      fireBtn.dataset.control = 'fire';
      fireBtn.textContent = 'FIRE';

      cluster.appendChild(reloadBtn);
      cluster.appendChild(fireBtn);
      rootEl.appendChild(joyBase);
      rootEl.appendChild(cluster);

      if (useDocked) {
        vwrap.appendChild(aimZone);
        deckSlot.hidden = false;
        deckSlot.appendChild(rootEl);
      } else {
        rootEl.appendChild(aimZone);
        document.body.appendChild(rootEl);
      }
      document.body.classList.add('ok-mobile-mounted');

      // 1. Move Joystick (isolated pointerId)
      joyBase.addEventListener('pointerdown', (e) => {
        if (state.move.pointerId !== null) return;
        e.preventDefault();
        state.move.pointerId = e.pointerId;
        try { joyBase.setPointerCapture(e.pointerId); } catch (_) {}
        updateJoystickFromEvent(e);
      });
      joyBase.addEventListener('pointermove', (e) => {
        if (e.pointerId !== state.move.pointerId) return;
        e.preventDefault();
        updateJoystickFromEvent(e);
      });
      const endMove = (e) => {
        if (e.pointerId !== state.move.pointerId) return;
        state.move.pointerId = null;
        releaseAllMoveKeys();
      };
      joyBase.addEventListener('pointerup', endMove);
      joyBase.addEventListener('pointercancel', endMove);

      // 2. Aim Drag Zone (isolated pointerId)
      aimZone.addEventListener('pointerdown', (e) => {
        if (state.aim.pointerId !== null) return;
        e.preventDefault();
        state.aim.pointerId = e.pointerId;
        state.aim.lastX = e.clientX;
        state.aim.lastY = e.clientY;
        try { aimZone.setPointerCapture(e.pointerId); } catch (_) {}
      });
      aimZone.addEventListener('pointermove', (e) => {
        if (e.pointerId !== state.aim.pointerId) return;
        e.preventDefault();
        const dx = e.clientX - state.aim.lastX;
        const dy = e.clientY - state.aim.lastY;
        state.aim.lastX = e.clientX;
        state.aim.lastY = e.clientY;
        bridgeAim(dx, dy);
      });
      const endAim = (e) => {
        if (e.pointerId !== state.aim.pointerId) return;
        state.aim.pointerId = null;
      };
      aimZone.addEventListener('pointerup', endAim);
      aimZone.addEventListener('pointercancel', endAim);

      // 3. Fire Button (isolated pointerId, hold + tap)
      fireBtn.addEventListener('pointerdown', (e) => {
        if (state.fire.pointerId !== null) return;
        e.preventDefault();
        state.fire.pointerId = e.pointerId;
        try { fireBtn.setPointerCapture(e.pointerId); } catch (_) {}
        bridgeFire(true);
      });
      const endFire = (e) => {
        if (e.pointerId !== state.fire.pointerId) return;
        state.fire.pointerId = null;
        bridgeFire(false);
      };
      fireBtn.addEventListener('pointerup', endFire);
      fireBtn.addEventListener('pointercancel', endFire);

      // 4. Reload Button (debounced tap)
      reloadBtn.addEventListener('pointerdown', (e) => {
        e.preventDefault();
        bridgeReload();
      });

      global.addEventListener('blur', onWindowBlur);
      state.mounted = true;
    }

    function unmount() {
      if (!state.mounted) return;
      onWindowBlur();
      global.removeEventListener('blur', onWindowBlur);
      if (aimZone && aimZone.parentNode) aimZone.parentNode.removeChild(aimZone);
      if (rootEl && rootEl.parentNode) rootEl.parentNode.removeChild(rootEl);
      const deckSlot = document.getElementById('okMobileDeckSlot');
      if (deckSlot) deckSlot.hidden = true;
      document.body.classList.remove('ok-mobile-mounted');
      rootEl = joyBase = joyPuck = aimZone = fireBtn = reloadBtn = null;
      state.mounted = false;
    }

    function getLayoutMetrics() {
      if (!state.mounted) return null;
      const rectObj = (el) => {
        if (!el) return null;
        const r = el.getBoundingClientRect();
        return { x: Math.round(r.left), y: Math.round(r.top), w: Math.round(r.width), h: Math.round(r.height) };
      };
      const vw = global.innerWidth;
      const vh = global.innerHeight;
      const controls = {
        move: rectObj(joyBase),
        aim: rectObj(aimZone),
        fire: rectObj(fireBtn),
        reload: rectObj(reloadBtn),
      };
      const clippedControls = Object.entries(controls)
        .filter(([, b]) => b && (b.x < 0 || b.y < 0 || (b.x + b.w) > vw || (b.y + b.h) > vh))
        .map(([name, b]) => ({ name, box: b }));
      const hudTopEl = document.getElementById('eveHudTop');
      const hudBotEl = document.getElementById('eveHudBot');
      const vwrapEl = document.getElementById('vwrap');
      return {
        mode: state.mode,
        viewport: { w: vw, h: vh },
        move: controls.move,
        aim: controls.aim,
        fire: controls.fire,
        reload: controls.reload,
        hudTop: rectObj(hudTopEl),
        vwrap: rectObj(vwrapEl),
        hudBot: rectObj(hudBotEl),
        clippedControls,
        allInViewport: clippedControls.length === 0,
      };
    }

    return {
      mount,
      unmount,
      getState: () => JSON.parse(JSON.stringify(state)),
      getLayoutMetrics,
    };
  }

  const instance = createMobileControls();
  global.OKMobileControls = instance;

  const shouldAutoMount = () => {
    const qs = (global.location && global.location.search) || '';
    if (qs.includes('mobile=1')) return true;
    if (qs.includes('mobile=0')) return false;
    return Boolean(
      (global.matchMedia && global.matchMedia('(pointer: coarse)').matches) ||
      (('ontouchstart' in global) && global.innerWidth <= 920)
    );
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => { if (shouldAutoMount()) instance.mount(); });
  } else if (shouldAutoMount()) {
    instance.mount();
  }
})(window);
