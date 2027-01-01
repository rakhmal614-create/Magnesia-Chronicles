/* ==========================================================================
   MAGNESIA CHRONICLES — Sistem Combat Real-Time, Gaya Tarik/Tolak & Loot
   ========================================================================== */
(function () {
  const MC = (window.MC = window.MC || {});

  const TS = MC.Maps.TILE_SIZE;

  const Combat = {
    monsters: [],
    projectiles: [],
    slashArcs: [],
    particles: [],
    floatTexts: [],
    lootDrops: [],
    lightningArcs: [],
    respawnQueue: [],

    resetForMap(mapId) {
      this.monsters = [];
      this.projectiles = [];
      this.slashArcs = [];
      this.particles = [];
      this.floatTexts = [];
      this.lootDrops = [];
      this.lightningArcs = [];
      this.respawnQueue = [];

      const mapObj = MC.Maps.get(mapId);
      mapObj.spawns.forEach((sp, idx) => {
        this.spawnMonster(sp.type, sp.tx * TS, sp.ty * TS, idx);
      });
    },

    spawnMonster(typeId, x, y, spawnId) {
      const def = MC.Monsters.get(typeId);
      if (!def) return;
      this.monsters.push({
        uid: 'm_' + spawnId + '_' + Math.random().toString(36).slice(2, 6),
        spawnId: spawnId,
        typeId: typeId,
        def: def,
        x: x,
        y: y,
        homeX: x,
        homeY: y,
        hp: def.hp,
        maxHp: def.hp,
        polarity: def.polarity,
        poleTimer: 6 + Math.random() * 2,
        vx: 0,
        vy: 0,
        knockX: 0,
        knockY: 0,
        atkCooldown: 0,
        stunTimer: 0,
        hitFlash: 0,
        scanned: false,
        bossSkillTimer: 5.5
      });
    },

    addFloatText(x, y, text, color, scale) {
      this.floatTexts.push({
        x: x + (Math.random() - 0.5) * 14,
        y: y,
        text: text,
        color: color || '#ffffff',
        scale: scale || 1,
        life: 0.95,
        maxLife: 0.95
      });
    },

    spawnParticles(x, y, color, count, speed) {
      const n = count || 8;
      for (let i = 0; i < n; i++) {
        const ang = Math.random() * Math.PI * 2;
        const spd = (speed || 70) * (0.4 + Math.random() * 0.8);
        this.particles.push({
          x: x,
          y: y,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd,
          color: color || '#ffd369',
          size: Math.random() < 0.5 ? 3 : 4,
          life: 0.35 + Math.random() * 0.3,
          maxLife: 0.65
        });
      }
    },

    // Hitung total stats hero dari level + points + equipment
    getPlayerStats(player) {
      let atk = 6 + player.str * 2.2 + player.level * 1.5;
      let tesla = 6 + player.mag * 2.4 + player.level * 1.5;
      let def = 2 + Math.floor(player.vit * 0.9) + Math.floor(player.level * 0.6);
      let maxHp = 80 + player.vit * 12 + (player.level - 1) * 18;
      let maxMp = 40 + player.mag * 6 + (player.level - 1) * 8;
      let crit = 5 + player.agi * 1.1;

      const slots = ['weapon', 'shield', 'armor', 'helm', 'charm'];
      slots.forEach((sl) => {
        const eq = player.equip[sl];
        if (!eq) return;
        const item = eq.crafted ? eq : MC.Items.get(eq.id);
        if (!item) return;
        atk += item.atk || 0;
        tesla += item.tesla || 0;
        def += item.def || 0;
        maxHp += item.hp || 0;
        maxMp += item.mp || 0;
        crit += item.crit || 0;
      });

      if (MC.Game.state.quizBuffTimer > 0) {
        atk = Math.round(atk * 1.15);
        tesla = Math.round(tesla * 1.15);
      }

      return {
        atk: Math.round(atk),
        tesla: Math.round(tesla),
        def: Math.round(def),
        maxHp: Math.round(maxHp),
        maxMp: Math.round(maxMp),
        crit: Math.min(65, Math.round(crit))
      };
    },

    // Terapkan serangan + hukum magnet (Tarik-Menarik vs Tolak-Menolak)
    damageMonster(m, rawDamage, mode, aimAngle) {
      const state = MC.Game.state;
      const p = state.player;
      const stats = this.getPlayerStats(p);
      let dmg = Math.max(2, rawDamage - Math.floor(m.def.def * 0.65));
      let label = null;
      let color = '#ffffff';
      let isCrit = Math.random() * 100 < stats.crit;

      // Evaluasi Interaksi Kutub Magnet pada Monster Magnetis
      if (m.def.isMagnetic && m.polarity !== 'NONE') {
        if (m.polarity !== p.polarity) {
          // Berlawanan: TARIK-MENARIK!
          dmg = Math.round(dmg * 1.45);
          isCrit = true;
          color = '#ffe07d';
          label = mode === 'pole' ? 'TARIK-MENARIK!' : 'CRIT KUTUB!';

          // Pull toward hero
          const dx = p.x - m.x;
          const dy = p.y - m.y;
          const dist = Math.hypot(dx, dy) || 1;
          const pullStrength = mode === 'pole' ? 280 : 95;
          if (dist > 34) {
            m.knockX += (dx / dist) * pullStrength;
            m.knockY += (dy / dist) * pullStrength;
          }
          if (mode === 'pole') m.stunTimer = Math.max(m.stunTimer, 0.85);
          MC.Audio.sfx('crit');
        } else {
          // Senama: TOLAK-MENOLAK!
          color = '#70d6ff';
          if (mode === 'pole') {
            dmg = Math.round(dmg * 1.15);
            label = 'TOLAK-MENOLAK!';
            const dx = m.x - p.x;
            const dy = m.y - p.y;
            const dist = Math.hypot(dx, dy) || 1;
            m.knockX += (dx / dist) * 380;
            m.knockY += (dy / dist) * 380;
            m.stunTimer = Math.max(m.stunTimer, 0.55);
            MC.Audio.sfx('repel');
          } else {
            // Regular hit with same pole pushes back slightly
            const dx = m.x - p.x;
            const dy = m.y - p.y;
            const dist = Math.hypot(dx, dy) || 1;
            m.knockX += (dx / dist) * 145;
            m.knockY += (dy / dist) * 145;
            MC.Audio.sfx('hit');
          }
        }
      } else {
        // Non-magnetic target
        if (mode === 'pole') {
          dmg = Math.max(2, Math.round(dmg * 0.4));
          color = '#b8c2d8';
          label = 'NON-MAGNETIS!';
          MC.Audio.sfx('click');
        } else {
          if (isCrit) {
            dmg = Math.round(dmg * 1.35);
            color = '#ffd369';
          }
          MC.Audio.sfx(isCrit ? 'crit' : 'hit');
        }
      }

      if (mode === 'electro') {
        dmg = Math.round(dmg * 1.25);
        color = '#ffe761';
      }

      m.hp -= dmg;
      m.hitFlash = 0.14;
      this.spawnParticles(m.x, m.y, p.polarity === 'N' ? '#ff6b81' : '#53e2ff', 7, 90);

      if (label) {
        this.addFloatText(m.x, m.y - 28, label, color, 1.05);
      }
      this.addFloatText(m.x, m.y - 12, `${dmg}${isCrit ? '!' : ''}`, color, isCrit ? 1.25 : 1);

      if (m.def.isBoss || m.def.isMiniBoss) {
        MC.World.triggerShake(3, 0.12);
      }

      if (m.hp <= 0) {
        this.onMonsterKilled(m);
      }
    },

    onMonsterKilled(m) {
      const state = MC.Game.state;
      const def = m.def;

      // Unlock Kodex entry
      if (!state.codex[m.typeId]) {
        state.codex[m.typeId] = true;
        MC.HUD.addChat('ipas', `[KODEX TERBUKA] ${def.name} (${def.materialType}): ${def.ipasFact}`);
        MC.HUD.showToast(`Kodex Baru: ${def.name}!`);
      }

      // Rewards
      state.statsMeta.totalKills = (state.statsMeta.totalKills || 0) + 1;
      const goldGain = def.gold[0] + Math.floor(Math.random() * (def.gold[1] - def.gold[0] + 1));
      state.player.gold += goldGain;
      MC.Game.gainExp(def.exp);
      this.addFloatText(m.x, m.y - 34, `+${def.exp} EXP  +${goldGain} Koin`, '#ffe07d', 1);
      this.spawnParticles(m.x, m.y, '#ffd369', 16, 120);

      MC.HUD.addChat('combat', `Mengalahkan ${def.name}! (+${def.exp} EXP, +${goldGain} Koin)`);

      // Quest kill tracking
      MC.Game.trackKillQuest(m.typeId);

      if (def.isBoss) {
        state.statsMeta.bossKills = (state.statsMeta.bossKills || 0) + 1;
        MC.HUD.showToast('VICTORY! Raja Magnetit Agung Berhasil Dikalahkan!', true);
        MC.Audio.sfx('levelup');
        MC.Game.saveCrucial('boss_clear', true);
      }

      // Drop loot items onto map
      def.drops.forEach((d) => {
        if (Math.random() <= d.chance) {
          this.lootDrops.push({
            uid: 'drop_' + Math.random().toString(36).slice(2, 8),
            itemId: d.id,
            x: m.x + (Math.random() - 0.5) * 32,
            y: m.y + (Math.random() - 0.5) * 26,
            life: 45
          });
        }
      });

      // Queue respawn
      this.respawnQueue.push({
        typeId: m.typeId,
        x: m.homeX,
        y: m.homeY,
        spawnId: m.spawnId,
        timer: def.isBoss ? 25 : 8.5
      });

      this.monsters = this.monsters.filter((x) => x !== m);
    },

    playerPrimaryAttack(aimAngle) {
      const state = MC.Game.state;
      const p = state.player;
      if (p.cd.attack > 0) return;
      const stats = this.getPlayerStats(p);
      p.attackAnim = 0.2;
      p.facingLeft = Math.cos(aimAngle) < 0;

      if (p.cls === 'knight') {
        p.cd.attack = 0.36;
        const arcColor = p.polarity === 'N' ? '#ff6b81' : '#53e2ff';
        this.slashArcs.push({
          x: p.x,
          y: p.y,
          angle: aimAngle,
          color: arcColor,
          radius: 68,
          life: 0.18,
          maxLife: 0.18
        });
        let hitAny = false;
        this.monsters.slice().forEach((m) => {
          const dist = Math.hypot(m.x - p.x, m.y - p.y);
          if (dist <= 78 + m.def.size * 0.4) {
            const angToM = Math.atan2(m.y - p.y, m.x - p.x);
            let diff = Math.abs(angToM - aimAngle);
            if (diff > Math.PI) diff = Math.PI * 2 - diff;
            if (diff <= 1.45 || dist < 44) {
              this.damageMonster(m, stats.atk, 'normal', aimAngle);
              hitAny = true;
            }
          }
        });
        if (!hitAny) MC.Audio.sfx('click');
      } else {
        // Mage or Ranger fires projectile
        p.cd.attack = p.cls === 'ranger' ? 0.3 : 0.38;
        const spd = p.cls === 'ranger' ? 460 : 370;
        const dmg = p.cls === 'mage' ? Math.round(stats.atk * 0.4 + stats.tesla * 0.75) : stats.atk;
        this.projectiles.push({
          fromPlayer: true,
          x: p.x,
          y: p.y,
          vx: Math.cos(aimAngle) * spd,
          vy: Math.sin(aimAngle) * spd,
          damage: dmg,
          mode: 'normal',
          color: p.polarity === 'N' ? '#ff5e73' : '#4fb0ff',
          radius: p.cls === 'mage' ? 7 : 5,
          life: 0.9
        });
        MC.Audio.sfx('click');
      }
    },

    castPolarityWave(aimAngle) {
      const state = MC.Game.state;
      const p = state.player;
      if (p.cd.pole > 0) return;
      if (p.mp < 8) {
        MC.HUD.showToast('Energi Fluks tidak cukup!');
        return;
      }
      p.mp -= 8;
      p.cd.pole = 2.4;
      const stats = this.getPlayerStats(p);

      this.projectiles.push({
        fromPlayer: true,
        x: p.x,
        y: p.y,
        vx: Math.cos(aimAngle) * 340,
        vy: Math.sin(aimAngle) * 340,
        damage: Math.round(stats.tesla * 1.15 + stats.atk * 0.5),
        mode: 'pole',
        pierce: true,
        hitIds: new Set(),
        color: p.polarity === 'N' ? '#ff4757' : '#3898ff',
        radius: 14,
        life: 0.75
      });
      MC.Audio.sfx('poleSwitch');
    },

    castFluxField() {
      const state = MC.Game.state;
      const p = state.player;
      if (p.cd.flux > 0) return;
      if (p.mp < 14) {
        MC.HUD.showToast('Energi Fluks tidak cukup!');
        return;
      }
      p.mp -= 14;
      p.cd.flux = 7.5;
      p.fluxTimer = 5.0;
      p.fluxTick = 0.4;
      MC.Audio.sfx('flux');
      MC.HUD.addChat('ipas', '[MEDAN FLUKS] Garis gaya magnet aktif! Menarik loot & melukai monster feromagnetik.');
    },

    castElectromagnetSurge() {
      const state = MC.Game.state;
      const p = state.player;
      if (p.cd.electro > 0) return;
      if (p.mp < 20) {
        MC.HUD.showToast('Energi Fluks tidak cukup!');
        return;
      }
      p.mp -= 20;
      p.cd.electro = 6.0;
      const stats = this.getPlayerStats(p);
      const wep = p.equip.weapon;
      const wepItem = wep ? (wep.crafted ? wep : MC.Items.get(wep.id)) : null;
      const coilBonus = wepItem && wepItem.coils ? wepItem.coils * 1.8 : 0;
      const dmg = Math.round(stats.tesla * 1.65 + coilBonus);

      MC.Audio.sfx('electro');
      MC.World.triggerShake(5, 0.22);
      this.spawnParticles(p.x, p.y, '#ffe761', 22, 160);

      let count = 0;
      this.monsters.slice().forEach((m) => {
        if (Math.hypot(m.x - p.x, m.y - p.y) <= 175) {
          this.lightningArcs.push({
            x1: p.x,
            y1: p.y,
            x2: m.x,
            y2: m.y,
            life: 0.28
          });
          this.damageMonster(m, dmg, 'electro', 0);
          count++;
        }
      });
      if (count === 0) {
        this.addFloatText(p.x, p.y - 28, 'SENGATAN ELEKTROMAGNET!', '#ffe761', 1);
      }
    },

    castHeal() {
      const state = MC.Game.state;
      const p = state.player;
      const stats = this.getPlayerStats(p);
      if (p.cd.heal > 0) return;
      if (p.hp >= stats.maxHp) {
        MC.HUD.showToast('HP masih penuh!');
        return;
      }
      const mpCost = 12;
      if (p.mp < mpCost) {
        MC.HUD.showToast('Energi Fluks (MP) tidak cukup! Pakai Ramuan Merah [5] atau Ramuan Biru [6].');
        return;
      }
      p.mp -= mpCost;
      p.cd.heal = 5.0;
      const healAmount = Math.round(45 + stats.tesla * 1.15);
      const before = p.hp;
      p.hp = Math.min(stats.maxHp, p.hp + healAmount);
      const gained = Math.max(1, Math.round(p.hp - before));
      MC.Audio.sfx('potion');
      this.spawnParticles(p.x, p.y, '#5ce67e', 14, 90);
      this.addFloatText(p.x, p.y - 26, `+${gained} HP`, '#5ce67e', 1.15);
    },

    castScan() {
      const state = MC.Game.state;
      const p = state.player;
      if (p.cd.scan > 0) return;
      p.cd.scan = 1.5;

      let closest = null;
      let minDist = 260;
      this.monsters.forEach((m) => {
        const d = Math.hypot(m.x - p.x, m.y - p.y);
        if (d < minDist) {
          minDist = d;
          closest = m;
        }
      });

      if (!closest) {
        MC.HUD.showToast('Dekati monster untuk memindai sifat magnetnya!');
        return;
      }

      closest.scanned = true;
      state.codex[closest.typeId] = true;
      MC.Audio.sfx('pickup');
      const poleInfo =
        closest.polarity === 'NONE'
          ? 'Tanpa Kutub'
          : closest.polarity === 'N'
          ? 'Kutub UTARA [N]'
          : 'Kutub SELATAN [S]';
      this.addFloatText(closest.x, closest.y - 36, `${closest.def.materialType} (${poleInfo})`, '#70d6ff', 1);
      MC.HUD.addChat('ipas', `[PINDAI IPAS] ${closest.def.name} = ${closest.def.materialType} | ${poleInfo}. ${closest.def.ipasFact}`);
    },

    collectNearbyLoot(radius) {
      const state = MC.Game.state;
      const p = state.player;
      let picked = 0;
      this.lootDrops = this.lootDrops.filter((drop) => {
        const d = Math.hypot(drop.x - p.x, drop.y - p.y);
        if (d <= radius) {
          const added = MC.Game.addItemToBag(drop.itemId, 1);
          if (added) {
            const it = MC.Items.get(drop.itemId);
            this.addFloatText(p.x, p.y - 26, `+1 ${it.name}`, '#6ef79a', 1);
            MC.HUD.addChat('drop', `[DROP] Memperoleh ${it.name} (${it.matClass || it.type}).`);
            MC.Audio.sfx('pickup');
            picked++;
            return false;
          }
        }
        return true;
      });
      return picked;
    },

    update(dt, mapId) {
      const state = MC.Game.state;
      const p = state.player;
      const mapObj = MC.Maps.get(mapId);
      const stats = this.getPlayerStats(p);

      // Respawn queue
      this.respawnQueue = this.respawnQueue.filter((rq) => {
        rq.timer -= dt;
        if (rq.timer <= 0) {
          this.spawnMonster(rq.typeId, rq.x, rq.y, rq.spawnId);
          return false;
        }
        return true;
      });

      // Player Flux Field Aura ticks
      if (p.fluxTimer > 0) {
        p.fluxTimer = Math.max(0, p.fluxTimer - dt);
        p.fluxTick -= dt;
        // Magnetically pull ground drops toward player!
        this.lootDrops.forEach((drop) => {
          const dx = p.x - drop.x;
          const dy = p.y - drop.y;
          const dist = Math.hypot(dx, dy);
          if (dist < 175 && dist > 6) {
            drop.x += (dx / dist) * 240 * dt;
            drop.y += (dy / dist) * 240 * dt;
          }
        });
        if (p.fluxTick <= 0) {
          p.fluxTick = 0.65;
          this.monsters.slice().forEach((m) => {
            if (m.def.isMagnetic && Math.hypot(m.x - p.x, m.y - p.y) <= 122) {
              this.damageMonster(m, Math.round(stats.tesla * 0.55), 'flux', 0);
            }
          });
        }
      }

      // Auto-pickup close drops
      this.collectNearbyLoot(26);

      // Loot lifetime
      this.lootDrops = this.lootDrops.filter((d) => {
        d.life -= dt;
        return d.life > 0;
      });

      // Projectiles
      this.projectiles = this.projectiles.filter((pr) => {
        pr.life -= dt;
        pr.x += pr.vx * dt;
        pr.y += pr.vy * dt;
        if (pr.life <= 0) return false;

        // Wall check
        const tx = Math.floor(pr.x / TS);
        const ty = Math.floor(pr.y / TS);
        if (tx < 0 || ty < 0 || tx >= MC.Maps.W || ty >= MC.Maps.H || MC.Maps.isSolidTile(mapObj.grid[ty][tx])) {
          this.spawnParticles(pr.x, pr.y, pr.color, 4, 50);
          return false;
        }

        if (pr.fromPlayer) {
          for (let i = 0; i < this.monsters.length; i++) {
            const m = this.monsters[i];
            if (pr.hitIds && pr.hitIds.has(m.uid)) continue;
            if (Math.hypot(m.x - pr.x, m.y - pr.y) <= pr.radius + m.def.size * 0.48) {
              if (pr.hitIds) pr.hitIds.add(m.uid);
              this.damageMonster(m, pr.damage, pr.mode, Math.atan2(pr.vy, pr.vx));
              if (!pr.pierce) return false;
            }
          }
        } else {
          // Monster projectile hitting player
          if (Math.hypot(p.x - pr.x, p.y - pr.y) <= pr.radius + 13) {
            this.damagePlayer(pr.damage);
            return false;
          }
        }
        return true;
      });

      // Update Monsters AI
      this.monsters.forEach((m) => {
        if (m.hitFlash > 0) m.hitFlash = Math.max(0, m.hitFlash - dt);
        if (m.atkCooldown > 0) m.atkCooldown = Math.max(0, m.atkCooldown - dt);
        if (m.stunTimer > 0) m.stunTimer = Math.max(0, m.stunTimer - dt);

        // Alternating polarity (Drone Kumparan / Raja Magnetit Agung)
        if (m.def.alternatesPolarity) {
          m.poleTimer -= dt;
          if (m.poleTimer <= 0) {
            m.poleTimer = m.def.isBoss ? 7.5 : 5.5;
            m.polarity = m.polarity === 'N' ? 'S' : 'N';
            this.addFloatText(
              m.x,
              m.y - 34,
              `BALIK KUTUB -> [${m.polarity}]!`,
              m.polarity === 'N' ? '#ff6b81' : '#70d6ff',
              1
            );
          }
        }

        // Apply knockback / pull momentum
        if (Math.abs(m.knockX) > 2 || Math.abs(m.knockY) > 2) {
          MC.World.moveEntity(mapObj, m, m.knockX * dt, m.knockY * dt, m.def.size * 0.35);
          m.knockX *= Math.pow(0.03, dt);
          m.knockY *= Math.pow(0.03, dt);
        }

        if (m.stunTimer > 0) return;

        const dx = p.x - m.x;
        const dy = p.y - m.y;
        const dist = Math.hypot(dx, dy) || 1;

        if (dist <= m.def.aggroRange) {
          // Boss special magnetic gravity pull / shockwave!
          if (m.def.isBoss) {
            m.bossSkillTimer -= dt;
            if (m.bossSkillTimer <= 0) {
              m.bossSkillTimer = 6.2;
              this.spawnParticles(m.x, m.y, m.polarity === 'N' ? '#ff4757' : '#3898ff', 18, 130);
              if (p.polarity !== m.polarity && dist < 240) {
                this.addFloatText(p.x, p.y - 26, 'TARIKAN RAJA MAGNETIT!', '#ff8c97', 1);
                const pullX = ((m.x - p.x) / dist) * 58;
                const pullY = ((m.y - p.y) / dist) * 58;
                MC.World.moveEntity(mapObj, p, pullX, pullY, 10);
              } else {
                // Shoot radial polar orbs
                for (let k = 0; k < 6; k++) {
                  const ang = (Math.PI * 2 * k) / 6;
                  this.projectiles.push({
                    fromPlayer: false,
                    x: m.x,
                    y: m.y,
                    vx: Math.cos(ang) * 210,
                    vy: Math.sin(ang) * 210,
                    damage: Math.round(m.def.atk * 0.8),
                    color: m.polarity === 'N' ? '#ff4757' : '#3898ff',
                    radius: 6,
                    life: 1.4
                  });
                }
              }
            }
          }

          // Move toward player or attack
          if (dist > m.def.size * 0.55 + 14) {
            const mx = (dx / dist) * m.def.speed * dt;
            const my = (dy / dist) * m.def.speed * dt;
            MC.World.moveEntity(mapObj, m, mx, my, m.def.size * 0.35);
          } else if (m.atkCooldown <= 0) {
            m.atkCooldown = m.def.isBoss ? 1.15 : 1.35;
            this.damagePlayer(m.def.atk);
          }
        } else {
          // Gentle patrol around home position
          const hdx = m.homeX - m.x;
          const hdy = m.homeY - m.y;
          const hdist = Math.hypot(hdx, hdy);
          if (hdist > 45) {
            MC.World.moveEntity(mapObj, m, (hdx / hdist) * 32 * dt, (hdy / hdist) * 32 * dt, m.def.size * 0.35);
          }
        }
      });

      // Visual effects timers
      this.slashArcs = this.slashArcs.filter((s) => ((s.life -= dt), s.life > 0));
      this.lightningArcs = this.lightningArcs.filter((l) => ((l.life -= dt), l.life > 0));
      this.particles = this.particles.filter((pt) => {
        pt.life -= dt;
        pt.x += pt.vx * dt;
        pt.y += pt.vy * dt;
        return pt.life > 0;
      });
      this.floatTexts = this.floatTexts.filter((ft) => {
        ft.life -= dt;
        ft.y -= 28 * dt;
        return ft.life > 0;
      });
    },

    damagePlayer(rawAtk) {
      const state = MC.Game.state;
      const p = state.player;
      if (p.invuln > 0) return;
      const stats = this.getPlayerStats(p);
      const dmg = Math.max(2, rawAtk - Math.floor(stats.def * 0.7));
      p.hp = Math.max(0, p.hp - dmg);
      p.invuln = 0.42;
      // Saat kena damage: HP bisa mulai pulih setelah jeda singkat (atau tekan [H]/[5]),
      // sedangkan MP/FLK ditahan lebih lama agar tidak langsung ikut pulih!
      p.hpRegenDelay = 2.5;
      p.mpRegenDelay = 7.5;
      MC.World.triggerShake(4, 0.14);
      this.addFloatText(p.x, p.y - 22, `-${dmg}`, '#ff5e73', 1.1);
      MC.Audio.sfx('hit');

      if (p.hp <= 0) {
        p.hp = Math.round(stats.maxHp * 0.65);
        p.mp = Math.max(Math.round(stats.maxMp * 0.25), Math.round(p.mp));
        p.hpRegenDelay = 0;
        p.mpRegenDelay = 5.0;
        MC.HUD.showToast('HP habis! Kamu dipulangkan ke Kota Magnesia (HP pulih, MP tidak penuh!).');
        MC.HUD.addChat('sys', '[SISTEM] Kamu pingsan! HP dipulihkan di Monumen Kota, energi Fluks (MP) perlu istirahat atau Ramuan Biru.');
        MC.Game.changeMap('town', 21.5, 17);
        MC.Game.saveCrucial('game_over', true);
      }
    },

    renderLoot(ctx, timeSec) {
      this.lootDrops.forEach((drop) => {
        const it = MC.Items.get(drop.itemId);
        if (!it) return;
        const bob = Math.sin(timeSec * 5 + drop.x) * 2.5;
        const spr = MC.PixelArt.getCanvas(it.icon, 2);
        ctx.save();
        ctx.fillStyle = 'rgba(255, 211, 105, 0.25)';
        ctx.beginPath();
        ctx.arc(drop.x, drop.y + 4, 12, 0, Math.PI * 2);
        ctx.fill();
        ctx.drawImage(spr, drop.x - 12, drop.y - 12 + bob, 24, 24);
        ctx.font = '8px Silkscreen, monospace';
        ctx.textAlign = 'center';
        ctx.fillStyle = '#d8ffe3';
        ctx.fillText(it.name, drop.x, drop.y + 18);
        ctx.restore();
      });
    },

    renderMonsters(ctx, timeSec) {
      this.monsters.forEach((m) => {
        const scale = m.def.isBoss ? 4 : m.def.isMiniBoss ? 3 : 2;
        const bob = Math.sin(timeSec * 5 + m.homeX) * 2;
        const spr = MC.PixelArt.getCanvas(m.def.sprite, scale);

        ctx.save();
        ctx.fillStyle = 'rgba(0,0,0,0.45)';
        ctx.fillRect(m.x - spr.width * 0.38, m.y + spr.height * 0.4, spr.width * 0.76, 6);

        if (m.hitFlash > 0) {
          ctx.filter = 'brightness(2.2)';
        }
        ctx.drawImage(spr, m.x - spr.width / 2, m.y - spr.height / 2 + bob);
        ctx.filter = 'none';

        // Monster HP bar + Polarity badge
        const bw = m.def.isBoss ? 68 : 38;
        const bx = m.x - bw / 2;
        const by = m.y - spr.height / 2 - 11;

        ctx.fillStyle = '#070910';
        ctx.fillRect(bx - 1, by - 1, bw + 2, 7);
        ctx.fillStyle = '#ff4757';
        ctx.fillRect(bx, by, Math.max(0, (m.hp / m.maxHp) * bw), 5);

        // Name & Polarity tag
        ctx.font = 'bold 9px Silkscreen, monospace';
        ctx.textAlign = 'center';
        const poleTag = m.polarity === 'N' ? '[N]' : m.polarity === 'S' ? '[S]' : '[Non]';
        const tagColor = m.polarity === 'N' ? '#ff7b89' : m.polarity === 'S' ? '#70c4ff' : '#b8c2d8';
        ctx.fillStyle = '#070910';
        ctx.fillText(`${poleTag} ${m.def.name}`, m.x + 1, by - 4);
        ctx.fillStyle = tagColor;
        ctx.fillText(`${poleTag} ${m.def.name}`, m.x, by - 5);

        ctx.restore();
      });
    },

    renderEffects(ctx) {
      // Slash arcs
      this.slashArcs.forEach((s) => {
        ctx.save();
        ctx.strokeStyle = s.color;
        ctx.globalAlpha = s.life / s.maxLife;
        ctx.lineWidth = 6;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.radius * 0.72, s.angle - 1.1, s.angle + 1.1);
        ctx.stroke();
        ctx.restore();
      });

      // Projectiles
      this.projectiles.forEach((pr) => {
        ctx.save();
        ctx.fillStyle = pr.color;
        ctx.beginPath();
        ctx.arc(pr.x, pr.y, pr.radius, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 2;
        ctx.stroke();
        ctx.restore();
      });

      // Lightning arcs
      this.lightningArcs.forEach((l) => {
        ctx.save();
        ctx.strokeStyle = '#ffe761';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(l.x1, l.y1);
        const midX = (l.x1 + l.x2) / 2 + (Math.random() - 0.5) * 26;
        const midY = (l.y1 + l.y2) / 2 + (Math.random() - 0.5) * 26;
        ctx.lineTo(midX, midY);
        ctx.lineTo(l.x2, l.y2);
        ctx.stroke();
        ctx.restore();
      });

      // Particles
      this.particles.forEach((pt) => {
        ctx.fillStyle = pt.color;
        ctx.globalAlpha = Math.max(0, pt.life / pt.maxLife);
        ctx.fillRect(Math.round(pt.x), Math.round(pt.y), pt.size, pt.size);
      });
      ctx.globalAlpha = 1;

      // Floating numbers
      this.floatTexts.forEach((ft) => {
        ctx.save();
        ctx.globalAlpha = Math.min(1, (ft.life / ft.maxLife) * 1.4);
        ctx.font = `bold ${Math.round(11 * ft.scale)}px Silkscreen, monospace`;
        ctx.textAlign = 'center';
        ctx.fillStyle = '#070910';
        ctx.fillText(ft.text, ft.x + 1, ft.y + 1);
        ctx.fillStyle = ft.color;
        ctx.fillText(ft.text, ft.x, ft.y);
        ctx.restore();
      });
    }
  };

  MC.Combat = Combat;
})();
