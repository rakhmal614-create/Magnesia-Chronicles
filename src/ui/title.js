/* ==========================================================================
   MAGNESIA CHRONICLES — Layar Judul Animasi Pixel & Pilih Server/Job Warnet
   ========================================================================== */
(function () {
  const MC = (window.MC = window.MC || {});

  const SERVERS = [
    { id: 'CH-1', name: 'CH-01 : Warnet Nusantara', desc: 'Billing Paket Malam • Drop Rate 100%', status: 'RAMAI • 142', cls: 'hot' },
    { id: 'CH-2', name: 'CH-02 : Lab Faraday', desc: 'Zona Fokus Riset & Bengkel Magnet', status: 'SEDANG • 64', cls: 'med' },
    { id: 'CH-3', name: 'CH-03 : Medan Lorentz', desc: 'Channel Santai • Cocok Solo Hunt', status: 'NORMAL • 38', cls: 'calm' }
  ];

  let selectedServer = 'CH-1';
  let selectedClass = 'knight';
  let animFrame = null;
  let stars = [];

  function initStars(w, h) {
    stars = [];
    for (let i = 0; i < 65; i++) {
      stars.push({
        x: Math.random() * w,
        y: Math.random() * h * 0.72,
        s: Math.random() < 0.7 ? 2 : 3,
        phase: Math.random() * Math.PI * 2
      });
    }
  }

  function renderBgToCanvas(canvas, tSec, drawHero) {
    if (!canvas) return;
    if (canvas.width !== window.innerWidth || canvas.height !== window.innerHeight) {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
      initStars(canvas.width, canvas.height);
    }

    const ctx = canvas.getContext('2d');
    const w = canvas.width;
    const h = canvas.height;
    ctx.imageSmoothingEnabled = false;

    const bands = ['#070914', '#0b1024', '#111936', '#18234a', '#212d59'];
    const bh = Math.ceil(h / bands.length);
    bands.forEach((col, i) => {
      ctx.fillStyle = col;
      ctx.fillRect(0, i * bh, w, bh + 1);
    });

    stars.forEach((st) => {
      const alpha = 0.4 + 0.6 * Math.abs(Math.sin(tSec * 2 + st.phase));
      ctx.fillStyle = `rgba(255, 240, 190, ${alpha})`;
      ctx.fillRect(Math.round(st.x), Math.round(st.y), st.s, st.s);
    });

    ctx.save();
    const cx = w * 0.5;
    const cy = h * 0.46;
    for (let ring = 1; ring <= 4; ring++) {
      ctx.strokeStyle = ring % 2 === 0 ? 'rgba(255, 71, 87, 0.16)' : 'rgba(56, 152, 255, 0.16)';
      ctx.lineWidth = 3;
      ctx.setLineDash([12, 10]);
      ctx.beginPath();
      ctx.ellipse(cx, cy, 180 * ring, 85 * ring, Math.sin(tSec * 0.4) * 0.08, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.restore();

    const drawIsland = (ix, iy, poleColor, label) => {
      const bob = Math.sin(tSec * 1.8 + ix * 0.01) * 7;
      const y = iy + bob;
      ctx.fillStyle = '#263457';
      ctx.fillRect(ix - 56, y, 112, 22);
      ctx.fillStyle = '#1b243d';
      ctx.fillRect(ix - 40, y + 22, 80, 14);
      ctx.fillRect(ix - 18, y + 36, 36, 12);
      ctx.fillStyle = '#3d824b';
      ctx.fillRect(ix - 58, y - 6, 116, 8);
      ctx.fillStyle = poleColor;
      ctx.fillRect(ix - 14, y - 42, 28, 36);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(ix - 8, y - 36, 6, 18);
      ctx.font = 'bold 12px "Press Start 2P", monospace';
      ctx.textAlign = 'center';
      ctx.fillStyle = '#ffffff';
      ctx.fillText(label, ix, y - 16);
    };

    drawIsland(w * 0.13, h * 0.62, '#ff4757', 'N');
    drawIsland(w * 0.87, h * 0.58, '#3898ff', 'S');

    if (drawHero) {
      const prevCanvas = document.getElementById('title-hero-preview');
      if (prevCanvas) {
        const pctx = prevCanvas.getContext('2d');
        pctx.imageSmoothingEnabled = false;
        pctx.clearRect(0, 0, prevCanvas.width, prevCanvas.height);
        const cls = MC.Items.CLASSES[selectedClass];
        const bob = Math.sin(tSec * 4) * 3;
        MC.PixelArt.drawHeroToCanvas(pctx, selectedClass, cls.defaultPole, 48, 48, 4, bob, false);
      }
    }
  }

  function renderTitleBg(tSec) {
    const authScreen = document.getElementById('auth-screen');
    const titleScreen = document.getElementById('title-screen');

    if (authScreen && authScreen.classList.contains('active')) {
      renderBgToCanvas(document.getElementById('auth-bg-canvas'), tSec, false);
      animFrame = requestAnimationFrame((now) => renderTitleBg(now / 1000));
      return;
    }

    if (titleScreen && titleScreen.classList.contains('active')) {
      renderBgToCanvas(document.getElementById('title-bg-canvas'), tSec, true);
      animFrame = requestAnimationFrame((now) => renderTitleBg(now / 1000));
      return;
    }

    animFrame = null;
  }

  MC.Title = {
    init() {
      const srvEl = document.getElementById('server-list');
      srvEl.innerHTML = SERVERS.map(
        (s) => `
        <div class="server-item ${s.id === selectedServer ? 'selected' : ''}" data-srv="${s.id}">
          <div>
            <div class="server-name">${s.name}</div>
            <div class="server-desc">${s.desc}</div>
          </div>
          <span class="server-status ${s.cls}">${s.status}</span>
        </div>
      `
      ).join('');

      srvEl.querySelectorAll('.server-item').forEach((el) => {
        el.addEventListener('click', () => {
          MC.Audio.sfx('click');
          selectedServer = el.dataset.srv;
          srvEl.querySelectorAll('.server-item').forEach((n) => n.classList.remove('selected'));
          el.classList.add('selected');
        });
      });

      const classEl = document.getElementById('class-cards');
      classEl.innerHTML = Object.values(MC.Items.CLASSES)
        .map((c) => {
          const iconKey = c.id === 'mage' ? 'hero_mage' : c.id === 'ranger' ? 'hero_ranger' : 'hero_knight';
          const iconUrl = MC.PixelArt.getIconUrl(iconKey, 2);
          const poleTxt = c.defaultPole === 'N' ? 'Kutub UTARA [N]' : 'Kutub SELATAN [S]';
          const poleCol = c.defaultPole === 'N' ? '#ff7b89' : '#70c4ff';
          return `
            <div class="class-card ${c.id === selectedClass ? 'selected' : ''}" data-cls="${c.id}">
              <img src="${iconUrl}" width="32" height="32" alt="${c.name}" />
              <div class="class-card-name">${c.name}</div>
              <div class="class-card-pole" style="color:${poleCol}">${poleTxt}</div>
              <div class="class-card-desc">${c.desc}</div>
            </div>
          `;
        })
        .join('');

      classEl.querySelectorAll('.class-card').forEach((el) => {
        el.addEventListener('click', () => {
          MC.Audio.sfx('click');
          selectedClass = el.dataset.cls;
          classEl.querySelectorAll('.class-card').forEach((n) => n.classList.remove('selected'));
          el.classList.add('selected');
        });
      });

      this.refreshContinueBox();

      document.getElementById('btn-start-new').addEventListener('click', () => {
        const nameInput = document.getElementById('hero-name-input').value.trim() || 'FaradayJr';
        const guild = document.getElementById('guild-select').value || 'GARUDA';
        MC.Audio.sfx('levelup');
        MC.Game.startNewGame({
          name: nameInput,
          guild: guild,
          cls: selectedClass,
          server: selectedServer
        });
      });

      this.startAnim();
    },

    refreshContinueBox() {
      const saveData = MC.Storage.load();
      const contBox = document.getElementById('continue-box');
      if (!contBox) return;

      if (saveData && saveData.player) {
        contBox.classList.remove('hidden');
        const clsName = (MC.Items.CLASSES[saveData.player.cls] || {}).shortName || 'Petualang';
        contBox.innerHTML = `
          <div>
            <div style="color:#5ce67e;font-weight:700;font-size:11px;">DATA TERSIMPAN DITEMUKAN</div>
            <div style="font-size:10px;color:#dfe8ff;margin-top:2px;">[${saveData.player.guild}] ${saveData.player.name} • Lv.${saveData.player.level} ${clsName}</div>
          </div>
          <button id="btn-continue-save" class="rpg-btn success">LANJUTKAN</button>
        `;
        document.getElementById('btn-continue-save').addEventListener('click', () => {
          MC.Audio.sfx('craft');
          MC.Game.startFromSave(saveData, selectedServer);
        });
      } else {
        contBox.classList.add('hidden');
        contBox.innerHTML = '';
      }
    },

    startAnim() {
      if (!animFrame) {
        animFrame = requestAnimationFrame((now) => renderTitleBg(now / 1000));
      }
    }
  };
})();
