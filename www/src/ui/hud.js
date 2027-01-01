/* ==========================================================================
   MAGNESIA CHRONICLES — Pengelola HUD Khusus MMORPG Warnet & Radar Kompas
   ========================================================================== */
(function () {
  const MC = (window.MC = window.MC || {});

  const HOTBAR_DEFS = [
    { key: '1', id: 'attack', icon: 'skill_slash', name: 'Serangan Utama', desc: 'Serangan dasar sesuai Job & kutub magnet aktif.' },
    { key: '2', id: 'pole', icon: 'skill_pole', name: 'Gelombang Polaritas (8 FLK)', desc: 'Kutub beda: TARIK & CRIT! Kutub sama: TOLAK mundur! Non-magnetis: kebal tarikan.' },
    { key: '3', id: 'flux', icon: 'skill_flux', name: 'Medan Fluks (14 FLK)', desc: 'Garis gaya magnet aktif 5 detik: menarik semua loot & melukai monster feromagnetik.' },
    { key: '4', id: 'electro', icon: 'skill_electro', name: 'Sengatan Elektromagnet (20 FLK)', desc: 'Petir kumparan area besar! Mempan pada monster magnetis & non-magnetis.' },
    { key: 'H', id: 'heal', icon: 'skill_heal', name: 'Medan Pemulihan HP (12 FLK)', desc: 'Memulihkan HP seketika saat terkena damage (hanya HP yang pulih, memakai sedikit Fluks/MP).' },
    { key: '5', id: 'hp_pot', icon: 'hp_pot', name: 'Ramuan Merah HP', itemId: 'p_hp_small', desc: 'Memulihkan +75 HP (tidak memulihkan MP).' },
    { key: '6', id: 'mp_pot', icon: 'mp_pot', name: 'Ramuan Biru Fluks', itemId: 'p_mp_small', desc: 'Memulihkan +50 Energi Fluks (MP).' },
    { key: '7', id: 'scan', icon: 'skill_scan', name: 'Pindai Bahan IPAS', desc: 'Analisis sifat magnet monster terdekat & buka entri Kodex.' },
    { key: '8', id: 'scroll', icon: 'town_scroll', name: 'Batu Pulang Kota', itemId: 'p_town_scroll', desc: 'Teleportasi seketika ke Kota Batu Magnesia.' }
  ];

  let chatLogs = [];
  let activeChatTab = 'all';
  let zoneBannerTimer = 0;

  MC.HUD = {
    init() {
      // Render dock pixel icons
      document.querySelectorAll('.dock-icon').forEach((el) => {
        const iconName = el.dataset.icon;
        el.innerHTML = `<img src="${MC.PixelArt.getIconUrl(iconName, 2)}" alt="${iconName}" />`;
      });

      // Polarity toggle click
      document.getElementById('btn-polarity-switch').addEventListener('click', () => {
        MC.Game.togglePolarity();
      });

      // Interact prompt & quest tracker clickable
      document.getElementById('interact-prompt').addEventListener('click', () => {
        MC.Game.interactNearby();
      });
      const qTracker = document.getElementById('hud-quest-tracker');
      qTracker.style.cursor = 'pointer';
      qTracker.addEventListener('click', () => {
        MC.Audio.sfx('click');
        MC.Modals.open('quests');
      });

      // Custom pixel tooltip delegation
      const tipBox = document.getElementById('tooltip-box');
      document.addEventListener('mousemove', (e) => {
        const target = e.target.closest('[data-tip]');
        if (!target || !target.dataset.tip) {
          tipBox.classList.add('hidden');
          return;
        }
        tipBox.innerHTML = target.dataset.tip;
        tipBox.classList.remove('hidden');
        const tx = Math.min(window.innerWidth - 285, e.clientX + 14);
        const ty = Math.min(window.innerHeight - tipBox.offsetHeight - 12, e.clientY + 14);
        tipBox.style.left = Math.max(8, tx) + 'px';
        tipBox.style.top = Math.max(8, ty) + 'px';
      });

      // Hotbar render
      const hb = document.getElementById('skill-hotbar');
      hb.innerHTML = HOTBAR_DEFS.map(
        (h) => `
        <div class="hotbar-slot" data-hotbar="${h.id}" data-tip="<b style='color:#ffd369'>[${h.key}] ${h.name}</b><br/><span style='color:#cfe2ff'>${h.desc}</span>">
          <span class="slot-key">${h.key}</span>
          <img src="${MC.PixelArt.getIconUrl(h.icon, 2)}" alt="${h.name}" />
          <span class="slot-count" id="hb-count-${h.id}"></span>
          <div class="slot-cd hidden" id="hb-cd-${h.id}"></div>
        </div>
      `
      ).join('');

      hb.querySelectorAll('.hotbar-slot').forEach((el) => {
        el.addEventListener('click', () => {
          MC.Game.triggerHotbar(el.dataset.hotbar);
        });
      });

      // Chat tabs
      document.querySelectorAll('.chat-tab').forEach((tab) => {
        tab.addEventListener('click', () => {
          document.querySelectorAll('.chat-tab').forEach((t) => t.classList.remove('active'));
          tab.classList.add('active');
          activeChatTab = tab.dataset.tab;
          this.renderChat();
        });
      });

      // Chat form
      document.getElementById('chat-form').addEventListener('submit', (e) => {
        e.preventDefault();
        const inp = document.getElementById('chat-input');
        MC.WarnetSim.handleUserChat(inp.value);
        inp.value = '';
        inp.blur();
      });

      // Right dock modal buttons
      document.querySelectorAll('.dock-btn[data-modal]').forEach((btn) => {
        btn.addEventListener('click', () => {
          MC.Audio.sfx('click');
          MC.Modals.open(btn.dataset.modal);
        });
      });

      document.getElementById('btn-audio-toggle').addEventListener('click', () => {
        const muted = MC.Audio.toggleMute();
        document.getElementById('audio-label').textContent = muted ? 'Bisu' : 'Suara';
        this.showToast(muted ? 'Audio Chiptune Dimatikan' : 'Audio Chiptune Aktif!');
      });

      document.getElementById('btn-save-now').addEventListener('click', () => {
        MC.Game.saveNow(true);
      });
    },

    addChat(channel, text) {
      chatLogs.push({ channel, text });
      if (chatLogs.length > 60) chatLogs.shift();
      this.renderChat();
    },

    clearChat() {
      chatLogs = [];
      this.renderChat();
    },

    renderChat() {
      const box = document.getElementById('chat-messages');
      if (!box) return;
      const filtered = chatLogs.filter((l) => {
        if (activeChatTab === 'all') return true;
        if (activeChatTab === 'combat') return l.channel === 'combat' || l.channel === 'drop';
        if (activeChatTab === 'world') return l.channel === 'world' || l.channel === 'sys';
        if (activeChatTab === 'ipas') return l.channel === 'ipas';
        return true;
      });
      box.innerHTML = filtered
        .slice(-26)
        .map((l) => `<div class="chat-line ${l.channel}">${l.text}</div>`)
        .join('');
      box.scrollTop = box.scrollHeight;
    },

    showToast(msg, isLevelUp) {
      const wrap = document.getElementById('hud-toasts');
      const div = document.createElement('div');
      div.className = 'toast-banner' + (isLevelUp ? ' levelup' : '');
      div.textContent = msg;
      wrap.appendChild(div);
      setTimeout(() => {
        div.remove();
      }, isLevelUp ? 3200 : 2200);
    },

    showZoneBanner(mapObj) {
      const el = document.getElementById('hud-zone-banner');
      document.getElementById('zone-banner-title').textContent = mapObj.name;
      document.getElementById('zone-banner-sub').textContent = mapObj.subtitle;
      el.classList.remove('hidden');
      zoneBannerTimer = 2.8;
    },

    update(dt, state, timeSec) {
      if (zoneBannerTimer > 0) {
        zoneBannerTimer -= dt;
        if (zoneBannerTimer <= 0) {
          document.getElementById('hud-zone-banner').classList.add('hidden');
        }
      }

      const p = state.player;
      const stats = MC.Combat.getPlayerStats(p);
      const cls = MC.Items.CLASSES[p.cls] || MC.Items.CLASSES.knight;
      const mapObj = MC.Maps.get(state.mapId);

      // Portrait canvas
      const portC = document.getElementById('hud-portrait-canvas');
      if (portC) {
        const pctx = portC.getContext('2d');
        pctx.imageSmoothingEnabled = false;
        pctx.clearRect(0, 0, portC.width, portC.height);
        MC.PixelArt.drawHeroToCanvas(pctx, p.cls, p.polarity, 28, 28, 3, 0, false);
      }

      document.getElementById('hud-level-badge').textContent = p.level;
      document.getElementById('hud-guild-tag').textContent = `[${p.guild}]`;
      document.getElementById('hud-hero-name').textContent = p.name;
      document.getElementById('hud-class-badge').textContent = cls.shortName;

      // Vitals
      document.getElementById('hud-hp-fill').style.width = `${Math.max(0, Math.min(100, (p.hp / stats.maxHp) * 100))}%`;
      document.getElementById('hud-hp-text').textContent = `${Math.ceil(p.hp)} / ${stats.maxHp}`;
      document.getElementById('hud-mp-fill').style.width = `${Math.max(0, Math.min(100, (p.mp / stats.maxMp) * 100))}%`;
      document.getElementById('hud-mp-text').textContent = `${Math.floor(p.mp)} / ${stats.maxMp}`;

      document.getElementById('hud-stat-atk').textContent = stats.atk;
      document.getElementById('hud-stat-tesla').textContent = stats.tesla;
      document.getElementById('hud-stat-def').textContent = stats.def;

      // Stat points badge
      const spInd = document.getElementById('hud-sp-indicator');
      const spBadge = document.getElementById('dock-badge-sp');
      if (p.statPoints > 0) {
        spInd.textContent = `+${p.statPoints} POIN!`;
        spInd.classList.remove('hidden');
        spBadge.classList.remove('hidden');
      } else {
        spInd.classList.add('hidden');
        spBadge.classList.add('hidden');
      }

      // Polarity Switcher
      const poleBtn = document.getElementById('btn-polarity-switch');
      poleBtn.classList.toggle('north', p.polarity === 'N');
      poleBtn.classList.toggle('south', p.polarity === 'S');
      document.getElementById('polarity-letter').textContent = p.polarity;
      document.getElementById('polarity-label').textContent = p.polarity === 'N' ? 'UTARA' : 'SELATAN';

      // Quest mini tracker
      const activeQ = MC.Game.getActiveQuest();
      const qBadge = document.getElementById('dock-badge-quest');
      if (activeQ) {
        const prog = state.quests[activeQ.id] || { count: 0, done: false };
        const qTxt = prog.done
          ? `Klaim hadiah "${activeQ.title}" di Kota/Menu Misi!`
          : `${activeQ.title} (${Math.min(prog.count, activeQ.required)}/${activeQ.required})`;
        document.getElementById('hud-quest-text').textContent = qTxt;
        qBadge.classList.toggle('hidden', !prog.done);
      } else {
        document.getElementById('hud-quest-text').textContent = 'Semua misi utama selesai! Jelajahi Benteng & Ranking!';
        qBadge.classList.add('hidden');
      }

      // Boss Bar detection
      const boss = MC.Combat.monsters.find((m) => (m.def.isBoss || m.def.isMiniBoss) && Math.hypot(m.x - p.x, m.y - p.y) < 520);
      const bossBar = document.getElementById('hud-boss-bar');
      if (boss) {
        bossBar.classList.remove('hidden');
        document.getElementById('boss-name-label').textContent = boss.def.name;
        document.getElementById('boss-material-badge').textContent = boss.def.materialType;
        const bPole = document.getElementById('boss-polarity-badge');
        bPole.className = 'boss-pole-badge ' + (boss.polarity === 'N' ? 'north' : 'south');
        bPole.textContent = boss.polarity === 'N' ? 'KUTUB UTARA [N]' : 'KUTUB SELATAN [S]';
        document.getElementById('boss-hp-fill').style.width = `${Math.max(0, (boss.hp / boss.maxHp) * 100)}%`;
        document.getElementById('boss-hp-text').textContent = `${Math.max(0, Math.ceil(boss.hp))} / ${boss.maxHp}`;
        const opp = boss.polarity === 'N' ? 'SELATAN [S]' : 'UTARA [N]';
        document.getElementById('boss-mechanic-hint').textContent = `Tips IPAS: Pakai kutub ${opp} untuk TARIK & CRIT, atau sama [${boss.polarity}] untuk TOLAK mundur!`;
      } else {
        bossBar.classList.add('hidden');
      }

      // Radar header, Gold, Coords
      document.getElementById('hud-zone-name').textContent = mapObj.name;
      document.getElementById('hud-channel-tag').textContent = state.server || 'CH-1';
      document.getElementById('hud-gold').textContent = p.gold;
      document.getElementById('hud-coords').textContent = `[${Math.floor(p.x / 32)}, ${Math.floor(p.y / 32)}]`;

      // EXP Bar
      const expNeed = MC.Game.expForNextLevel(p.level);
      const pct = Math.min(100, (p.exp / expNeed) * 100);
      document.getElementById('hud-exp-fill').style.width = `${pct}%`;
      document.getElementById('hud-exp-text').textContent = `${p.exp} / ${expNeed} (${pct.toFixed(1)}%)`;

      // Hotbar counts & cooldowns
      HOTBAR_DEFS.forEach((h) => {
        const cntEl = document.getElementById('hb-count-' + h.id);
        const cdEl = document.getElementById('hb-cd-' + h.id);
        if (h.itemId && cntEl) {
          const qty = MC.Game.countItemInBag(h.itemId);
          cntEl.textContent = qty > 0 ? qty : '0';
          cntEl.style.color = qty > 0 ? '#ffffff' : '#ff6b81';
        }
        const cdKey = h.id === 'attack' ? 'attack' : h.id;
        const cdVal = p.cd[cdKey] || 0;
        if (cdEl) {
          if (cdVal > 0.08) {
            cdEl.classList.remove('hidden');
            cdEl.textContent = cdVal.toFixed(1);
          } else {
            cdEl.classList.add('hidden');
          }
        }
      });

      this.drawMinimap(state, mapObj);
      this.drawCompass(state, boss, timeSec);
    },

    drawMinimap(state, mapObj) {
      const c = document.getElementById('minimap-canvas');
      if (!c) return;
      const ctx = c.getContext('2d');
      const sx = c.width / MC.Maps.W;
      const sy = c.height / MC.Maps.H;

      ctx.fillStyle = '#090d18';
      ctx.fillRect(0, 0, c.width, c.height);

      for (let y = 0; y < MC.Maps.H; y++) {
        for (let x = 0; x < MC.Maps.W; x++) {
          const code = mapObj.grid[y][x];
          if (code === 1 || code === 9 || code === 10) ctx.fillStyle = '#52576b';
          else if (code === 2) ctx.fillStyle = '#1e5aa3';
          else if (code === 3 || code === 5 || code === 7) ctx.fillStyle = '#111624';
          else if (code === 8) ctx.fillStyle = '#334678';
          else if (code === 4) ctx.fillStyle = '#332f38';
          else if (code === 6) ctx.fillStyle = '#1d2233';
          else ctx.fillStyle = '#1e452f';
          ctx.fillRect(x * sx, y * sy, Math.ceil(sx), Math.ceil(sy));
        }
      }

      // Portals
      ctx.fillStyle = '#70d6ff';
      mapObj.portals.forEach((pt) => {
        ctx.fillRect(pt.tx * sx - 2, pt.ty * sy - 2, 5, 5);
      });

      // NPCs
      ctx.fillStyle = '#ffd369';
      mapObj.npcs.forEach((n) => {
        ctx.fillRect(n.tx * sx - 2, n.ty * sy - 2, 4, 4);
      });

      // Monsters
      MC.Combat.monsters.forEach((m) => {
        const mx = (m.x / 32) * sx;
        const my = (m.y / 32) * sy;
        ctx.fillStyle = m.def.isBoss ? '#ffe761' : m.def.isMagnetic ? '#ff596a' : '#b8c2d8';
        const sz = m.def.isBoss ? 5 : 3;
        ctx.fillRect(mx - sz / 2, my - sz / 2, sz, sz);
      });

      // Player
      const px = (state.player.x / 32) * sx;
      const py = (state.player.y / 32) * sy;
      ctx.fillStyle = '#5ce67e';
      ctx.fillRect(px - 2.5, py - 2.5, 5, 5);
    },

    drawCompass(state, nearBoss, timeSec) {
      const c = document.getElementById('compass-canvas');
      if (!c) return;
      const ctx = c.getContext('2d');
      const cx = c.width / 2;
      const cy = c.height / 2;
      ctx.clearRect(0, 0, c.width, c.height);

      // Dial
      ctx.strokeStyle = '#c8912c';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(cx, cy, 20, 0, Math.PI * 2);
      ctx.stroke();

      ctx.font = 'bold 8px Silkscreen, monospace';
      ctx.textAlign = 'center';
      ctx.fillStyle = '#ff6b81';
      ctx.fillText('U', cx, 10);
      ctx.fillStyle = '#70c4ff';
      ctx.fillText('S', cx, 49);

      // Magnetic interference when boss is nearby!
      let angle = -Math.PI / 2; // Pointing North (Up)
      if (nearBoss) {
        angle += Math.sin(timeSec * 16) * 0.45;
      } else {
        angle += Math.sin(timeSec * 2) * 0.04;
      }

      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(angle + Math.PI / 2);
      // North Red needle
      ctx.fillStyle = '#ff4757';
      ctx.beginPath();
      ctx.moveTo(0, -14);
      ctx.lineTo(4, 0);
      ctx.lineTo(-4, 0);
      ctx.closePath();
      ctx.fill();
      // South Blue needle
      ctx.fillStyle = '#3898ff';
      ctx.beginPath();
      ctx.moveTo(0, 14);
      ctx.lineTo(4, 0);
      ctx.lineTo(-4, 0);
      ctx.closePath();
      ctx.fill();
      // Center pin
      ctx.fillStyle = '#ffd369';
      ctx.fillRect(-2, -2, 4, 4);
      ctx.restore();
    }
  };
})();
