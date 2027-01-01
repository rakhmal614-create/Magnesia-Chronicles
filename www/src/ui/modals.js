/* ==========================================================================
   MAGNESIA CHRONICLES — Jendela RPG Khusus: Paper-Doll, Tas, Bengkel Magnet,
   Dialog NPC/Toko, Misi, Kodex IPAS & Kuis, serta Papan Peringkat Warnet
   ========================================================================== */
(function () {
  const MC = (window.MC = window.MC || {});

  let activeModal = null;
  let bagFilter = 'all';
  let forgeTab = 'gosok';
  let codexTab = 'bestiary';
  let activeNpcId = null;
  let npcDialogState = {
    npcId: null,
    mode: 'greeting', // 'greeting' | 'topic' | 'quiz' | 'sort'
    topicId: null,
    quizFeedback: null,
    sortIndex: 0,
    sortFeedback: null
  };

  // Interactive Forge states
  let rubProgress = 0; // 0..5 strokes
  let rubLastX = null;
  let rubSwiping = false;
  let inductCharge = 0; // 0..100
  let inductTarget = 'w_spear_induct';
  let electroTarget = 'w_staff_electro';
  let electroCoils = 10;
  let electroBatteries = 1;
  let electroSwitchOn = true;
  let forgeAnimId = null;

  function rarityColor(r) {
    switch (r) {
      case 'uncommon': return '#5ce67e';
      case 'rare': return '#4da6ff';
      case 'epic': return '#c77dff';
      case 'mythic': return '#ff9f43';
      default: return '#b8c2d8';
    }
  }

  function buildItemTip(it) {
    const col = rarityColor(it.rarity);
    const stats = [];
    if (it.atk) stats.push(`ATK +${it.atk}`);
    if (it.tesla) stats.push(`TSL +${it.tesla}`);
    if (it.def) stats.push(`DEF +${it.def}`);
    if (it.hp) stats.push(`HP +${it.hp}`);
    if (it.mp) stats.push(`FLK +${it.mp}`);
    if (it.crit) stats.push(`CRIT +${it.crit}%`);
    if (it.coils) stats.push(`${it.coils} Lilitan`);
    if (it.matClass) stats.push(it.matClass);
    return `<b style="color:${col}">${it.name}</b>` +
      (stats.length ? `<div style="color:#ffd369;margin:2px 0;">${stats.join(' • ')}</div>` : '') +
      `<div style="color:#dbe4ff;">${it.desc}</div>`;
  }

  MC.Modals = {
    isOpen() {
      return !!activeModal;
    },

    init() {
      document.getElementById('modal-close-btn').addEventListener('click', () => this.close());
      document.getElementById('modal-backdrop').addEventListener('click', (e) => {
        if (e.target.id === 'modal-backdrop') this.close();
      });
    },

    open(type, extra) {
      if (activeModal === type && !extra) {
        this.close();
        return;
      }
      if (MC.Input) MC.Input.reset();
      activeModal = type;
      if (type === 'npc' && extra) {
        activeNpcId = extra;
        if (npcDialogState.npcId !== extra) {
          npcDialogState = {
            npcId: extra,
            mode: 'greeting',
            topicId: null,
            quizFeedback: null,
            sortIndex: 0,
            sortFeedback: null
          };
        }
      }
      document.getElementById('modal-backdrop').classList.remove('hidden');
      this.render();
    },

    close() {
      activeModal = null;
      if (MC.Input) MC.Input.reset();
      if (forgeAnimId) {
        cancelAnimationFrame(forgeAnimId);
        forgeAnimId = null;
      }
      document.getElementById('modal-backdrop').classList.add('hidden');
    },

    render() {
      if (!activeModal) return;
      if (forgeAnimId) {
        cancelAnimationFrame(forgeAnimId);
        forgeAnimId = null;
      }
      const titleEl = document.getElementById('modal-title');
      const bodyEl = document.getElementById('modal-body');

      switch (activeModal) {
        case 'equip':
          titleEl.textContent = 'PERLENGKAPAN & STATUS PETUALANG';
          this.renderEquip(bodyEl);
          break;
        case 'inventory':
          titleEl.textContent = 'TAS PENYIMPANAN & BAHAN IPAS';
          this.renderInventory(bodyEl);
          break;
        case 'forge':
          titleEl.textContent = 'BENGKEL PEMBUATAN MAGNET (3 METODE IPAS)';
          this.renderForge(bodyEl);
          break;
        case 'quests':
          titleEl.textContent = 'DAFTAR MISI WARNET & EKSPEDISI';
          this.renderQuests(bodyEl);
          break;
        case 'codex':
          titleEl.textContent = 'KODEX MAGNESIA (ENSIKLOPEDIA & KUIS IPAS)';
          this.renderCodex(bodyEl);
          break;
        case 'ranking':
          titleEl.textContent = 'PAPAN PERINGKAT WARNET NUSANTARA';
          this.renderRanking(bodyEl);
          break;
        case 'npc':
          titleEl.textContent = 'INTERAKSI NPC';
          this.renderNpc(bodyEl);
          break;
      }
    },

    /* -------------------- 1. PAPER-DOLL EQUIP & STATS -------------------- */
    renderEquip(el) {
      const p = MC.Game.state.player;
      const stats = MC.Combat.getPlayerStats(p);
      const cls = MC.Items.CLASSES[p.cls];

      const renderSlot = (slotKey, label) => {
        const eq = p.equip[slotKey];
        const it = eq ? (eq.crafted ? eq : MC.Items.get(eq.id)) : null;
        if (!it) {
          return `
            <div class="equip-slot-card" data-unequip="${slotKey}" title="Slot kosong — pasang dari Tas [I]">
              <span class="slot-type-lbl">${label}</span>
              <span style="font-size:16px;color:#3b4a70;">+</span>
              <span class="slot-item-lbl" style="color:#5e6d91;">Kosong</span>
            </div>
          `;
        }
        return `
          <div class="equip-slot-card rarity-${it.rarity}" data-unequip="${slotKey}" data-tip="${buildItemTip(it).replace(/"/g, '&quot;')}<div style='color:#ff8c97;margin-top:3px;'>Klik untuk lepas</div>">
            <span class="slot-type-lbl">${label}</span>
            <img src="${MC.PixelArt.getIconUrl(it.icon, 2)}" alt="${it.name}" />
            <span class="slot-item-lbl" style="color:${rarityColor(it.rarity)}">${it.name}</span>
          </div>
        `;
      };

      el.innerHTML = `
        <div class="equip-layout">
          <div class="paperdoll-stage">
            <div class="doll-col">
              ${renderSlot('helm', 'HELM')}
              ${renderSlot('weapon', 'SENJATA')}
              ${renderSlot('charm', 'JIMAT')}
            </div>

            <div class="doll-center">
              <div style="font-size:10px;color:#ffd369;font-weight:700;">[${p.guild}] ${p.name}</div>
              <div style="font-size:9px;color:#9ed0ff;">Lv.${p.level} ${cls.name}</div>
              <div class="doll-avatar-box">
                <canvas id="doll-preview-canvas" width="96" height="96"></canvas>
              </div>
              <div style="font-size:9px;color:${p.polarity === 'N' ? '#ff7b89' : '#70c4ff'};">
                Kutub Aktif: ${p.polarity === 'N' ? 'UTARA [N]' : 'SELATAN [S]'}
              </div>
              <div style="font-size:9px;color:#93a3c7;text-align:center;line-height:1.4;">
                ATK: <b style="color:#fff">${stats.atk}</b> | TSL: <b style="color:#70d6ff">${stats.tesla}</b><br/>
                DEF: <b style="color:#fff">${stats.def}</b> | CRIT: <b style="color:#ffd369">${stats.crit}%</b>
              </div>
            </div>

            <div class="doll-col">
              ${renderSlot('armor', 'ZIRAH')}
              ${renderSlot('shield', 'INTI/PERISAI')}
            </div>
          </div>

          <div class="stats-panel">
            <div style="display:flex;justify-content:space-between;align-items:center;">
              <span style="color:#ffd369;font-weight:700;font-size:11px;">ALOKASI POIN STATUS</span>
              <span style="color:#5ce67e;font-size:11px;font-weight:700;">Sisa Poin: ${p.statPoints}</span>
            </div>

            ${[
              { key: 'str', name: 'STR (Kekuatan Fisik)', sub: 'Menambah ATK serangan fisik', val: p.str },
              { key: 'mag', name: 'MAG (Daya Tesla)', sub: 'Menambah TSL skill magnet & Fluks Max', val: p.mag },
              { key: 'vit', name: 'VIT (Ketahanan Baja)', sub: 'Menambah HP Max & DEF', val: p.vit },
              { key: 'agi', name: 'AGI (Kelincahan)', sub: 'Menambah Peluang Critical & Gerak', val: p.agi }
            ]
              .map(
                (st) => `
              <div class="stat-alloc-row">
                <div>
                  <div class="stat-name">${st.name}: <span style="color:#fff">${st.val}</span></div>
                  <div class="stat-sub">${st.sub}</div>
                </div>
                <button class="rpg-btn primary" data-addstat="${st.key}" ${p.statPoints <= 0 ? 'disabled' : ''}>+1</button>
              </div>
            `
              )
              .join('')}

            <div style="margin-top:6px;padding:8px;background:#0c1120;border:1px dashed #3898ff;font-size:9px;line-height:1.45;color:#cfe2ff;">
              <b>Rumus Tempur IPAS:</b><br/>
              • Kutub Berlawanan (N vs S) = <b>Tarik-Menarik &amp; CRIT 1.45x</b>!<br/>
              • Kutub Sama (N vs N / S vs S) = <b>Tolak-Menolak</b> (dorong monster menjauh)!
            </div>
          </div>
        </div>
      `;

      // Render enlarged hero preview
      const dc = document.getElementById('doll-preview-canvas');
      if (dc) {
        const dctx = dc.getContext('2d');
        dctx.imageSmoothingEnabled = false;
        MC.PixelArt.drawHeroToCanvas(dctx, p.cls, p.polarity, 48, 48, 4, 0, false);
      }

      el.querySelectorAll('[data-addstat]').forEach((btn) => {
        btn.addEventListener('click', () => {
          if (p.statPoints > 0) {
            p[btn.dataset.addstat]++;
            p.statPoints--;
            MC.Audio.sfx('equip');
            MC.Game.saveCrucial('upgrade_stat', true);
            this.render();
          }
        });
      });

      el.querySelectorAll('[data-unequip]').forEach((card) => {
        card.addEventListener('click', () => {
          const sl = card.dataset.unequip;
          if (p.equip[sl]) {
            MC.Game.unequipSlot(sl);
            this.render();
          }
        });
      });
    },

    /* -------------------- 2. INVENTORY BAG -------------------- */
    renderInventory(el) {
      const p = MC.Game.state.player;
      const items = p.bag.filter((entry) => {
        const it = entry.crafted ? entry : MC.Items.get(entry.id);
        if (!it) return false;
        if (bagFilter === 'all') return true;
        if (bagFilter === 'equip') return !!it.slot;
        return it.type === bagFilter;
      });

      el.innerHTML = `
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;flex-wrap:wrap;gap:8px;">
          <div class="bag-filters" style="margin:0;">
            ${[
              { id: 'all', lbl: 'Semua' },
              { id: 'equip', lbl: 'Perlengkapan' },
              { id: 'consumable', lbl: 'Ramuan' },
              { id: 'material', lbl: 'Bahan IPAS' }
            ]
              .map((f) => `<button class="tab-pill ${bagFilter === f.id ? 'active' : ''}" data-filter="${f.id}">${f.lbl}</button>`)
              .join('')}
          </div>
          <div style="color:#ffd369;font-size:11px;font-weight:700;">Koin Magma: ${p.gold} • Slot: ${p.bag.length}/40</div>
        </div>

        <div class="bag-grid">
          ${
            items.length === 0
              ? '<div style="grid-column:1/-1;padding:24px;text-align:center;color:#93a3c7;">Tas kosong pada kategori ini. Kalahkan monster untuk mendapatkan drop!</div>'
              : items
                  .map((entry, idx) => {
                    const it = entry.crafted ? entry : MC.Items.get(entry.id);
                    const realIdx = p.bag.indexOf(entry);
                    const subInfo = it.slot
                      ? `ATK+${it.atk || 0} TSL+${it.tesla || 0} DEF+${it.def || 0}`
                      : it.matClass
                      ? it.matClass
                      : `Jumlah: x${entry.qty}`;
                    return `
                      <div class="bag-item-card rarity-${it.rarity}" data-tip="${buildItemTip(it).replace(/"/g, '&quot;')}">
                        <div class="bag-item-icon">
                          <img src="${MC.PixelArt.getIconUrl(it.icon, 2)}" alt="${it.name}" />
                        </div>
                        <div class="bag-item-meta">
                          <div class="bag-item-name" style="color:${rarityColor(it.rarity)}">${it.name}${entry.qty > 1 ? ` (x${entry.qty})` : ''}</div>
                          <div class="bag-item-sub">${subInfo}</div>
                          <div style="display:flex;gap:4px;margin-top:5px;">
                            ${
                              it.slot
                                ? `<button class="rpg-btn primary" style="padding:3px 7px;font-size:9px;" data-bag-use="${realIdx}">Pakai</button>`
                                : it.type === 'consumable'
                                ? `<button class="rpg-btn success" style="padding:3px 7px;font-size:9px;" data-bag-use="${realIdx}">Minum</button>`
                                : ''
                            }
                            <button class="rpg-btn" style="padding:3px 7px;font-size:9px;" data-bag-sell="${realIdx}">Jual (${Math.max(4, Math.floor(it.price * 0.5))})</button>
                          </div>
                        </div>
                      </div>
                    `;
                  })
                  .join('')
          }
        </div>
      `;

      el.querySelectorAll('[data-filter]').forEach((b) => {
        b.addEventListener('click', () => {
          bagFilter = b.dataset.filter;
          this.render();
        });
      });

      el.querySelectorAll('[data-bag-use]').forEach((b) => {
        b.addEventListener('click', () => {
          MC.Game.useBagItem(parseInt(b.dataset.bagUse, 10));
          this.render();
        });
      });

      el.querySelectorAll('[data-bag-sell]').forEach((b) => {
        b.addEventListener('click', () => {
          MC.Game.sellBagItem(parseInt(b.dataset.bagSell, 10));
          this.render();
        });
      });
    },

    /* -------------------- 3. BENGKEL MAGNET INTERAKTIF (IPAS) -------------------- */
    renderForge(el) {
      const cntIron = MC.Game.countItemInBag('m_iron_ore');
      const cntNickel = MC.Game.countItemInBag('m_nickel_shard');
      const cntCobalt = MC.Game.countItemInBag('m_cobalt_ore');
      const cntMagnetite = MC.Game.countItemInBag('m_magnetite');
      const cntCopper = MC.Game.countItemInBag('m_copper_wire');
      const cntBattery = MC.Game.countItemInBag('m_volta_battery');

      el.innerHTML = `
        <div class="forge-tabs">
          <button class="forge-tab-btn ${forgeTab === 'gosok' ? 'active' : ''}" data-ftab="gosok">
            1. METODE GOSOK<br/><span style="font-size:8px;color:#93a3c7;">Magnet Sementara</span>
          </button>
          <button class="forge-tab-btn ${forgeTab === 'induksi' ? 'active' : ''}" data-ftab="induksi">
            2. METODE INDUKSI<br/><span style="font-size:8px;color:#93a3c7;">Magnet Permanen Baja/Kobalt</span>
          </button>
          <button class="forge-tab-btn ${forgeTab === 'electro' ? 'active' : ''}" data-ftab="electro">
            3. ELEKTROMAGNET<br/><span style="font-size:8px;color:#93a3c7;">Kumparan Tembaga + Baterai</span>
          </button>
        </div>

        <div id="forge-content"></div>

        <div style="margin-top:10px;padding:7px 10px;background:#0c101d;border:1px solid #2b3554;display:flex;gap:12px;flex-wrap:wrap;font-size:9px;">
          <span>Stok Bahanmu:</span>
          <span>Bijih Besi: <b style="color:#ffd369">${cntIron}</b></span>
          <span>Nikel: <b style="color:#5ce67e">${cntNickel}</b></span>
          <span>Kobalt: <b style="color:#4da6ff">${cntCobalt}</b></span>
          <span>Batu Magnetit: <b style="color:#ff8c97">${cntMagnetite}</b></span>
          <span>Kawat Tembaga: <b style="color:#ff9f43">${cntCopper}</b></span>
          <span>Baterai Volta: <b style="color:#ffe761">${cntBattery}</b></span>
        </div>
      `;

      el.querySelectorAll('[data-ftab]').forEach((b) => {
        b.addEventListener('click', () => {
          MC.Audio.sfx('click');
          forgeTab = b.dataset.ftab;
          this.render();
        });
      });

      const content = document.getElementById('forge-content');
      if (forgeTab === 'gosok') this.renderForgeGosok(content, cntIron, cntMagnetite);
      else if (forgeTab === 'induksi') this.renderForgeInduksi(content, cntNickel, cntCobalt, cntMagnetite);
      else this.renderForgeElectro(content, cntIron, cntCobalt, cntCopper, cntBattery);
    },

    renderForgeGosok(el, cntIron, cntMagnetite) {
      if (forgeAnimId) {
        cancelAnimationFrame(forgeAnimId);
        forgeAnimId = null;
      }
      const canMaterial = cntIron >= 3 && cntMagnetite >= 1;
      el.innerHTML = `
        <div class="forge-workspace">
          <div class="forge-stage">
            <div style="color:#ffd369;font-size:11px;font-weight:700;">PRAKTIK GOSOK SEARAH</div>
            <div style="font-size:10px;color:#cfe2ff;line-height:1.4;">
              Geser mouse dari <b>KIRI ke KANAN</b> di atas batang besi (atau klik tombol Gosok Searah) 5x agar magnet elementer besi berbaris rapi! <i>Jangan bolak-balik!</i>
            </div>
            <div class="forge-canvas-box">
              <canvas id="forge-canvas" width="360" height="150" style="cursor:grab;"></canvas>
            </div>
            <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;">
              <span style="font-size:10px;">Keselarasan Kutub: <b id="rub-pct">${rubProgress * 20}%</b> (${rubProgress}/5)</span>
              <button id="btn-rub-step" class="rpg-btn north">Gosok Searah (+1)</button>
            </div>
          </div>

          <div class="forge-recipe-list">
            <div class="recipe-card selected">
              <img src="${MC.PixelArt.getIconUrl('sword_rub', 2)}" alt="Pedang Magnet Gosok" />
              <div>
                <div style="color:#5ce67e;font-weight:700;font-size:11px;">Pedang Magnet Gosok</div>
                <div style="font-size:9px;color:#cfe2ff;">ATK +17 • TSL +14 • CRIT +10%</div>
                <div style="font-size:9px;color:#ffd369;margin-top:3px;">Bahan: 3x Bijih Besi (${cntIron}/3) + 1x Batu Magnetit (${cntMagnetite}/1)</div>
              </div>
            </div>
            <div style="padding:9px;background:#0c1120;border:1px dashed #ff4757;font-size:9px;line-height:1.45;">
              <b>Materi IPAS:</b> Besi lunak mudah dijadikan magnet dengan cara digosok <b>searah</b> oleh magnet tetap. Jika digosok bolak-balik, arah magnet elementernya tetap kacau!
            </div>
            <button id="btn-forge-gosok" class="rpg-btn primary lg" ${canMaterial && rubProgress >= 5 ? '' : 'disabled'}>
              ${!canMaterial ? 'BAHAN BELUM CUKUP' : rubProgress < 5 ? `GOSOK DULU (${rubProgress}/5)` : 'TEMPA PEDANG MAGNET GOSOK!'}
            </button>
          </div>
        </div>
      `;

      const fc = document.getElementById('forge-canvas');
      fc.addEventListener('mousedown', (e) => {
        rubSwiping = true;
        rubLastX = e.offsetX;
      });
      fc.addEventListener('mouseup', () => {
        rubSwiping = false;
        rubLastX = null;
      });
      fc.addEventListener('mousemove', (e) => {
        if (!rubSwiping || rubLastX === null) return;
        const dx = e.offsetX - rubLastX;
        if (dx > 45) {
          rubLastX = e.offsetX;
          if (rubProgress < 5) {
            rubProgress++;
            MC.Audio.sfx('poleSwitch');
            this.render();
          }
        } else if (dx < -45) {
          rubLastX = e.offsetX;
          MC.HUD.showToast('Jangan bolak-balik! Gosok harus SEARAH (kiri -> kanan)!');
        }
      });

      document.getElementById('btn-rub-step').addEventListener('click', () => {
        if (rubProgress < 5) {
          rubProgress++;
          MC.Audio.sfx('poleSwitch');
          this.render();
        }
      });

      document.getElementById('btn-forge-gosok').addEventListener('click', () => {
        if (MC.Game.craftGosok()) {
          rubProgress = 0;
          this.render();
        }
      });

      const drawRubCanvas = (now) => {
        const c = document.getElementById('forge-canvas');
        if (!c || activeModal !== 'forge' || forgeTab !== 'gosok') return;
        const ctx = c.getContext('2d');
        ctx.clearRect(0, 0, c.width, c.height);
        ctx.textAlign = 'center';

        // Magnet batu di atas
        const animX = 60 + ((now * 0.12) % 210);
        ctx.fillStyle = '#ff4757';
        ctx.fillRect(animX, 18, 22, 30);
        ctx.fillStyle = '#3898ff';
        ctx.fillRect(animX + 22, 18, 22, 30);
        ctx.fillStyle = '#fff';
        ctx.font = 'bold 10px Silkscreen, monospace';
        ctx.fillText('N', animX + 11, 37);
        ctx.fillText('S', animX + 33, 37);
        ctx.fillStyle = '#ffd369';
        ctx.fillText('Arah Gosok >>>', 180, 14);

        // Batang besi di bawah
        ctx.fillStyle = '#5c6b8a';
        ctx.fillRect(34, 72, 292, 46);
        ctx.strokeStyle = rubProgress >= 5 ? '#5ce67e' : '#8d9bb8';
        ctx.lineWidth = 3;
        ctx.strokeRect(34, 72, 292, 46);

        // 8 dipole elementer
        for (let i = 0; i < 8; i++) {
          const dx = 55 + i * 35;
          const dy = 95;
          const aligned = i < Math.ceil((rubProgress / 5) * 8);
          const ang = aligned ? 0 : Math.sin(i * 2.1 + now * 0.002) * 2.4;
          ctx.save();
          ctx.translate(dx, dy);
          ctx.rotate(ang);
          ctx.fillStyle = '#ff4757';
          ctx.fillRect(-10, -4, 10, 8);
          ctx.fillStyle = '#3898ff';
          ctx.fillRect(0, -4, 10, 8);
          ctx.restore();
        }
        ctx.fillStyle = '#cfe2ff';
        ctx.fillText(rubProgress >= 5 ? 'TERSEJAJAR! UTARA [N] ---- [S] SELATAN' : 'Magnet Elementer Besi Masih Acak...', 180, 138);

        forgeAnimId = requestAnimationFrame(drawRubCanvas);
      };
      forgeAnimId = requestAnimationFrame(drawRubCanvas);
    },

    renderForgeInduksi(el, cntNickel, cntCobalt, cntMagnetite) {
      const recipes = [
        { id: 'w_spear_induct', name: 'Tombak Baja Induksi', need: { m_nickel_shard: 3, m_magnetite: 1 }, desc: 'ATK +26, TSL +22' },
        { id: 'w_bow_flux', name: 'Busur Fluks Induksi', need: { m_cobalt_ore: 2, m_magnetite: 1 }, desc: 'ATK +24, TSL +24, CRIT +20%' },
        { id: 's_shield_induct', name: 'Perisai Kutub Induksi', need: { m_cobalt_ore: 2, m_nickel_shard: 2, m_magnetite: 1 }, desc: 'DEF +15, HP +35' }
      ];
      const sel = recipes.find((r) => r.id === inductTarget) || recipes[0];
      const hasMats = Object.entries(sel.need).every(([k, v]) => MC.Game.countItemInBag(k) >= v);

      el.innerHTML = `
        <div class="forge-workspace">
          <div class="forge-stage">
            <div style="color:#70c4ff;font-size:11px;font-weight:700;">SIMULASI INDUKSI MAGNET</div>
            <div style="font-size:10px;color:#cfe2ff;line-height:1.4;">
              Dekatkan bilah baja/kobalt ke Magnet Induk kuat tanpa menyentuh hingga muatan induksi penuh 100%!
            </div>
            <div class="forge-canvas-box">
              <canvas id="forge-canvas" width="360" height="150"></canvas>
            </div>
            <div style="display:flex;align-items:center;justify-content:space-between;">
              <span style="font-size:10px;">Muatan Induksi: <b style="color:#70d6ff">${inductCharge}%</b></span>
              <button id="btn-induct-charge" class="rpg-btn south">Dekatkan &amp; Induksi (+25%)</button>
            </div>
          </div>

          <div class="forge-recipe-list">
            ${recipes
              .map((r) => {
                const it = MC.Items.get(r.id);
                const reqText = Object.entries(r.need)
                  .map(([k, v]) => `${MC.Items.get(k).name} (${MC.Game.countItemInBag(k)}/${v})`)
                  .join(', ');
                return `
                  <div class="recipe-card ${r.id === sel.id ? 'selected' : ''}" data-ind="${r.id}">
                    <img src="${MC.PixelArt.getIconUrl(it.icon, 2)}" alt="${r.name}" />
                    <div>
                      <div style="color:${rarityColor(it.rarity)};font-weight:700;font-size:10px;">${r.name}</div>
                      <div style="font-size:9px;color:#cfe2ff;">${r.desc}</div>
                      <div style="font-size:8px;color:#ffd369;margin-top:2px;">${reqText}</div>
                    </div>
                  </div>
                `;
              })
              .join('')}

            <div style="padding:8px;background:#0c1120;border:1px dashed #3898ff;font-size:9px;line-height:1.4;">
              <b>Materi IPAS:</b> Pada cara Induksi, ujung benda yang dekat dengan kutub <b>Utara [N]</b> magnet induk akan otomatis terinduksi menjadi kutub <b>Selatan [S]</b>!
            </div>

            <button id="btn-forge-induct" class="rpg-btn primary lg" ${hasMats && inductCharge >= 100 ? '' : 'disabled'}>
              ${!hasMats ? 'BAHAN BELUM CUKUP' : inductCharge < 100 ? `CHARGING INDUKSI (${inductCharge}%)` : `TEMPA ${sel.name.toUpperCase()}!`}
            </button>
          </div>
        </div>
      `;

      el.querySelectorAll('[data-ind]').forEach((c) => {
        c.addEventListener('click', () => {
          inductTarget = c.dataset.ind;
          this.render();
        });
      });

      document.getElementById('btn-induct-charge').addEventListener('click', () => {
        inductCharge = Math.min(100, inductCharge + 25);
        MC.Audio.sfx('flux');
        this.render();
      });

      document.getElementById('btn-forge-induct').addEventListener('click', () => {
        if (MC.Game.craftGeneric(sel.id, sel.need, 'Induksi')) {
          inductCharge = 0;
          this.render();
        }
      });

      const drawIndCanvas = (now) => {
        const c = document.getElementById('forge-canvas');
        if (!c || activeModal !== 'forge' || forgeTab !== 'induksi') return;
        const ctx = c.getContext('2d');
        ctx.clearRect(0, 0, c.width, c.height);

        // Magnet induk permanen di kiri
        ctx.fillStyle = '#3898ff';
        ctx.fillRect(26, 44, 48, 56);
        ctx.fillStyle = '#ff4757';
        ctx.fillRect(74, 44, 48, 56);
        ctx.fillStyle = '#fff';
        ctx.font = 'bold 12px Silkscreen, monospace';
        ctx.textAlign = 'center';
        ctx.fillText('S', 50, 76);
        ctx.fillText('N', 98, 76);
        ctx.font = '9px Silkscreen, monospace';
        ctx.fillStyle = '#ffd369';
        ctx.fillText('MAGNET INDUK', 74, 34);

        // Garis medan induksi
        const gap = Math.max(24, 100 - inductCharge * 0.72);
        const steelX = 122 + gap;
        for (let i = 0; i < 3; i++) {
          ctx.strokeStyle = `rgba(112, 214, 255, ${0.25 + (inductCharge / 100) * 0.65})`;
          ctx.setLineDash([4, 4]);
          ctx.beginPath();
          ctx.moveTo(122, 54 + i * 18);
          ctx.lineTo(steelX, 54 + i * 18);
          ctx.stroke();
        }
        ctx.setLineDash([]);

        // Bilah baja terinduksi
        ctx.fillStyle = '#6c7a9c';
        ctx.fillRect(steelX, 54, 118, 36);
        if (inductCharge > 0) {
          ctx.fillStyle = `rgba(56, 152, 255, ${inductCharge / 100})`;
          ctx.fillRect(steelX, 54, 34, 36);
          ctx.fillStyle = `rgba(255, 71, 87, ${inductCharge / 100})`;
          ctx.fillRect(steelX + 84, 54, 34, 36);
          ctx.fillStyle = '#fff';
          ctx.font = 'bold 11px Silkscreen, monospace';
          ctx.fillText('S', steelX + 17, 76);
          ctx.fillText('N', steelX + 101, 76);
        }
        ctx.font = '9px Silkscreen, monospace';
        ctx.fillStyle = '#cfe2ff';
        ctx.fillText('BILAH BAJA TERINDUKSI', steelX + 59, 44);
        ctx.fillText('Ujung dekat N induk otomatis menjadi S!', 180, 134);

        forgeAnimId = requestAnimationFrame(drawIndCanvas);
      };
      forgeAnimId = requestAnimationFrame(drawIndCanvas);
    },

    renderForgeElectro(el, cntIron, cntCobalt, cntCopper, cntBattery) {
      const isSword = electroTarget === 'w_sword_dynamo';
      const needIron = isSword ? 0 : 2;
      const needCobalt = isSword ? 3 : 0;
      const needWire = Math.max(2, Math.floor(electroCoils / 5));
      const needBat = electroBatteries;

      const hasIron = cntIron >= needIron;
      const hasCobalt = cntCobalt >= needCobalt;
      const hasWire = cntCopper >= needWire;
      const hasBat = cntBattery >= needBat;
      const canCraft = hasIron && hasCobalt && hasWire && hasBat && electroSwitchOn;

      const extraTesla = (electroCoils - 5) + electroBatteries * 5;
      const extraAtk = electroBatteries * 3 + Math.floor(electroCoils / 5) * 2;
      const estTesla = (isSword ? 52 : 38) + extraTesla;

      el.innerHTML = `
        <div class="forge-workspace">
          <div class="forge-stage">
            <div style="color:#ffe761;font-size:11px;font-weight:700;">RAKITAN ELEKTROMAGNET DINAMO</div>
            <div class="forge-canvas-box">
              <canvas id="forge-canvas" width="360" height="145"></canvas>
            </div>
            <div class="slider-group">
              <div style="display:flex;justify-content:space-between;font-size:10px;">
                <span>Lilitan Kawat Tembaga: <b style="color:#ff9f43">${electroCoils} Lilitan</b> (Butuh ${needWire} Kawat)</span>
              </div>
              <div style="display:flex;gap:6px;">
                ${[5, 10, 20]
                  .map((v) => `<button class="tab-pill ${electroCoils === v ? 'active' : ''}" data-coil="${v}">${v} Lilitan</button>`)
                  .join('')}
              </div>

              <div style="display:flex;justify-content:space-between;font-size:10px;margin-top:4px;">
                <span>Baterai Volta (Arus DC): <b style="color:#ffe761">${electroBatteries} Sel</b></span>
              </div>
              <div style="display:flex;gap:6px;">
                ${[1, 2, 3]
                  .map((v) => `<button class="tab-pill ${electroBatteries === v ? 'active' : ''}" data-bat="${v}">${v} Baterai</button>`)
                  .join('')}
                <button id="btn-toggle-switch" class="rpg-btn ${electroSwitchOn ? 'success' : 'north'}" style="margin-left:auto;padding:4px 8px;font-size:9px;">
                  Sakelar: ${electroSwitchOn ? 'ON' : 'OFF'}
                </button>
              </div>
            </div>
          </div>

          <div class="forge-recipe-list">
            <div class="recipe-card ${electroTarget === 'w_staff_electro' ? 'selected' : ''}" data-eltarget="w_staff_electro">
              <img src="${MC.PixelArt.getIconUrl('staff_electro', 2)}" alt="Tongkat Elektromagnet" />
              <div>
                <div style="color:#c77dff;font-weight:700;font-size:10px;">Tongkat Elektromagnet (Inti Besi)</div>
                <div style="font-size:9px;color:#cfe2ff;">Butuh: 2 Bijih Besi (${cntIron}/2), ${needWire} Kawat, ${needBat} Baterai</div>
              </div>
            </div>

            <div class="recipe-card ${electroTarget === 'w_sword_dynamo' ? 'selected' : ''}" data-eltarget="w_sword_dynamo">
              <img src="${MC.PixelArt.getIconUrl('weapon_dynamo', 2)}" alt="Pedang Dinamo Agung" />
              <div>
                <div style="color:#ff9f43;font-weight:700;font-size:10px;">Pedang Dinamo Agung (Inti Kobalt)</div>
                <div style="font-size:9px;color:#cfe2ff;">Butuh: 3 Bijih Kobalt (${cntCobalt}/3), ${needWire} Kawat, ${needBat} Baterai</div>
              </div>
            </div>

            <div style="padding:8px;background:#0c1120;border:1px dashed #ffe761;font-size:9px;line-height:1.4;">
              <b>Hasil Kalkulasi Tesla:</b> <b style="color:#ffe761">${electroSwitchOn ? estTesla + ' TSL' : '0 TSL (Sakelar OFF!)'}</b><br/>
              Sesuai prinsip IPAS: saat sakelar OFF, elektromagnet kehilangan sifat magnetnya; makin banyak lilitan &amp; baterai, makin kuat daya magnetnya!
            </div>

            <button id="btn-forge-electro" class="rpg-btn primary lg" ${canCraft ? '' : 'disabled'}>
              ${!electroSwitchOn ? 'NYALAKAN SAKELAR ARUS!' : canCraft ? 'RAKIT SENJATA ELEKTROMAGNET!' : 'BAHAN BELUM CUKUP'}
            </button>
          </div>
        </div>
      `;

      el.querySelectorAll('[data-coil]').forEach((b) => {
        b.addEventListener('click', () => {
          electroCoils = parseInt(b.dataset.coil, 10);
          MC.Audio.sfx('click');
          this.render();
        });
      });

      el.querySelectorAll('[data-bat]').forEach((b) => {
        b.addEventListener('click', () => {
          electroBatteries = parseInt(b.dataset.bat, 10);
          MC.Audio.sfx('click');
          this.render();
        });
      });

      el.querySelectorAll('[data-eltarget]').forEach((c) => {
        c.addEventListener('click', () => {
          electroTarget = c.dataset.eltarget;
          this.render();
        });
      });

      document.getElementById('btn-toggle-switch').addEventListener('click', () => {
        electroSwitchOn = !electroSwitchOn;
        MC.Audio.sfx('poleSwitch');
        this.render();
      });

      document.getElementById('btn-forge-electro').addEventListener('click', () => {
        const needMap = { m_copper_wire: needWire, m_volta_battery: needBat };
        if (isSword) needMap.m_cobalt_ore = 3;
        else needMap.m_iron_ore = 2;

        const customWeapon = MC.Items.createCustomWeapon(
          electroTarget,
          `${MC.Items.get(electroTarget).name} [${electroCoils}L]`,
          extraTesla,
          extraAtk,
          electroCoils,
          electroBatteries
        );
        if (MC.Game.craftCustomWeapon(customWeapon, needMap, 'Elektromagnet')) {
          this.render();
        }
      });

      const drawElCanvas = (now) => {
        const c = document.getElementById('forge-canvas');
        if (!c || activeModal !== 'forge' || forgeTab !== 'electro') return;
        const ctx = c.getContext('2d');
        ctx.clearRect(0, 0, c.width, c.height);

        // Core rod
        ctx.fillStyle = isSword ? '#2c68b8' : '#7a87a3';
        ctx.fillRect(95, 52, 170, 26);

        // Coils
        const coilCount = Math.min(18, electroCoils);
        const step = 140 / coilCount;
        for (let i = 0; i < coilCount; i++) {
          ctx.fillStyle = '#e07a38';
          ctx.fillRect(110 + i * step, 46, Math.max(3, step * 0.55), 38);
          if (electroSwitchOn) {
            const pulseY = 46 + (((now * 0.08 + i * 7) % 36));
            ctx.fillStyle = '#ffe761';
            ctx.fillRect(110 + i * step, pulseY, 3, 4);
          }
        }

        // Battery cells
        for (let b = 0; b < electroBatteries; b++) {
          const bx = 95 + b * 48;
          ctx.fillStyle = '#252f4a';
          ctx.fillRect(bx, 108, 38, 22);
          ctx.fillStyle = '#ffd369';
          ctx.fillRect(bx + 38, 114, 4, 10);
          ctx.fillStyle = '#ff9f43';
          ctx.fillRect(bx + 4, 112, 12, 14);
        }

        // Active magnet field aura when ON
        if (electroSwitchOn) {
          ctx.strokeStyle = 'rgba(255, 231, 97, 0.45)';
          ctx.lineWidth = 2;
          ctx.strokeRect(86, 40, 188, 50);
          ctx.fillStyle = '#ff4757';
          ctx.fillRect(70, 52, 25, 26);
          ctx.fillStyle = '#3898ff';
          ctx.fillRect(265, 52, 25, 26);
          ctx.fillStyle = '#fff';
          ctx.font = 'bold 11px Silkscreen, monospace';
          ctx.textAlign = 'center';
          ctx.fillText('N', 82, 69);
          ctx.fillText('S', 277, 69);
        } else {
          ctx.fillStyle = '#93a3c7';
          ctx.font = '10px Silkscreen, monospace';
          ctx.textAlign = 'center';
          ctx.fillText('ARUS TERPUTUS (TIDAK BERMAGNET)', 180, 26);
        }

        forgeAnimId = requestAnimationFrame(drawElCanvas);
      };
      forgeAnimId = requestAnimationFrame(drawElCanvas);
    },

    /* -------------------- 4. QUESTS -------------------- */
    renderQuests(el) {
      const qState = MC.Game.state.quests;
      el.innerHTML = MC.Quests.LIST.map((q) => {
        const prog = qState[q.id] || { count: 0, done: false, claimed: false };
        const rewardIt = MC.Items.get(q.rewardItem);
        return `
          <div style="padding:10px;margin-bottom:8px;background:#0c101d;border:2px solid ${prog.claimed ? '#258747' : prog.done ? '#ffd369' : '#3b4a70'};">
            <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;">
              <div style="font-weight:700;color:${prog.claimed ? '#5ce67e' : '#ffd369'};font-size:11px;">
                ${prog.claimed ? '[SELESAI] ' : ''}${q.title}
              </div>
              <div style="font-size:10px;color:#fff;">
                Progres: ${Math.min(prog.count, q.required)} / ${q.required}
              </div>
            </div>
            <div style="font-size:10px;color:#dbe4ff;margin-top:4px;">${q.desc}</div>
            <div style="font-size:9px;color:#70d6ff;margin-top:4px;">Pelajaran IPAS: ${q.ipasTip}</div>
            <div style="display:flex;justify-content:space-between;align-items:center;margin-top:8px;">
              <span style="font-size:9px;color:#ffe07d;">Hadiah: ${q.rewardExp} EXP • ${q.rewardGold} Koin • ${q.rewardCount}x ${rewardIt.name}</span>
              ${
                prog.done && !prog.claimed
                  ? `<button class="rpg-btn primary" data-claimq="${q.id}">KLAIM HADIAH!</button>`
                  : ''
              }
            </div>
          </div>
        `;
      }).join('');

      el.querySelectorAll('[data-claimq]').forEach((b) => {
        b.addEventListener('click', () => {
          MC.Game.claimQuest(b.dataset.claimq);
          this.render();
        });
      });
    },

    /* -------------------- 5. KODEX IPAS & KUIS BUFF -------------------- */
    renderCodex(el) {
      el.innerHTML = `
        <div class="bag-filters">
          <button class="tab-pill ${codexTab === 'bestiary' ? 'active' : ''}" data-ctab="bestiary">Bestiary Monster</button>
          <button class="tab-pill ${codexTab === 'lessons' ? 'active' : ''}" data-ctab="lessons">Ringkasan Materi IPAS</button>
          <button class="tab-pill ${codexTab === 'quiz' ? 'active' : ''}" data-ctab="quiz">Kuis Buff Arena</button>
        </div>
        <div id="codex-content"></div>
      `;

      el.querySelectorAll('[data-ctab]').forEach((b) => {
        b.addEventListener('click', () => {
          codexTab = b.dataset.ctab;
          this.render();
        });
      });

      const cc = document.getElementById('codex-content');
      if (codexTab === 'bestiary') {
        const unlocked = MC.Game.state.codex;
        cc.innerHTML = `<div class="codex-grid">${Object.values(MC.Monsters.DB)
          .map((m) => {
            const isOpen = !!unlocked[m.id];
            const clsBadge = m.materialType.includes('Elektromagnet')
              ? 'electro'
              : m.isMagnetic
              ? 'ferro'
              : 'nonmag';
            return `
              <div class="codex-card ${isOpen ? '' : 'locked'}">
                <div class="codex-card-head">
                  <img src="${MC.PixelArt.getIconUrl(m.sprite, 2)}" width="34" height="34" alt="${m.name}" />
                  <div>
                    <div style="font-weight:700;color:#ffd369;font-size:10px;">${isOpen ? m.name : '??? (Kalahkan / Pindai [7])'}</div>
                    <span class="codex-badge ${clsBadge}">${m.materialType}</span>
                  </div>
                </div>
                <div style="font-size:9px;color:#dbe4ff;line-height:1.4;">
                  ${isOpen ? m.ipasFact : 'Kalahkan monster ini di peta atau gunakan Skill [7] Pindai untuk membuka analisis IPAS-nya!'}
                </div>
              </div>
            `;
          })
          .join('')}</div>`;
      } else if (codexTab === 'lessons') {
        cc.innerHTML = MC.Quests.LESSONS.map(
          (l) => `
          <div style="padding:10px;margin-bottom:8px;background:#0c101d;border:2px solid #3b4a70;">
            <div style="display:flex;justify-content:space-between;align-items:center;">
              <span style="color:#ffd369;font-weight:700;font-size:11px;">${l.title}</span>
              <span class="codex-badge electro">${l.badge}</span>
            </div>
            <p style="font-size:10px;color:#eef3ff;line-height:1.5;margin-top:5px;">${l.summary}</p>
            <p style="font-size:9px;color:#5ce67e;line-height:1.4;margin-top:5px;">${l.gameLink}</p>
          </div>
        `
        ).join('');
      } else {
        const answered = MC.Game.state.quizAnswered || {};
        cc.innerHTML = `
          <div style="margin-bottom:10px;padding:8px 10px;background:#11241a;border:1px solid #5ce67e;font-size:10px;color:#9ef7bc;">
            Jawab kuis ilmu magnet dengan benar untuk mendapatkan <b>+35 Koin</b> &amp; <b>Buff Resonansi (+15% ATK &amp; Tesla selama 5 Menit)</b>!
          </div>
          ${MC.Quests.QUIZ.map((qz, idx) => {
            const done = answered[idx];
            return `
              <div class="quiz-box">
                <div style="font-size:10px;font-weight:700;color:#ffd369;">Soal ${idx + 1}: ${qz.q}</div>
                <div class="quiz-options">
                  ${qz.options
                    .map(
                      (opt, oIdx) => `
                    <button class="rpg-btn ${done && oIdx === qz.answer ? 'success' : ''}" data-quiz="${idx}:${oIdx}" ${done ? 'disabled' : ''}>
                      ${opt}
                    </button>
                  `
                    )
                    .join('')}
                </div>
                ${done ? `<div style="margin-top:7px;font-size:9px;color:#5ce67e;">Terjawab Benar! ${qz.explain}</div>` : ''}
              </div>
            `;
          }).join('')}
        `;

        cc.querySelectorAll('[data-quiz]').forEach((b) => {
          b.addEventListener('click', () => {
            const [qi, oi] = b.dataset.quiz.split(':').map(Number);
            const qz = MC.Quests.QUIZ[qi];
            if (oi === qz.answer) {
              MC.Game.state.quizAnswered[qi] = true;
              MC.Game.state.player.gold += 35;
              MC.Game.state.quizBuffTimer = 300;
              MC.Audio.sfx('quest');
              MC.HUD.showToast('BENAR! +35 Koin & Buff Resonansi +15% Aktif!');
              this.render();
            } else {
              MC.Audio.sfx('repel');
              MC.HUD.showToast('Kurang tepat! Cek Ringkasan Materi IPAS lalu coba lagi.');
            }
          });
        });
      }
    },

    /* -------------------- 6. RANKING WARNET -------------------- */
    renderRanking(el) {
      const p = MC.Game.state.player;
      const stats = MC.Combat.getPlayerStats(p);
      const list = MC.Storage.getLeaderboard(p, MC.Game.state.statsMeta, stats.tesla);

      el.innerHTML = `
        <table class="rank-table">
          <thead>
            <tr>
              <th>#</th>
              <th>Nama Petualang</th>
              <th>Guild</th>
              <th>Job</th>
              <th>Level</th>
              <th>Daya Tesla</th>
              <th>Boss Kill</th>
            </tr>
          </thead>
          <tbody>
            ${list
              .map(
                (r, idx) => `
              <tr class="${r.isMe ? 'rank-row-me' : ''}">
                <td>${idx + 1}</td>
                <td><b>${r.name}</b> ${r.isMe ? '(KAMU)' : ''}</td>
                <td style="color:#70d6ff">[${r.guild}]</td>
                <td>${r.cls}</td>
                <td style="color:#ffd369">Lv.${r.level}</td>
                <td>${r.tesla} TSL</td>
                <td>${r.bossKills}</td>
              </tr>
            `
              )
              .join('')}
          </tbody>
        </table>
      `;
    },

    /* -------------------- 7. NPC DIALOG INTERAKTIF IPAS & SHOP -------------------- */
    renderNpc(el) {
      const mapObj = MC.Maps.get(MC.Game.state.mapId);
      const npc = mapObj.npcs.find((n) => n.id === activeNpcId) || mapObj.npcs[0];
      if (!npc) return;

      const npcQuests = MC.Quests.LIST.filter((q) => q.giver === npc.id);
      const dlg = MC.NPCs && MC.NPCs.getDialog(npc.id);
      const state = MC.Game.state;
      const p = state.player;
      const stats = MC.Combat.getPlayerStats(p);

      // Determine speech bubble content based on interactive selection
      let speechTitle = 'SAPAAN PETUALANG';
      let speechHtml = `"${npc.greeting}"`;

      if (dlg && npcDialogState.mode === 'topic') {
        const t = (dlg.topics || []).find((x) => x.id === npcDialogState.topicId) || dlg.topics[0];
        if (t) {
          speechTitle = `MATERI IPAS: ${t.title.toUpperCase()}`;
          speechHtml = t.text;
        }
      } else if (dlg && npcDialogState.mode === 'quiz' && dlg.quiz) {
        speechTitle = `TANTANGAN IPAS ${npc.name.toUpperCase()}`;
        const qz = dlg.quiz;
        const alreadyDone = Boolean(state.npcQuizDone && state.npcQuizDone[npc.id]);
        speechHtml = `
          <div style="font-weight:700;color:#ffe07d;margin-bottom:6px;">${qz.question}</div>
          <div class="npc-quiz-grid">
            ${qz.options
              .map(
                (opt, idx) => `
              <button class="rpg-btn ${alreadyDone && idx === qz.answer ? 'success' : ''}" style="justify-content:flex-start;text-align:left;padding:6px 9px;font-size:10px;" data-npc-quiz="${idx}" ${alreadyDone ? 'disabled' : ''}>
                ${String.fromCharCode(65 + idx)}. ${opt}
              </button>
            `
              )
              .join('')}
          </div>
          ${
            alreadyDone
              ? `<div style="margin-top:8px;padding:6px 8px;background:#11261a;border:1px solid #5ce67e;color:#7ef2a6;font-size:9px;">
                   <b>Sudah Diselesaikan!</b> ${qz.explain}
                 </div>`
              : npcDialogState.quizFeedback
              ? `<div style="margin-top:8px;padding:6px 8px;background:#2b1116;border:1px solid #ff6b81;color:#ff9aa5;font-size:9px;">
                   ${npcDialogState.quizFeedback}
                 </div>`
              : ''
          }
        `;
      } else if (dlg && npcDialogState.mode === 'sort' && dlg.sortGame) {
        speechTitle = 'EKSPERIMEN SORTIR BENDA MAGNETIS';
        const items = dlg.sortGame;
        const sortDone = Boolean(state.npcSortDone && state.npcSortDone[npc.id]);
        if (sortDone || npcDialogState.sortIndex >= items.length) {
          speechHtml = `
            <div style="color:#5ce67e;font-weight:700;">Eksperimen Selesai!</div>
            <div style="margin-top:4px;font-size:10px;">Kamu sudah berhasil mengelompokkan benda Magnetis (Feromagnetik: Besi, Nikel, Kobalt) dan Non-Magnetis (Plastik, Tembaga)!</div>
          `;
        } else {
          const cur = items[npcDialogState.sortIndex];
          speechHtml = `
            <div style="font-size:10px;color:#9ed0ff;">Benda ke-${npcDialogState.sortIndex + 1} dari ${items.length}:</div>
            <div style="margin:6px 0;padding:8px 10px;background:#121a33;border:2px solid #ffd369;color:#ffe07d;font-weight:700;font-size:12px;">
              ${cur.name}
            </div>
            <div style="display:flex;gap:8px;flex-wrap:wrap;">
              <button class="rpg-btn north" data-sort-ans="true">Ditarik Magnet (Magnetis)</button>
              <button class="rpg-btn south" data-sort-ans="false">Tidak Ditarik (Non-Magnetis)</button>
            </div>
            ${
              npcDialogState.sortFeedback
                ? `<div style="margin-top:7px;font-size:9px;color:${npcDialogState.sortFeedback.ok ? '#7ef2a6' : '#ff8a95'};">${npcDialogState.sortFeedback.text}</div>`
                : ''
            }
          `;
        }
      }

      const healCd = Math.ceil(state.npcHealCooldown || 0);

      el.innerHTML = `
        <div class="npc-dialog-layout">
          <div class="npc-portrait-big">
            <img src="${MC.PixelArt.getIconUrl(npc.sprite, 4)}" width="64" height="64" alt="${npc.name}" />
          </div>
          <div class="npc-speech-box">
            <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;">
              <div style="color:#ffd369;font-weight:700;font-size:12px;">${npc.name} <span style="color:#70d6ff;font-size:9px;">(${npc.title})</span></div>
              <span class="npc-topic-badge">${speechTitle}</span>
            </div>
            <div style="margin-top:7px;color:#eef3ff;">${speechHtml}</div>
          </div>
        </div>

        ${
          dlg
            ? `<div class="npc-actions-bar">
                 <button class="tab-pill ${npcDialogState.mode === 'greeting' ? 'active' : ''}" data-npc-mode="greeting">Sapaan</button>
                 ${(dlg.topics || [])
                   .map(
                     (t) =>
                       `<button class="tab-pill ${npcDialogState.mode === 'topic' && npcDialogState.topicId === t.id ? 'active' : ''}" data-npc-topic="${t.id}">Tanya: ${t.label}</button>`
                   )
                   .join('')}
                 ${
                   dlg.sortGame
                     ? `<button class="tab-pill ${npcDialogState.mode === 'sort' ? 'active' : ''}" data-npc-mode="sort">Eksperimen Sortir ${state.npcSortDone && state.npcSortDone[npc.id] ? '✓' : '★'}</button>`
                     : ''
                 }
                 ${
                   dlg.quiz
                     ? `<button class="tab-pill ${npcDialogState.mode === 'quiz' ? 'active' : ''}" data-npc-mode="quiz">Uji IPAS Magnet ${state.npcQuizDone && state.npcQuizDone[npc.id] ? '✓' : '(Hadiah!)'}</button>`
                     : ''
                 }
               </div>`
            : ''
        }

        ${
          dlg && dlg.canHealHpOnly
            ? `<div style="margin-bottom:12px;padding:8px 10px;background:#0e1d17;border:2px solid #2f9e59;display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;">
                 <div style="font-size:10px;color:#b8f7cd;">
                   <b>P3K Medan (HP Saja):</b> Memulihkan +60% HP secara gratis tanpa mengisi MP (Fluks).
                 </div>
                 <button id="btn-npc-heal-hp" class="rpg-btn success" ${healCd > 0 || p.hp >= stats.maxHp ? 'disabled' : ''}>
                   ${p.hp >= stats.maxHp ? 'HP Penuh' : healCd > 0 ? `Tunggu ${healCd}s` : 'Rawat Luka HP'}
                 </button>
               </div>`
            : ''
        }

        ${
          npcQuests.length > 0
            ? `<div style="margin-bottom:12px;">
                <div style="color:#ffd369;font-weight:700;font-size:11px;margin-bottom:6px;">MISI DARI ${npc.name.toUpperCase()}</div>
                ${npcQuests
                  .map((q) => {
                    const prog = MC.Game.state.quests[q.id] || { count: 0, done: false, claimed: false };
                    return `
                      <div style="padding:8px;margin-bottom:6px;background:#0c101d;border:1px solid #3b4a70;display:flex;justify-content:space-between;align-items:center;gap:10px;">
                        <div>
                          <div style="font-weight:700;color:#fff;font-size:10px;">${q.title} (${Math.min(prog.count, q.required)}/${q.required})</div>
                          <div style="font-size:9px;color:#93a3c7;">${q.desc}</div>
                        </div>
                        ${
                          prog.claimed
                            ? '<span style="color:#5ce67e;font-size:10px;">SELESAI</span>'
                            : prog.done
                            ? `<button class="rpg-btn primary" data-npc-claim="${q.id}">KLAIM</button>`
                            : '<span style="color:#ffd369;font-size:9px;">BERJALAN</span>'
                        }
                      </div>
                    `;
                  })
                  .join('')}
               </div>`
            : ''
        }

        ${
          npc.id === 'lorentz'
            ? `<div style="margin-bottom:12px;">
                <button id="btn-open-forge-from-npc" class="rpg-btn primary lg">BUKA BENGKEL PEMBUATAN MAGNET [C]</button>
               </div>`
            : ''
        }

        ${
          npc.shopItems
            ? `<div>
                <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
                  <span style="color:#ffd369;font-weight:700;font-size:11px;">TOKO WARNET PAK BUDI</span>
                  <span style="color:#ffe07d;font-size:11px;">Koinmu: ${p.gold}</span>
                </div>
                <div class="bag-grid">
                  ${npc.shopItems
                    .map((id) => {
                      const it = MC.Items.get(id);
                      return `
                        <div class="bag-item-card rarity-${it.rarity}" data-tip="${buildItemTip(it).replace(/"/g, '&quot;')}">
                          <div class="bag-item-icon"><img src="${MC.PixelArt.getIconUrl(it.icon, 2)}" alt="${it.name}" /></div>
                          <div class="bag-item-meta">
                            <div class="bag-item-name" style="color:${rarityColor(it.rarity)}">${it.name}</div>
                            <div class="bag-item-sub">Harga: ${it.price} Koin</div>
                            <button class="rpg-btn primary" style="margin-top:4px;padding:3px 8px;font-size:9px;" data-buy="${it.id}" ${p.gold < it.price ? 'disabled' : ''}>Beli</button>
                          </div>
                        </div>
                      `;
                    })
                    .join('')}
                </div>
               </div>`
            : ''
        }
      `;

      // Interactive topic buttons
      el.querySelectorAll('[data-npc-topic]').forEach((b) => {
        b.addEventListener('click', () => {
          MC.Audio.sfx('click');
          npcDialogState.mode = 'topic';
          npcDialogState.topicId = b.dataset.npcTopic;
          const t = (dlg.topics || []).find((x) => x.id === npcDialogState.topicId);
          if (t) {
            MC.HUD.addChat('ipas', `[${npc.name}] ${t.title}: ${t.text.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim()}`);
          }
          this.render();
        });
      });

      el.querySelectorAll('[data-npc-mode]').forEach((b) => {
        b.addEventListener('click', () => {
          MC.Audio.sfx('click');
          npcDialogState.mode = b.dataset.npcMode;
          npcDialogState.quizFeedback = null;
          npcDialogState.sortFeedback = null;
          this.render();
        });
      });

      // NPC Quiz handler
      el.querySelectorAll('[data-npc-quiz]').forEach((b) => {
        b.addEventListener('click', () => {
          const picked = parseInt(b.dataset.npcQuiz, 10);
          const qz = dlg.quiz;
          if (picked === qz.answer) {
            state.npcQuizDone[npc.id] = true;
            state.player.gold += qz.rewardGold || 25;
            MC.Game.gainExp(qz.rewardExp || 30);
            MC.Audio.sfx('quest');
            MC.HUD.showToast(`BENAR! +${qz.rewardExp} EXP & +${qz.rewardGold} Koin!`);
            MC.Game.saveCrucial('npc_quiz', false);
            this.render();
          } else {
            MC.Audio.sfx('repel');
            npcDialogState.quizFeedback = 'Belum tepat! Coba tanya topik materi di atas dulu ya.';
            this.render();
          }
        });
      });

      // Lyra Sort Mini-Game handler
      el.querySelectorAll('[data-sort-ans]').forEach((b) => {
        b.addEventListener('click', () => {
          const ans = b.dataset.sortAns === 'true';
          const items = dlg.sortGame;
          const cur = items[npcDialogState.sortIndex];
          if (!cur) return;
          if (ans === cur.isMag) {
            MC.Audio.sfx('pickup');
            npcDialogState.sortIndex++;
            npcDialogState.sortFeedback = { ok: true, text: `Benar! ${cur.note}` };
            if (npcDialogState.sortIndex >= items.length) {
              state.npcSortDone[npc.id] = true;
              state.player.gold += 35;
              MC.Game.addItemToBag('p_hp_small', 1);
              MC.Audio.sfx('quest');
              MC.HUD.showToast('Eksperimen Selesai! +35 Koin & +1 Ramuan Merah HP!');
              MC.Game.saveCrucial('npc_sort', false);
            }
          } else {
            MC.Audio.sfx('repel');
            npcDialogState.sortFeedback = { ok: false, text: `Kurang tepat! Petunjuk: ${cur.note}` };
          }
          this.render();
        });
      });

      // Field NPC HP-only Heal handler
      const healBtn = document.getElementById('btn-npc-heal-hp');
      if (healBtn) {
        healBtn.addEventListener('click', () => {
          const gain = Math.round(stats.maxHp * 0.6);
          p.hp = Math.min(stats.maxHp, p.hp + gain);
          state.npcHealCooldown = 25;
          MC.Audio.sfx('potion');
          MC.Combat.addFloatText(p.x, p.y - 24, `+${gain} HP (P3K)`, '#5ce67e', 1.1);
          MC.HUD.showToast(`HP dirawat oleh ${npc.name}! (MP tidak terisi otomatis)`);
          this.render();
        });
      }

      el.querySelectorAll('[data-npc-claim]').forEach((b) => {
        b.addEventListener('click', () => {
          MC.Game.claimQuest(b.dataset.npcClaim);
          this.render();
        });
      });

      const fBtn = document.getElementById('btn-open-forge-from-npc');
      if (fBtn) {
        fBtn.addEventListener('click', () => this.open('forge'));
      }

      el.querySelectorAll('[data-buy]').forEach((b) => {
        b.addEventListener('click', () => {
          MC.Game.buyItem(b.dataset.buy);
          this.render();
        });
      });
    }
  };
})();
