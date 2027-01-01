/* ==========================================================================
   MAGNESIA CHRONICLES — Renderer Peta Pixel 2D, Kamera, NPC & Portal
   ========================================================================== */
(function () {
  const MC = (window.MC = window.MC || {});

  const TS = MC.Maps.TILE_SIZE;

  const World = {
    camX: 0,
    camY: 0,
    shakeTimer: 0,
    shakeIntensity: 0,

    triggerShake(intensity, duration) {
      this.shakeIntensity = Math.max(this.shakeIntensity, intensity || 4);
      this.shakeTimer = Math.max(this.shakeTimer, duration || 0.2);
    },

    updateCamera(player, canvasW, canvasH, dt) {
      const worldW = MC.Maps.W * TS;
      const worldH = MC.Maps.H * TS;

      let targetX = player.x - canvasW / 2;
      let targetY = player.y - canvasH / 2;
      targetX = Math.max(0, Math.min(Math.max(0, worldW - canvasW), targetX));
      targetY = Math.max(0, Math.min(Math.max(0, worldH - canvasH), targetY));

      if (worldW < canvasW) targetX = -(canvasW - worldW) / 2;
      if (worldH < canvasH) targetY = -(canvasH - worldH) / 2;

      this.camX += (targetX - this.camX) * Math.min(1, dt * 10);
      this.camY += (targetY - this.camY) * Math.min(1, dt * 10);

      if (this.shakeTimer > 0) {
        this.shakeTimer = Math.max(0, this.shakeTimer - dt);
        if (this.shakeTimer === 0) this.shakeIntensity = 0;
      }
    },

    canMoveTo(mapObj, nx, ny, halfSize) {
      const r = halfSize || 10;
      const corners = [
        [nx - r, ny - r],
        [nx + r, ny - r],
        [nx - r, ny + r],
        [nx + r, ny + r]
      ];
      for (let i = 0; i < corners.length; i++) {
        const tx = Math.floor(corners[i][0] / TS);
        const ty = Math.floor(corners[i][1] / TS);
        if (tx < 0 || ty < 0 || tx >= MC.Maps.W || ty >= MC.Maps.H) return false;
        const code = mapObj.grid[ty][tx];
        if (MC.Maps.isSolidTile(code)) return false;
      }
      return true;
    },

    moveEntity(mapObj, ent, dx, dy, halfSize) {
      const nx = ent.x + dx;
      if (this.canMoveTo(mapObj, nx, ent.y, halfSize)) {
        ent.x = nx;
      }
      const ny = ent.y + dy;
      if (this.canMoveTo(mapObj, ent.x, ny, halfSize)) {
        ent.y = ny;
      }
    },

    drawTile(ctx, code, px, py, tx, ty, timeSec, mapId) {
      const hash = (tx * 37 + ty * 17) % 11;
      switch (code) {
        case 0: // Grass
          ctx.fillStyle = mapId === 'forest_nonmag' ? '#1c4236' : '#265c3b';
          ctx.fillRect(px, py, TS, TS);
          ctx.fillStyle = mapId === 'forest_nonmag' ? '#255746' : '#317347';
          if (hash < 4) ctx.fillRect(px + (hash * 5) % 24, py + 6, 4, 4);
          if (hash === 2) {
            ctx.fillStyle = mapId === 'forest_nonmag' ? '#ff9f43' : '#ffe07d';
            ctx.fillRect(px + 20, py + 20, 4, 4);
          }
          break;
        case 1: // Cobble path
          ctx.fillStyle = '#4c4642';
          ctx.fillRect(px, py, TS, TS);
          ctx.fillStyle = '#635c56';
          ctx.fillRect(px + 2, py + 2, 12, 12);
          ctx.fillRect(px + 16, py + 16, 12, 12);
          ctx.fillStyle = '#383330';
          ctx.fillRect(px + 16, py + 4, 10, 10);
          break;
        case 2: // Animated water
          ctx.fillStyle = '#184b85';
          ctx.fillRect(px, py, TS, TS);
          ctx.fillStyle = '#2e77c9';
          const waveOff = Math.floor((timeSec * 4 + tx + ty) % 3) * 4;
          ctx.fillRect(px + 4 + waveOff, py + 8, 12, 3);
          ctx.fillRect(px + 10 - waveOff, py + 22, 10, 3);
          break;
        case 3: // Pixel Tree
          ctx.fillStyle = mapId === 'forest_nonmag' ? '#1c4236' : '#265c3b';
          ctx.fillRect(px, py, TS, TS);
          ctx.fillStyle = '#5c3b21';
          ctx.fillRect(px + 12, py + 18, 8, 12);
          ctx.fillStyle = mapId === 'forest_nonmag' ? '#2c6947' : '#1b4a2b';
          ctx.fillRect(px + 4, py + 6, 24, 16);
          ctx.fillStyle = mapId === 'forest_nonmag' ? '#469663' : '#2f7843';
          ctx.fillRect(px + 6, py + 2, 20, 14);
          ctx.fillStyle = mapId === 'forest_nonmag' ? '#6bc284' : '#4fa35d';
          ctx.fillRect(px + 10, py + 4, 10, 6);
          break;
        case 4: // Iron Field sandy-metallic soil
          ctx.fillStyle = '#3b363f';
          ctx.fillRect(px, py, TS, TS);
          ctx.fillStyle = '#4e4754';
          if (hash < 5) ctx.fillRect(px + (hash * 6) % 24, py + 10, 5, 3);
          if (hash === 7) {
            ctx.fillStyle = '#7e8da8';
            ctx.fillRect(px + 14, py + 20, 4, 4);
          }
          break;
        case 5: // Iron rock spire
          ctx.fillStyle = '#3b363f';
          ctx.fillRect(px, py, TS, TS);
          ctx.fillStyle = '#252b3b';
          ctx.fillRect(px + 4, py + 8, 24, 22);
          ctx.fillStyle = '#536280';
          ctx.fillRect(px + 6, py + 4, 20, 18);
          ctx.fillStyle = hash % 2 === 0 ? '#ff4757' : '#3898ff';
          ctx.fillRect(px + 13, py + 10, 6, 6);
          break;
        case 6: // Citadel basalt floor
          ctx.fillStyle = '#181c2b';
          ctx.fillRect(px, py, TS, TS);
          ctx.fillStyle = '#23293d';
          ctx.fillRect(px + 1, py + 1, TS - 2, TS - 2);
          ctx.fillStyle = '#141724';
          ctx.fillRect(px + 8, py + 8, 16, 16);
          break;
        case 7: // Citadel Tesla wall / pillar
          ctx.fillStyle = '#10131e';
          ctx.fillRect(px, py, TS, TS);
          ctx.fillStyle = '#2c3654';
          ctx.fillRect(px + 3, py + 3, 26, 26);
          ctx.fillStyle = '#50608f';
          ctx.fillRect(px + 6, py + 6, 20, 10);
          ctx.fillStyle = Math.sin(timeSec * 5 + tx) > 0 ? '#53e2ff' : '#ffd369';
          ctx.fillRect(px + 13, py + 13, 6, 6);
          break;
        case 8: // Magnetic rune floor
          ctx.fillStyle = '#202945';
          ctx.fillRect(px, py, TS, TS);
          ctx.fillStyle = '#2d3b61';
          ctx.fillRect(px + 2, py + 2, TS - 4, TS - 4);
          ctx.fillStyle = (tx + ty) % 2 === 0 ? 'rgba(255,71,87,0.35)' : 'rgba(56,152,255,0.35)';
          ctx.fillRect(px + 12, py + 12, 8, 8);
          break;
        case 9: // Town plaza tiles
          ctx.fillStyle = '#5d6375';
          ctx.fillRect(px, py, TS, TS);
          ctx.fillStyle = (tx + ty) % 2 === 0 ? '#6e758a' : '#525869';
          ctx.fillRect(px + 1, py + 1, TS - 2, TS - 2);
          break;
        case 10: // Wooden bridge
          ctx.fillStyle = '#734b2a';
          ctx.fillRect(px, py, TS, TS);
          ctx.fillStyle = '#99673c';
          ctx.fillRect(px + 2, py + 3, TS - 4, 6);
          ctx.fillRect(px + 2, py + 13, TS - 4, 6);
          ctx.fillRect(px + 2, py + 23, TS - 4, 6);
          break;
      }
    },

    render(ctx, state, canvasW, canvasH, timeSec) {
      const mapObj = MC.Maps.get(state.mapId);
      ctx.imageSmoothingEnabled = false;

      // Clear background
      ctx.fillStyle = '#090c14';
      ctx.fillRect(0, 0, canvasW, canvasH);

      let sx = 0;
      let sy = 0;
      if (this.shakeTimer > 0) {
        sx = (Math.random() - 0.5) * this.shakeIntensity * 2;
        sy = (Math.random() - 0.5) * this.shakeIntensity * 2;
      }

      ctx.save();
      ctx.translate(Math.round(-this.camX + sx), Math.round(-this.camY + sy));

      // Visible tile bounds
      const startCol = Math.max(0, Math.floor(this.camX / TS) - 1);
      const endCol = Math.min(MC.Maps.W - 1, Math.ceil((this.camX + canvasW) / TS) + 1);
      const startRow = Math.max(0, Math.floor(this.camY / TS) - 1);
      const endRow = Math.min(MC.Maps.H - 1, Math.ceil((this.camY + canvasH) / TS) + 1);

      for (let ty = startRow; ty <= endRow; ty++) {
        for (let tx = startCol; tx <= endCol; tx++) {
          this.drawTile(ctx, mapObj.grid[ty][tx], tx * TS, ty * TS, tx, ty, timeSec, mapObj.id);
        }
      }

      // Town Giant Magnet Monument
      if (mapObj.monument) {
        const mx = mapObj.monument.tx * TS;
        const my = mapObj.monument.ty * TS;
        const pulse = Math.sin(timeSec * 3) * 6;
        ctx.save();
        ctx.strokeStyle = 'rgba(112, 214, 255, 0.35)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(mx, my, 44 + pulse, 0, Math.PI * 2);
        ctx.stroke();

        // Pedestal
        ctx.fillStyle = '#252f4a';
        ctx.fillRect(mx - 22, my - 10, 44, 28);
        ctx.fillStyle = '#ffd369';
        ctx.fillRect(mx - 24, my + 14, 48, 6);
        // Horseshoe magnet pixel art
        const magSpr = MC.PixelArt.getCanvas('stone_magnetite', 3);
        ctx.drawImage(magSpr, mx - magSpr.width / 2, my - 34 + Math.sin(timeSec * 2.5) * 3);

        ctx.font = 'bold 10px Silkscreen, monospace';
        ctx.textAlign = 'center';
        ctx.fillStyle = '#70d6ff';
        ctx.fillText('MONUMEN PEMULIHAN MAGNET', mx, my + 34);
        ctx.restore();
      }

      // Warp Portals
      mapObj.portals.forEach((p) => {
        const px = p.tx * TS;
        const py = p.ty * TS;
        const r = 18 + Math.sin(timeSec * 5) * 3;
        ctx.save();
        ctx.fillStyle = 'rgba(56, 152, 255, 0.28)';
        ctx.beginPath();
        ctx.arc(px, py, r + 6, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#70d6ff';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(px, py, r, 0, Math.PI * 2);
        ctx.stroke();
        ctx.strokeStyle = '#ff6b81';
        ctx.beginPath();
        ctx.arc(px, py, r * 0.55, timeSec * 3, timeSec * 3 + Math.PI * 1.4);
        ctx.stroke();

        ctx.font = 'bold 10px Silkscreen, monospace';
        ctx.textAlign = 'center';
        ctx.fillStyle = '#ffe07d';
        ctx.fillText(p.label, px, py - 26);
        ctx.restore();
      });

      // Mineable Ore Nodes
      (state.oreCooldowns || []).forEach((node) => {
        if (node.mapId !== state.mapId || node.cooldown > 0) return;
        const ox = node.tx * TS;
        const oy = node.ty * TS;
        const spr = MC.PixelArt.getCanvas(MC.Items.get(node.dropId).icon, 2);
        ctx.save();
        ctx.fillStyle = '#252b3b';
        ctx.fillRect(ox - 16, oy - 12, 32, 24);
        ctx.drawImage(spr, ox - spr.width / 2, oy - spr.height / 2 - 4);
        if (Math.sin(timeSec * 6 + ox) > 0.3) {
          ctx.fillStyle = '#ffe07d';
          ctx.fillRect(ox + 8, oy - 12, 4, 4);
        }
        ctx.font = '9px Silkscreen, monospace';
        ctx.textAlign = 'center';
        ctx.fillStyle = '#d8e0ef';
        ctx.fillText(node.name, ox, oy + 22);
        ctx.restore();
      });

      // Ground Loot Drops
      MC.Combat.renderLoot(ctx, timeSec);

      // NPCs
      const hero = state.player;
      mapObj.npcs.forEach((npc, idx) => {
        const nx = npc.tx * TS;
        const ny = npc.ty * TS;
        const bob = Math.sin(timeSec * 3 + nx) * 2;
        ctx.fillStyle = 'rgba(0,0,0,0.45)';
        ctx.fillRect(nx - 12, ny + 12, 24, 6);
        const spr = MC.PixelArt.getCanvas(npc.sprite, 2);
        ctx.drawImage(spr, nx - spr.width / 2, ny - spr.height / 2 + bob);

        // Quest indicator ! or ?
        const marker = MC.Game.getNpcQuestMarker(npc.id);
        if (marker) {
          ctx.font = 'bold 14px "Press Start 2P", monospace';
          ctx.textAlign = 'center';
          ctx.fillStyle = marker === '?' ? '#5ce67e' : '#ffd369';
          ctx.fillText(marker, nx, ny - 24 + Math.sin(timeSec * 6) * 2);
        }

        // Ambient interactive speech bubble when player is nearby
        const distHero = Math.hypot(hero.x - nx, hero.y - ny);
        const npcDlg = MC.NPCs && MC.NPCs.getDialog(npc.id);
        if (npcDlg && npcDlg.barks && npcDlg.barks.length > 0 && distHero < 210) {
          const barkIdx = Math.floor((timeSec / 4.5 + idx) % npcDlg.barks.length);
          const bark = npcDlg.barks[barkIdx];
          ctx.save();
          ctx.font = '9px Silkscreen, monospace';
          ctx.textAlign = 'center';
          const bw = Math.min(260, ctx.measureText(bark).width + 14);
          const by = marker ? ny - 54 : ny - 42;
          ctx.fillStyle = 'rgba(11, 15, 27, 0.92)';
          ctx.fillRect(nx - bw / 2, by, bw, 17);
          ctx.strokeStyle = '#70d6ff';
          ctx.strokeRect(nx - bw / 2, by, bw, 17);
          ctx.fillStyle = '#eef7ff';
          ctx.fillText(bark, nx, by + 11.5);
          ctx.restore();
        }

        ctx.font = 'bold 10px Silkscreen, monospace';
        ctx.textAlign = 'center';
        ctx.fillStyle = '#070910';
        ctx.fillText(npc.name, nx + 1, ny + 29);
        ctx.fillStyle = '#ffd369';
        ctx.fillText(npc.name, nx, ny + 28);
      });

      // Warnet Simulated Players
      MC.WarnetSim.render(ctx, state.mapId, timeSec);

      // Monsters
      MC.Combat.renderMonsters(ctx, timeSec);

      // Hero
      const p = state.player;
      const moving = Math.abs(p.vx) > 2 || Math.abs(p.vy) > 2;
      const bobY = moving ? Math.abs(Math.sin(timeSec * 14)) * -3 : Math.sin(timeSec * 3) * 1.5;

      // Flux Field Aura (Skill 3)
      if (p.fluxTimer > 0) {
        ctx.save();
        const fluxR = 115;
        ctx.strokeStyle = p.polarity === 'N' ? 'rgba(255, 71, 87, 0.55)' : 'rgba(56, 152, 255, 0.55)';
        ctx.lineWidth = 2;
        ctx.setLineDash([8, 6]);
        ctx.beginPath();
        ctx.arc(p.x, p.y, fluxR, timeSec * 2.5, timeSec * 2.5 + Math.PI * 2);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(p.x, p.y, fluxR * 0.65, -timeSec * 3, -timeSec * 3 + Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }

      // Shadow
      ctx.fillStyle = 'rgba(0,0,0,0.5)';
      ctx.fillRect(p.x - 12, p.y + 13, 24, 6);

      // Polarity subtle ring under hero
      ctx.strokeStyle = p.polarity === 'N' ? 'rgba(255, 71, 87, 0.65)' : 'rgba(56, 152, 255, 0.65)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(p.x, p.y + 14, 15, 6, 0, 0, Math.PI * 2);
      ctx.stroke();

      MC.PixelArt.drawHeroToCanvas(ctx, p.cls, p.polarity, p.x, p.y, 2, bobY, p.facingLeft);

      // Draw equipped weapon pixel icon beside hand
      const wepId = p.equip && p.equip.weapon ? p.equip.weapon.id : null;
      if (wepId && MC.Items.get(wepId)) {
        const wepSpr = MC.PixelArt.getCanvas(MC.Items.get(wepId).icon, 1);
        const dirSign = p.facingLeft ? -1 : 1;
        const swingAng = p.attackAnim > 0 ? dirSign * (1.2 - p.attackAnim * 6) : dirSign * 0.25;
        ctx.save();
        ctx.translate(p.x + dirSign * 12, p.y + 2 + bobY);
        ctx.rotate(swingAng);
        if (p.facingLeft) ctx.scale(-1, 1);
        ctx.drawImage(wepSpr, -4, -12);
        ctx.restore();
      }

      // Player Nametag
      ctx.font = 'bold 10px Silkscreen, monospace';
      ctx.textAlign = 'center';
      ctx.fillStyle = '#070910';
      ctx.fillText(`[${p.guild}] ${p.name}`, p.x + 1, p.y - 23);
      ctx.fillStyle = '#ffffff';
      ctx.fillText(`[${p.guild}] ${p.name}`, p.x, p.y - 24);

      // Projectiles, Slash Arcs, Particles, Floating Damage Numbers
      MC.Combat.renderEffects(ctx, timeSec);

      ctx.restore();
    }
  };

  MC.World = World;
})();
