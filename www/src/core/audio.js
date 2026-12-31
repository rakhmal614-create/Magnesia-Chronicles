/* ==========================================================================
   MAGNESIA CHRONICLES — 8-Bit / 16-Bit Chiptune Synthesizer (Web Audio API)
   Tanpa file audio eksternal — ringan dan jalan offline!
   ========================================================================== */
(function () {
  const MC = (window.MC = window.MC || {});

  let ctx = null;
  let muted = false;
  let bgmTimer = null;
  let currentTrack = null;
  let stepIdx = 0;

  function ensureCtx() {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
    }
    if (ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
    return ctx;
  }

  function playTone(freq, duration, type, volume, slideTo, delay) {
    if (muted) return;
    const ac = ensureCtx();
    if (!ac) return;
    const start = ac.currentTime + (delay || 0);
    const osc = ac.createOscillator();
    const gain = ac.createGain();
    osc.type = type || 'square';
    osc.frequency.setValueAtTime(freq, start);
    if (slideTo) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), start + duration);
    }
    const vol = volume || 0.08;
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.linearRampToValueAtTime(vol, start + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
    osc.connect(gain);
    gain.connect(ac.destination);
    osc.start(start);
    osc.stop(start + duration + 0.02);
  }

  const TRACKS = {
    town: {
      tempoMs: 260,
      lead: [523, 0, 659, 587, 523, 0, 392, 440, 494, 0, 523, 659, 784, 0, 659, 587],
      bass: [261, 392, 261, 392, 220, 330, 220, 330, 196, 294, 247, 294, 261, 392, 261, 330]
    },
    field: {
      tempoMs: 185,
      lead: [440, 523, 659, 0, 587, 523, 494, 440, 523, 659, 784, 0, 659, 587, 523, 659],
      bass: [220, 220, 330, 220, 196, 196, 294, 196, 174, 174, 261, 174, 196, 247, 294, 247]
    },
    boss: {
      tempoMs: 145,
      lead: [330, 349, 392, 330, 440, 392, 349, 330, 294, 330, 349, 392, 523, 494, 440, 392],
      bass: [110, 110, 165, 110, 131, 131, 196, 131, 147, 147, 220, 147, 165, 165, 247, 165]
    }
  };

  function tickBgm() {
    if (muted || !currentTrack) return;
    const t = TRACKS[currentTrack] || TRACKS.town;
    const i = stepIdx % t.lead.length;
    const leadNote = t.lead[i];
    const bassNote = t.bass[i];
    if (leadNote > 0) {
      playTone(leadNote, (t.tempoMs / 1000) * 0.82, 'square', 0.028);
    }
    if (bassNote > 0) {
      playTone(bassNote, (t.tempoMs / 1000) * 0.9, 'triangle', 0.036);
    }
    stepIdx++;
  }

  MC.Audio = {
    isMuted() {
      return muted;
    },

    toggleMute() {
      muted = !muted;
      if (muted && bgmTimer) {
        clearInterval(bgmTimer);
        bgmTimer = null;
      } else if (!muted && currentTrack) {
        this.playBgm(currentTrack, true);
      }
      return muted;
    },

    playBgm(trackName, forceRestart) {
      if (currentTrack === trackName && bgmTimer && !forceRestart) return;
      currentTrack = trackName;
      if (bgmTimer) clearInterval(bgmTimer);
      bgmTimer = null;
      if (muted) return;
      const t = TRACKS[trackName] || TRACKS.town;
      stepIdx = 0;
      bgmTimer = setInterval(tickBgm, t.tempoMs);
    },

    stopBgm() {
      if (bgmTimer) clearInterval(bgmTimer);
      bgmTimer = null;
      currentTrack = null;
    },

    sfx(name) {
      if (muted) return;
      switch (name) {
        case 'click':
          playTone(680, 0.05, 'square', 0.05, 860);
          break;
        case 'hit':
          playTone(190, 0.09, 'sawtooth', 0.09, 75);
          break;
        case 'crit':
          playTone(520, 0.08, 'square', 0.08, 880, 0);
          playTone(780, 0.14, 'square', 0.08, 1240, 0.05);
          break;
        case 'repel':
          playTone(300, 0.15, 'triangle', 0.11, 95);
          playTone(460, 0.12, 'sawtooth', 0.06, 180, 0.03);
          break;
        case 'poleSwitch':
          playTone(420, 0.07, 'sine', 0.09, 740, 0);
          playTone(740, 0.09, 'triangle', 0.07, 520, 0.05);
          break;
        case 'flux':
          playTone(320, 0.25, 'sine', 0.08, 640);
          playTone(480, 0.25, 'triangle', 0.06, 960, 0.05);
          break;
        case 'electro':
          playTone(880, 0.06, 'sawtooth', 0.09, 220, 0);
          playTone(980, 0.08, 'square', 0.08, 180, 0.06);
          playTone(1120, 0.12, 'sawtooth', 0.07, 260, 0.12);
          break;
        case 'pickup':
          playTone(660, 0.07, 'square', 0.06, 880, 0);
          playTone(990, 0.11, 'square', 0.06, 1320, 0.06);
          break;
        case 'coin':
          playTone(987, 0.06, 'square', 0.06, null, 0);
          playTone(1318, 0.16, 'square', 0.06, null, 0.06);
          break;
        case 'potion':
          playTone(440, 0.08, 'sine', 0.08, 660, 0);
          playTone(660, 0.14, 'sine', 0.08, 880, 0.07);
          break;
        case 'equip':
          playTone(350, 0.06, 'triangle', 0.09, 520, 0);
          playTone(580, 0.09, 'square', 0.07, 780, 0.05);
          break;
        case 'craft':
          playTone(220, 0.08, 'square', 0.09, 140, 0);
          playTone(440, 0.12, 'triangle', 0.09, 880, 0.09);
          playTone(880, 0.2, 'square', 0.08, 1175, 0.18);
          break;
        case 'levelup':
          [523, 659, 784, 1046].forEach((n, idx) => {
            playTone(n, idx === 3 ? 0.35 : 0.11, 'square', 0.08, null, idx * 0.1);
          });
          break;
        case 'quest':
          [587, 740, 880, 1175].forEach((n, idx) => {
            playTone(n, 0.15, 'triangle', 0.08, null, idx * 0.09);
          });
          break;
        default:
          playTone(520, 0.08, 'square', 0.05);
      }
    }
  };
})();
