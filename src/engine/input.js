/* ==========================================================================
   MAGNESIA CHRONICLES — Sistem Kontrol Hybrid (PC Keyboard/Mouse + Android Touch)
   Memisahkan input dari logika game melalui objek inputState terpusat.
   ========================================================================== */
(function () {
  const MC = (window.MC = window.MC || {});

  const inputState = {
    up: false,
    down: false,
    left: false,
    right: false,
    action: false,
    skill: false,
    analogX: 0,
    analogY: 0
  };

  let dpadTouchId = null;
  let bound = false;

  function isTypingInForm() {
    const el = document.activeElement;
    if (!el) return false;
    const tag = el.tagName;
    return tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT';
  }

  function isGameWorldActive() {
    const gs = document.getElementById('game-screen');
    return Boolean(gs && gs.classList.contains('active'));
  }

  function isGameplayInputLocked() {
    if (!isGameWorldActive()) return true;
    if (MC.Modals && MC.Modals.isOpen()) return true;
    if (isTypingInForm()) return true;
    return false;
  }

  function resetState() {
    inputState.up = false;
    inputState.down = false;
    inputState.left = false;
    inputState.right = false;
    inputState.action = false;
    inputState.skill = false;
    inputState.analogX = 0;
    inputState.analogY = 0;
    dpadTouchId = null;
    const knob = document.getElementById('touch-dpad-knob');
    if (knob) {
      knob.style.transform = 'translate(-50%, -50%)';
    }
    document.querySelectorAll('.touch-btn.pressed').forEach((b) => {
      b.classList.remove('pressed');
    });
  }

  function syncKeyboardDir(key, down) {
    switch (key) {
      case 'w':
      case 'arrowup':
        inputState.up = down;
        break;
      case 's':
      case 'arrowdown':
        inputState.down = down;
        break;
      case 'a':
      case 'arrowleft':
        inputState.left = down;
        break;
      case 'd':
      case 'arrowright':
        inputState.right = down;
        break;
      case ' ':
        inputState.action = down;
        break;
      case '2':
        inputState.skill = down;
        break;
    }
  }

  function bindKeyboard() {
    window.addEventListener('keydown', (e) => {
      if (isTypingInForm()) {
        if (e.key === 'Escape') document.activeElement.blur();
        return;
      }

      if (!isGameWorldActive()) {
        resetState();
        return;
      }

      const k = e.key.toLowerCase();

      if (k === 'escape') {
        if (MC.Modals.isOpen()) MC.Modals.close();
        return;
      }
      if (k === 'e') { MC.Modals.open('equip'); return; }
      if (k === 'i') { MC.Modals.open('inventory'); return; }
      if (k === 'c') { MC.Modals.open('forge'); return; }
      if (k === 'l') { MC.Modals.open('quests'); return; }
      if (k === 'k') { MC.Modals.open('codex'); return; }
      if (k === 'p') { MC.Modals.open('ranking'); return; }
      if (k === 'm') {
        const muted = MC.Audio.toggleMute();
        const lbl = document.getElementById('audio-label');
        if (lbl) lbl.textContent = muted ? 'Bisu' : 'Suara';
        return;
      }
      if (k === 'enter') {
        const chatInp = document.getElementById('chat-input');
        if (chatInp && !MC.Modals.isOpen()) chatInp.focus();
        return;
      }

      if (MC.Modals.isOpen()) {
        resetState();
        return;
      }

      syncKeyboardDir(k, true);

      if (k === 'q') {
        MC.Game.togglePolarity();
      } else if (k === 'f') {
        MC.Game.interactNearby();
      } else if (k === ' ' || k === '1') {
        e.preventDefault();
        MC.Game.triggerHotbar('attack');
      } else if (k === '2') {
        MC.Game.triggerHotbar('pole');
      } else if (k === '3') {
        MC.Game.triggerHotbar('flux');
      } else if (k === '4') {
        MC.Game.triggerHotbar('electro');
      } else if (k === 'h') {
        MC.Game.triggerHotbar('heal');
      } else if (k === '5') {
        MC.Game.triggerHotbar('hp_pot');
      } else if (k === '6') {
        MC.Game.triggerHotbar('mp_pot');
      } else if (k === '7') {
        MC.Game.triggerHotbar('scan');
      } else if (k === '8') {
        MC.Game.triggerHotbar('scroll');
      }
    });

    window.addEventListener('keyup', (e) => {
      syncKeyboardDir(e.key.toLowerCase(), false);
    });

    window.addEventListener('blur', resetState);
  }

  function updateDpadFromTouch(touch, baseEl, knobEl) {
    const rect = baseEl.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const maxRadius = rect.width * 0.36;

    const dx = touch.clientX - cx;
    const dy = touch.clientY - cy;
    const dist = Math.hypot(dx, dy);
    const clamped = Math.min(dist, maxRadius);
    const angle = Math.atan2(dy, dx);

    const kx = dist > 0 ? Math.cos(angle) * clamped : 0;
    const ky = dist > 0 ? Math.sin(angle) * clamped : 0;

    if (knobEl) {
      knobEl.style.transform = `translate(calc(-50% + ${Math.round(kx)}px), calc(-50% + ${Math.round(ky)}px))`;
    }

    const normX = maxRadius > 0 ? kx / maxRadius : 0;
    const normY = maxRadius > 0 ? ky / maxRadius : 0;
    const deadzone = 0.22;

    inputState.analogX = Math.abs(normX) > deadzone ? normX : 0;
    inputState.analogY = Math.abs(normY) > deadzone ? normY : 0;
    inputState.left = normX < -deadzone;
    inputState.right = normX > deadzone;
    inputState.up = normY < -deadzone;
    inputState.down = normY > deadzone;
  }

  function bindTouchControls() {
    const dpad = document.getElementById('touch-dpad');
    const knob = document.getElementById('touch-dpad-knob');

    if (dpad) {
      dpad.addEventListener(
        'touchstart',
        (e) => {
          if (isGameplayInputLocked()) return;
          e.preventDefault();
          e.stopPropagation();
          if (dpadTouchId === null && e.changedTouches.length > 0) {
            const t = e.changedTouches[0];
            dpadTouchId = t.identifier;
            updateDpadFromTouch(t, dpad, knob);
          }
        },
        { passive: false }
      );

      dpad.addEventListener(
        'touchmove',
        (e) => {
          if (isGameplayInputLocked()) return;
          e.preventDefault();
          e.stopPropagation();
          for (let i = 0; i < e.changedTouches.length; i++) {
            const t = e.changedTouches[i];
            if (t.identifier === dpadTouchId) {
              updateDpadFromTouch(t, dpad, knob);
              break;
            }
          }
        },
        { passive: false }
      );

      const releaseDpad = (e) => {
        e.preventDefault();
        e.stopPropagation();
        for (let i = 0; i < e.changedTouches.length; i++) {
          if (e.changedTouches[i].identifier === dpadTouchId) {
            dpadTouchId = null;
            inputState.analogX = 0;
            inputState.analogY = 0;
            inputState.up = false;
            inputState.down = false;
            inputState.left = false;
            inputState.right = false;
            if (knob) knob.style.transform = 'translate(-50%, -50%)';
            break;
          }
        }
      };

      dpad.addEventListener('touchend', releaseDpad, { passive: false });
      dpad.addEventListener('touchcancel', releaseDpad, { passive: false });
    }

    // Virtual Action Buttons (Multi-touch independent)
    const activeBtnTouches = new Map();

    document.querySelectorAll('[data-taction]').forEach((btn) => {
      const act = btn.dataset.taction;

      btn.addEventListener(
        'touchstart',
        (e) => {
          if (isGameplayInputLocked()) return;
          e.preventDefault();
          e.stopPropagation();
          for (let i = 0; i < e.changedTouches.length; i++) {
            activeBtnTouches.set(e.changedTouches[i].identifier, act);
          }
          btn.classList.add('pressed');

          if (act === 'attack') {
            inputState.action = true;
            MC.Game.triggerHotbar('attack');
          } else if (act === 'pole') {
            inputState.skill = true;
            MC.Game.triggerHotbar('pole');
          } else if (act === 'flux') {
            MC.Game.triggerHotbar('flux');
          } else if (act === 'electro') {
            MC.Game.triggerHotbar('electro');
          } else if (act === 'heal') {
            MC.Game.triggerHotbar('heal');
          } else if (act === 'poleSwitch') {
            MC.Game.togglePolarity();
          } else if (act === 'interact') {
            MC.Game.interactNearby();
          }
        },
        { passive: false }
      );

      btn.addEventListener(
        'touchmove',
        (e) => {
          e.preventDefault();
          e.stopPropagation();
        },
        { passive: false }
      );

      const releaseBtn = (e) => {
        e.preventDefault();
        e.stopPropagation();
        for (let i = 0; i < e.changedTouches.length; i++) {
          activeBtnTouches.delete(e.changedTouches[i].identifier);
        }
        btn.classList.remove('pressed');
        if (act === 'attack') inputState.action = false;
        if (act === 'pole') inputState.skill = false;
      };

      btn.addEventListener('touchend', releaseBtn, { passive: false });
      btn.addEventListener('touchcancel', releaseBtn, { passive: false });
    });
  }

  MC.Input = {
    state: inputState,

    init() {
      if (bound) return;
      bound = true;
      bindKeyboard();
      bindTouchControls();
    },

    reset: resetState,
    isLocked: isGameplayInputLocked,

    getMoveVector() {
      if (isGameplayInputLocked()) return { x: 0, y: 0 };

      let ix = inputState.analogX;
      let iy = inputState.analogY;

      if (ix === 0 && iy === 0) {
        if (inputState.up) iy -= 1;
        if (inputState.down) iy += 1;
        if (inputState.left) ix -= 1;
        if (inputState.right) ix += 1;
      }

      const len = Math.hypot(ix, iy);
      if (len > 1) {
        return { x: ix / len, y: iy / len };
      }
      if (len > 0.01 && Math.abs(inputState.analogX) === 0 && Math.abs(inputState.analogY) === 0) {
        return { x: ix / len, y: iy / len };
      }
      return { x: ix, y: iy };
    }
  };
})();
