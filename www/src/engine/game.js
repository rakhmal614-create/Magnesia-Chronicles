/* ==========================================================================
   MAGNESIA CHRONICLES — Main Game Engine, Input, Quests, Crafting & Loop
   ========================================================================== */
(function () {
  const MC = (window.MC = window.MC || {});

  const TS = MC.Maps.TILE_SIZE;

  const Game = {
    state: null,
    keys: {},
    mouseScreenX: 0,
    mouseScreenY: 0,
    running: false,
    lastTime: 0,
    autoSaveTimer: 0,
    monumentHealTick: 0,

    createFreshState(opts) {
      const clsInfo = MC.Items.CLASSES[opts.cls] || MC.Items.CLASSES.knight;
      return {
        server: opts.server || 'CH-1',
        mapId: 'town',
        quizBuffTimer: 0,
        quizAnswered: {},
        npcQuizDone: {},
        npcSortDone: {},
        npcHealCooldown: 0,
        codex: { slime_iron: true },
        quests: {},
        statsMeta: { bossKills: 0, totalKills: 0 },
        oreCooldowns: this.buildOreState(),
        player: {
          name: opts.name || 'FaradayJr',
          guild: opts.guild || 'GARUDA',
          cls: clsInfo.id,
          level: 1,
          exp: 0,
          gold: 120,
          statPoints: 2,
          str: clsInfo.str,
          mag: clsInfo.mag,
          vit: clsInfo.vit,
          agi: clsInfo.agi,
          hp: clsInfo.baseHp,
          mp: clsInfo.baseMp,
          polarity: clsInfo.defaultPole,
          x: 21.5 * TS,
          y: 17 * TS,
          vx: 0,
          vy: 0,
          facingLeft: false,
          aimAngle: 0,
          attackAnim: 0,
          invuln: 0,
          fluxTimer: 0,
          fluxTick: 0,
          hpRegenDelay: 0,
          mpRegenDelay: 0,
          cd: { attack: 0, pole: 0, flux: 0, electro: 0, heal: 0, scan: 0 },
          equip: {
            weapon: { id: clsInfo.starterWeapon },
            shield: null,
            armor: { id: clsInfo.starterArmor },
            helm: null,
            charm: null
          },
          bag: [
            { id: 'p_hp_small', qty: 4 },
            { id: 'p_mp_small', qty: 3 },
            { id: 'p_town_scroll', qty: 1 },
            { id: 'm_iron_ore', qty: 2 }
          ]
        }
      };
    },

    buildOreState() {
      const nodes = [];
      Object.values(MC.Maps.DB).forEach((m) => {
        (m.oreNodes || []).forEach((n) => {
          nodes.push(Object.assign({ mapId: m.id, cooldown: 0 }, n));
        });
      });
      return nodes;
    },

    startNewGame(opts) {
      this.state = this.createFreshState(opts);
      this.launchWorld();
      MC.HUD.addChat('sys', 'Selamat datang di MAGNESIA CHRONICLES! Tekan [WASD]/Analog gerak, [Spasi/Klik/Serang] serang, [Q] ganti kutub N/S!');
      MC.HUD.addChat('ipas', '[IPAS] Mulai misi pertamamu dengan berbicara pada Master Faraday [F] di utara alun-alun!');
      this.saveCrucial('new_game', false);
    },

    startFromSave(saved, serverChoice) {
      this.state = saved;
      this.state.server = serverChoice || saved.server || 'CH-1';
      if (!this.state.oreCooldowns) this.state.oreCooldowns = this.buildOreState();
      if (!this.state.npcQuizDone) this.state.npcQuizDone = {};
      if (!this.state.npcSortDone) this.state.npcSortDone = {};
      if (typeof this.state.npcHealCooldown !== 'number') this.state.npcHealCooldown = 0;
      if (!this.state.player.cd) this.state.player.cd = { attack: 0, pole: 0, flux: 0, electro: 0, heal: 0, scan: 0 };
      if (typeof this.state.player.cd.heal !== 'number') this.state.player.cd.heal = 0;
      if (typeof this.state.player.hpRegenDelay !== 'number') this.state.player.hpRegenDelay = 0;
      if (typeof this.state.player.mpRegenDelay !== 'number') this.state.player.mpRegenDelay = 0;
      this.launchWorld();
      MC.HUD.addChat('sys', `Data petualang [${this.state.player.name}] berhasil dimuat di ${this.state.server}!`);
    },

    launchWorld() {
      document.getElementById('auth-screen').classList.remove('active');
      document.getElementById('title-screen').classList.remove('active');
      document.getElementById('game-screen').classList.add('active');
      if (MC.Input) MC.Input.reset();

      const mapObj = MC.Maps.get(this.state.mapId);
      MC.Combat.resetForMap(this.state.mapId);
      MC.HUD.showZoneBanner(mapObj);
      MC.Audio.playBgm(mapObj.bgm);

      if (!this.running) {
        this.running = true;
        this.bindEvents();
        this.lastTime = performance.now();
        requestAnimationFrame((t) => this.loop(t));
      }
    },

    bindEvents() {
      const wc = document.getElementById('world-canvas');
      wc.addEventListener('mousemove', (e) => {
        this.mouseScreenX = e.clientX;
        this.mouseScreenY = e.clientY;
      });
      wc.addEventListener('mousedown', (e) => {
        if (MC.Modals.isOpen() || (MC.Input && MC.Input.isLocked())) return;
        this.mouseScreenX = e.clientX;
        this.mouseScreenY = e.clientY;
        const p = this.state.player;
        const worldX = this.mouseScreenX + MC.World.camX;
        const worldY = this.mouseScreenY + MC.World.camY;
        const mapObj = MC.Maps.get(this.state.mapId);
        // Click NPC directly if nearby
        const clickedNpc = mapObj.npcs.find((n) => Math.hypot(worldX - n.tx * TS, worldY - n.ty * TS) < 28 && Math.hypot(p.x - n.tx * TS, p.y - n.ty * TS) < 110);
        if (clickedNpc && e.button === 0) {
          MC.Audio.sfx('click');
          MC.Modals.open('npc', clickedNpc.id);
          return;
        }
        p.aimAngle = Math.atan2(worldY - p.y, worldX - p.x);
        if (e.button === 0) this.triggerHotbar('attack');
        else if (e.button === 2) this.triggerHotbar('pole');
      });
      wc.addEventListener('contextmenu', (e) => e.preventDefault());
    },

    loop(now) {
      const dt = Math.min(0.05, (now - this.lastTime) / 1000);
      this.lastTime = now;
      const timeSec = now / 1000;

      const gs = document.getElementById('game-screen');
      if (!gs || !gs.classList.contains('active') || !this.state) {
        requestAnimationFrame((t) => this.loop(t));
        return;
      }

      const wc = document.getElementById('world-canvas');
      if (wc.width !== window.innerWidth || wc.height !== window.innerHeight) {
        wc.width = window.innerWidth;
        wc.height = window.innerHeight;
      }

      if (!MC.Modals.isOpen()) {
        this.updatePlayer(dt);
        MC.Combat.update(dt, this.state.mapId);
        MC.WarnetSim.update(dt, this.state.mapId);
      }

      MC.World.updateCamera(this.state.player, wc.width, wc.height, dt);
      const ctx = wc.getContext('2d');
      MC.World.render(ctx, this.state, wc.width, wc.height, timeSec);
      MC.HUD.update(dt, this.state, timeSec);

      requestAnimationFrame((t) => this.loop(t));
    },

    updatePlayer(dt) {
      const p = this.state.player;
      const mapObj = MC.Maps.get(this.state.mapId);
      const stats = MC.Combat.getPlayerStats(p);

      // Timers
      Object.keys(p.cd).forEach((k) => {
        if (p.cd[k] > 0) p.cd[k] = Math.max(0, p.cd[k] - dt);
      });
      if (p.attackAnim > 0) p.attackAnim = Math.max(0, p.attackAnim - dt);
      if (p.invuln > 0) p.invuln = Math.max(0, p.invuln - dt);
      if (p.hpRegenDelay > 0) p.hpRegenDelay = Math.max(0, p.hpRegenDelay - dt);
      if (p.mpRegenDelay > 0) p.mpRegenDelay = Math.max(0, p.mpRegenDelay - dt);
      if (this.state.npcHealCooldown > 0) this.state.npcHealCooldown = Math.max(0, this.state.npcHealCooldown - dt);
      if (this.state.quizBuffTimer > 0) this.state.quizBuffTimer = Math.max(0, this.state.quizBuffTimer - dt);

      // Regenerasi terpisah:
      // HP pulih setelah 2.5s aman dari serangan (di kota langsung pulih cepat).
      // MP (FLK) TIDAK langsung ikut pulih saat kena damage — butuh jeda lebih lama (7.5s) atau Ramuan Biru [6].
      if (mapObj.safeZone) {
        p.hp = Math.min(stats.maxHp, p.hp + 12 * dt);
        if (p.mpRegenDelay <= 0) {
          p.mp = Math.min(stats.maxMp, p.mp + 4 * dt);
        }
      } else {
        if (p.hpRegenDelay <= 0) {
          p.hp = Math.min(stats.maxHp, p.hp + 4.5 * dt);
        }
        if (p.mpRegenDelay <= 0) {
          p.mp = Math.min(stats.maxMp, p.mp + 1.4 * dt);
        }
      }

      // Monumen Pemulihan Magnet di kota: menyembuhkan HP dengan cepat, MP menyusul perlahan setelah jeda
      if (mapObj.monument) {
        const dMon = Math.hypot(p.x - mapObj.monument.tx * TS, p.y - mapObj.monument.ty * TS);
        if (dMon < 85) {
          p.hp = Math.min(stats.maxHp, p.hp + 28 * dt);
          if (p.mpRegenDelay <= 0 && p.hp >= stats.maxHp * 0.7) {
            p.mp = Math.min(stats.maxMp, p.mp + 6 * dt);
          }
        }
      }

      // Movement dari inputState terpusat (PC WASD + Android Touch Analog)
      const moveVec = MC.Input ? MC.Input.getMoveVector() : { x: 0, y: 0 };
      const spd = 165 + p.agi * 2.5;
      if (Math.abs(moveVec.x) > 0.01 || Math.abs(moveVec.y) > 0.01) {
        p.vx = moveVec.x * spd;
        p.vy = moveVec.y * spd;
        p.facingLeft = p.vx < 0;
        p.aimAngle = Math.atan2(p.vy, p.vx);
        MC.World.moveEntity(mapObj, p, p.vx * dt, p.vy * dt, 10);
      } else {
        p.vx = 0;
        p.vy = 0;
      }

      // Tahan tombol Serang (Spasi di PC atau tombol SERANG di Android)
      if (MC.Input && MC.Input.state.action && !MC.Input.isLocked() && p.cd.attack <= 0) {
        this.triggerHotbar('attack');
      }

      // Ore cooldown ticks
      this.state.oreCooldowns.forEach((o) => {
        if (o.cooldown > 0) o.cooldown = Math.max(0, o.cooldown - dt);
      });

      // Context Prompt check (NPC / Portal / Ore)
      this.updateInteractPrompt(mapObj);

      // Autosave lokal SAJA ke localStorage (HEMAT KUOTA: JANGAN pernah menulis Firestore di loop!)
      this.autoSaveTimer += dt;
      if (this.autoSaveTimer >= 20) {
        this.autoSaveTimer = 0;
        MC.Storage.save(this.state);
      }
    },

    findNearestInteractable(mapObj) {
      const p = this.state.player;
      let best = null;
      let minD = 62;

      mapObj.npcs.forEach((n) => {
        const d = Math.hypot(p.x - n.tx * TS, p.y - n.ty * TS);
        if (d < minD) {
          minD = d;
          best = { type: 'npc', obj: n, text: `Bicara dengan ${n.name}` };
        }
      });

      mapObj.portals.forEach((pt) => {
        const d = Math.hypot(p.x - pt.tx * TS, p.y - pt.ty * TS);
        if (d < minD) {
          minD = d;
          best = { type: 'portal', obj: pt, text: `Masuk Portal: ${pt.label}` };
        }
      });

      this.state.oreCooldowns.forEach((ore) => {
        if (ore.mapId !== this.state.mapId || ore.cooldown > 0) return;
        const d = Math.hypot(p.x - ore.tx * TS, p.y - ore.ty * TS);
        if (d < minD) {
          minD = d;
          best = { type: 'ore', obj: ore, text: `Tambang ${ore.name}` };
        }
      });

      return best;
    },

    updateInteractPrompt(mapObj) {
      const el = document.getElementById('interact-prompt');
      const touchInteract = document.getElementById('touch-btn-interact');
      const target = this.findNearestInteractable(mapObj);
      if (target) {
        el.classList.remove('hidden');
        document.getElementById('interact-prompt-text').textContent = target.text;
        if (touchInteract) touchInteract.classList.add('ready');
      } else {
        el.classList.add('hidden');
        if (touchInteract) touchInteract.classList.remove('ready');
      }
    },

    interactNearby() {
      const mapObj = MC.Maps.get(this.state.mapId);
      const picked = MC.Combat.collectNearbyLoot(75);
      if (picked > 0) return;

      const target = this.findNearestInteractable(mapObj);
      if (!target) return;

      if (target.type === 'npc') {
        MC.Audio.sfx('click');
        MC.Modals.open('npc', target.obj.id);
      } else if (target.type === 'portal') {
        MC.Audio.sfx('flux');
        this.changeMap(target.obj.targetMap, target.obj.spawnTx, target.obj.spawnTy);
      } else if (target.type === 'ore') {
        target.obj.cooldown = 16;
        this.addItemToBag(target.obj.dropId, 2);
        const it = MC.Items.get(target.obj.dropId);
        MC.Audio.sfx('pickup');
        MC.Combat.addFloatText(this.state.player.x, this.state.player.y - 24, `+2 ${it.name}`, '#6ef79a', 1);
        MC.HUD.addChat('drop', `[TAMBANG] Menambang 2x ${it.name} (${it.matClass}).`);
      }
    },

    changeMap(targetMapId, spawnTx, spawnTy) {
      this.state.mapId = targetMapId;
      this.state.player.x = spawnTx * TS;
      this.state.player.y = spawnTy * TS;
      const mapObj = MC.Maps.get(targetMapId);
      MC.Combat.resetForMap(targetMapId);
      MC.HUD.showZoneBanner(mapObj);
      MC.Audio.playBgm(mapObj.bgm);
      MC.HUD.addChat('sys', `Memasuki wilayah: ${mapObj.name}`);
      MC.Storage.save(this.state);
    },

    togglePolarity() {
      const p = this.state.player;
      p.polarity = p.polarity === 'N' ? 'S' : 'N';
      MC.Audio.sfx('poleSwitch');
      const col = p.polarity === 'N' ? '#ff6b81' : '#70d6ff';
      const lbl = p.polarity === 'N' ? 'KUTUB UTARA [N]' : 'KUTUB SELATAN [S]';
      MC.Combat.spawnParticles(p.x, p.y, col, 10, 85);
      MC.Combat.addFloatText(p.x, p.y - 28, lbl, col, 1);
    },

    triggerHotbar(id) {
      const p = this.state.player;
      const ang = p.aimAngle || (p.facingLeft ? Math.PI : 0);

      if (id === 'attack') MC.Combat.playerPrimaryAttack(ang);
      else if (id === 'pole') MC.Combat.castPolarityWave(ang);
      else if (id === 'flux') MC.Combat.castFluxField();
      else if (id === 'electro') MC.Combat.castElectromagnetSurge();
      else if (id === 'heal') MC.Combat.castHeal();
      else if (id === 'scan') MC.Combat.castScan();
      else if (id === 'hp_pot') this.consumeById('p_hp_small');
      else if (id === 'mp_pot') this.consumeById('p_mp_small');
      else if (id === 'scroll') this.consumeById('p_town_scroll');
    },

    expForNextLevel(lv) {
      return Math.round(90 * Math.pow(1.38, lv - 1));
    },

    gainExp(amount) {
      const p = this.state.player;
      p.exp += amount;
      let leveledUp = false;
      while (p.exp >= this.expForNextLevel(p.level)) {
        p.exp -= this.expForNextLevel(p.level);
        p.level++;
        p.statPoints += 3;
        leveledUp = true;
        const stats = MC.Combat.getPlayerStats(p);
        p.hp = stats.maxHp;
        p.mp = stats.maxMp;
        MC.Audio.sfx('levelup');
        MC.Combat.spawnParticles(p.x, p.y, '#ffe07d', 28, 160);
        MC.HUD.showToast(`LEVEL UP! Sekarang Level ${p.level} (+3 Poin Status!)`, true);
        MC.HUD.addChat('sys', `[LEVEL UP!] Kamu mencapai Level ${p.level}! Buka Equip [E] untuk menaikkan status.`);
      }
      if (leveledUp) {
        this.saveCrucial('level_up', true);
      }
    },

    /* -------------------- BAG, EQUIP & CRAFTING -------------------- */
    countItemInBag(itemId) {
      let total = 0;
      this.state.player.bag.forEach((b) => {
        if (b.id === itemId) total += b.qty || 1;
      });
      return total;
    },

    addItemToBag(itemId, qty, customObj) {
      const bag = this.state.player.bag;
      if (customObj) {
        if (bag.length >= 40) return false;
        bag.push(Object.assign({ qty: 1 }, customObj));
        return true;
      }
      const it = MC.Items.get(itemId);
      if (!it) return false;
      if (!it.slot) {
        const existing = bag.find((b) => b.id === itemId && !b.crafted);
        if (existing) {
          existing.qty = (existing.qty || 1) + (qty || 1);
          return true;
        }
      }
      if (bag.length >= 40) {
        MC.HUD.showToast('Tas penuh!');
        return false;
      }
      bag.push({ id: itemId, qty: qty || 1 });
      return true;
    },

    consumeMaterials(needMap) {
      for (const [id, reqQty] of Object.entries(needMap)) {
        if (this.countItemInBag(id) < reqQty) return false;
      }
      for (const [id, reqQty] of Object.entries(needMap)) {
        let left = reqQty;
        const bag = this.state.player.bag;
        for (let i = bag.length - 1; i >= 0 && left > 0; i--) {
          if (bag[i].id === id) {
            const take = Math.min(left, bag[i].qty || 1);
            bag[i].qty -= take;
            left -= take;
            if (bag[i].qty <= 0) bag.splice(i, 1);
          }
        }
      }
      return true;
    },

    useBagItem(idx) {
      const bag = this.state.player.bag;
      const entry = bag[idx];
      if (!entry) return;
      const it = entry.crafted ? entry : MC.Items.get(entry.id);
      if (!it) return;

      if (it.slot) {
        const prev = this.state.player.equip[it.slot];
        this.state.player.equip[it.slot] = entry.crafted ? entry : { id: it.id };
        bag.splice(idx, 1);
        if (prev) this.addItemToBag(prev.id, 1, prev.crafted ? prev : null);
        MC.Audio.sfx('equip');
        MC.HUD.showToast(`Memakai ${it.name}!`);
        this.saveCrucial('equip', true);
      } else if (it.type === 'consumable') {
        this.consumeById(it.id);
      }
    },

    consumeById(itemId) {
      const idx = this.state.player.bag.findIndex((b) => b.id === itemId);
      if (idx === -1) {
        MC.HUD.showToast(`Stok ${MC.Items.get(itemId).name} habis!`);
        return;
      }
      const it = MC.Items.get(itemId);
      const p = this.state.player;
      const stats = MC.Combat.getPlayerStats(p);

      if (it.healHp) {
        p.hp = Math.min(stats.maxHp, p.hp + it.healHp);
        MC.Combat.addFloatText(p.x, p.y - 24, `+${it.healHp} HP`, '#5ce67e', 1);
        MC.Audio.sfx('potion');
      } else if (it.healMp) {
        p.mp = Math.min(stats.maxMp, p.mp + it.healMp);
        MC.Combat.addFloatText(p.x, p.y - 24, `+${it.healMp} FLK`, '#70d6ff', 1);
        MC.Audio.sfx('potion');
      } else if (it.teleportTown) {
        MC.Audio.sfx('flux');
        this.changeMap('town', 21.5, 17);
      }

      p.bag[idx].qty--;
      if (p.bag[idx].qty <= 0) p.bag.splice(idx, 1);
    },

    unequipSlot(slot) {
      const eq = this.state.player.equip[slot];
      if (!eq) return;
      if (this.addItemToBag(eq.id, 1, eq.crafted ? eq : null)) {
        this.state.player.equip[slot] = null;
        MC.Audio.sfx('click');
      }
    },

    sellBagItem(idx) {
      const bag = this.state.player.bag;
      const entry = bag[idx];
      if (!entry) return;
      const it = entry.crafted ? entry : MC.Items.get(entry.id);
      const price = Math.max(4, Math.floor((it.price || 10) * 0.5));
      this.state.player.gold += price;
      entry.qty = (entry.qty || 1) - 1;
      if (entry.qty <= 0) bag.splice(idx, 1);
      MC.Audio.sfx('coin');
    },

    buyItem(itemId) {
      const it = MC.Items.get(itemId);
      if (!it) return;
      if (this.state.player.gold < it.price) {
        MC.HUD.showToast('Koin Magma belum cukup!');
        return;
      }
      if (this.addItemToBag(itemId, 1)) {
        this.state.player.gold -= it.price;
        MC.Audio.sfx('coin');
        MC.HUD.showToast(`Membeli ${it.name}!`);
        this.saveCrucial('buy', true);
      }
    },

    craftGosok() {
      const need = { m_iron_ore: 3, m_magnetite: 1 };
      if (!this.consumeMaterials(need)) return false;
      this.addItemToBag('w_sword_rubbed', 1);
      MC.Audio.sfx('craft');
      MC.HUD.showToast('Sukses Tempa: Pedang Magnet Gosok!');
      MC.HUD.addChat('ipas', '[BENGKEL GOSOK] Kamu berhasil menyelaraskan magnet elementer besi dengan gosokan searah!');
      this.trackCraftQuest('Gosok');
      this.saveCrucial('craft', true);
      return true;
    },

    craftGeneric(itemId, needMap, method) {
      if (!this.consumeMaterials(needMap)) return false;
      this.addItemToBag(itemId, 1);
      MC.Audio.sfx('craft');
      MC.HUD.showToast(`Sukses Tempa (${method}): ${MC.Items.get(itemId).name}!`);
      this.trackCraftQuest(method);
      this.saveCrucial('craft', true);
      return true;
    },

    craftCustomWeapon(customObj, needMap, method) {
      if (!this.consumeMaterials(needMap)) return false;
      this.addItemToBag(customObj.id, 1, customObj);
      MC.Audio.sfx('craft');
      MC.HUD.showToast(`Sukses Rakit: ${customObj.name}!`);
      MC.HUD.addChat('ipas', `[ELEKTROMAGNET] Senjata dengan ${customObj.coils} lilitan & ${customObj.batteries} baterai siap dipakai!`);
      this.trackCraftQuest(method);
      this.saveCrucial('craft', true);
      return true;
    },

    /* -------------------- QUEST TRACKING -------------------- */
    trackKillQuest(monsterId) {
      MC.Quests.LIST.forEach((q) => {
        if (q.type !== 'kill' || q.target !== monsterId) return;
        const prog = (this.state.quests[q.id] = this.state.quests[q.id] || { count: 0, done: false, claimed: false });
        if (prog.claimed) return;
        prog.count = Math.min(q.required, prog.count + 1);
        if (prog.count >= q.required && !prog.done) {
          prog.done = true;
          MC.Audio.sfx('quest');
          MC.HUD.showToast(`Misi Selesai: ${q.title}! Klaim di Menu Misi [L]!`);
        }
      });
    },

    trackCraftQuest(method) {
      MC.Quests.LIST.forEach((q) => {
        if (q.type !== 'craft_method' || q.target !== method) return;
        const prog = (this.state.quests[q.id] = this.state.quests[q.id] || { count: 0, done: false, claimed: false });
        if (prog.claimed) return;
        prog.count = Math.min(q.required, prog.count + 1);
        if (prog.count >= q.required) {
          prog.done = true;
          MC.Audio.sfx('quest');
          MC.HUD.showToast(`Misi Selesai: ${q.title}! Klaim di Menu Misi [L]!`);
        }
      });
    },

    claimQuest(qId) {
      const q = MC.Quests.get(qId);
      const prog = this.state.quests[qId];
      if (!q || !prog || !prog.done || prog.claimed) return;
      prog.claimed = true;
      this.state.player.gold += q.rewardGold;
      this.gainExp(q.rewardExp);
      this.addItemToBag(q.rewardItem, q.rewardCount || 1);
      MC.Audio.sfx('quest');
      MC.HUD.showToast(`Hadiah Misi Diklaim: +${q.rewardExp} EXP & +${q.rewardGold} Koin!`);
      this.saveCrucial('stage_quest_clear', true);
    },

    getActiveQuest() {
      return MC.Quests.LIST.find((q) => !(this.state.quests[q.id] && this.state.quests[q.id].claimed)) || null;
    },

    getNpcQuestMarker(npcId) {
      const claimable = MC.Quests.LIST.some((q) => q.giver === npcId && this.state.quests[q.id] && this.state.quests[q.id].done && !this.state.quests[q.id].claimed);
      if (claimable) return '?';
      const active = MC.Quests.LIST.some((q) => q.giver === npcId && !(this.state.quests[q.id] && this.state.quests[q.id].claimed));
      return active ? '!' : null;
    },

    saveCrucial(reason, notify) {
      if (MC.Cloud && typeof MC.Cloud.saveCrucial === 'function') {
        MC.Cloud.saveCrucial(reason, notify);
      } else {
        MC.Storage.save(this.state);
        if (notify) {
          MC.HUD.showToast('Progress Saved!');
        }
      }
    },

    saveNow(notify) {
      if (notify !== false) MC.Audio.sfx('click');
      this.saveCrucial('manual', notify !== false);
    }
  };

  MC.Game = Game;
})();
