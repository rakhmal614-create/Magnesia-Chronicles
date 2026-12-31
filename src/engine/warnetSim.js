/* ==========================================================================
   MAGNESIA CHRONICLES — Simulasi Suasana MMORPG Warnet Lawas
   Pemain NPC guild berjalan di map, obrolan warnet & tips IPAS otomatis
   ========================================================================== */
(function () {
  const MC = (window.MC = window.MC || {});

  const PEERS = [
    {
      name: 'JokoBilling',
      guild: 'WARNET07',
      cls: 'knight',
      polarity: 'N',
      mapId: 'town',
      x: 620,
      y: 520,
      vx: 0,
      vy: 0,
      wait: 1,
      bubble: '',
      bubbleTimer: 0
    },
    {
      name: 'Siti_Flux',
      guild: 'FARADAY',
      cls: 'mage',
      polarity: 'S',
      mapId: 'town',
      x: 750,
      y: 480,
      vx: 0,
      vy: 0,
      wait: 2,
      bubble: '',
      bubbleTimer: 0
    },
    {
      name: 'RakaTesla',
      guild: 'LORENTZ',
      cls: 'ranger',
      polarity: 'N',
      mapId: 'field_iron',
      x: 420,
      y: 490,
      vx: 0,
      vy: 0,
      wait: 1.5,
      bubble: '',
      bubbleTimer: 0
    },
    {
      name: 'DewiKompas',
      guild: 'GARUDA',
      cls: 'mage',
      polarity: 'S',
      mapId: 'forest_nonmag',
      x: 520,
      y: 480,
      vx: 0,
      vy: 0,
      wait: 1.5,
      bubble: '',
      bubbleTimer: 0
    }
  ];

  const CHATTER = [
    { tag: '[WARNET07] JokoBilling', msg: 'bang cara bikin pedang elektromagnet gimana? lilitan kawatnya kurang 2 nih' },
    { tag: '[FARADAY] Siti_Flux', msg: 'kawat tembaga drop dari Phantom Tembaga di Hutan Non-Magnetis bro!' },
    { tag: '[LORENTZ] RakaTesla', msg: 'inget ya tembaga itu non-magnetis, tapi konduktor listrik paling mantap buat kumparan' },
    { tag: '[GARUDA] DewiKompas', msg: 'anjay Raja Magnetit Agung ganti kutub ke Selatan [S], langsung pencet [Q] ke Utara biar CRIT!' },
    { tag: '[WARNET07] JokoBilling', msg: 'wkwk tadi gw gosok besi bolak-balik gagal, ternyata harus SEARAH ya ges' },
    { tag: '[FARADAY] Siti_Flux', msg: 'billing tinggal 30 menit lagi, ayo ke Benteng Dinamo sikat boss bareng!' },
    { tag: '[LORENTZ] RakaTesla', msg: 'tips: pake skill [3] Medan Fluks biar semua drop bijih besi langsung ketarik otomatis!' }
  ];

  let chatTimer = 8;
  let chatterIdx = 0;

  MC.WarnetSim = {
    update(dt, mapId) {
      const mapObj = MC.Maps.get(mapId);

      PEERS.forEach((p) => {
        if (p.bubbleTimer > 0) p.bubbleTimer = Math.max(0, p.bubbleTimer - dt);
        if (p.mapId !== mapId) return;

        p.wait -= dt;
        if (p.wait <= 0) {
          if (Math.random() < 0.45) {
            p.vx = 0;
            p.vy = 0;
            p.wait = 1.5 + Math.random() * 2;
          } else {
            const ang = Math.random() * Math.PI * 2;
            p.vx = Math.cos(ang) * 44;
            p.vy = Math.sin(ang) * 44;
            p.wait = 1.2 + Math.random() * 1.8;
          }
          if (Math.random() < 0.12) {
            p.polarity = p.polarity === 'N' ? 'S' : 'N';
          }
        }
        MC.World.moveEntity(mapObj, p, p.vx * dt, p.vy * dt, 10);
      });

      chatTimer -= dt;
      if (chatTimer <= 0) {
        chatTimer = 14 + Math.random() * 8;
        const line = CHATTER[chatterIdx % CHATTER.length];
        chatterIdx++;
        MC.HUD.addChat('world', `${line.tag}: ${line.msg}`);

        // Also show speech bubble above a visible peer if present
        const visible = PEERS.filter((p) => p.mapId === mapId);
        if (visible.length > 0) {
          const speaker = visible[Math.floor(Math.random() * visible.length)];
          speaker.bubble = line.msg.slice(0, 36) + (line.msg.length > 36 ? '...' : '');
          speaker.bubbleTimer = 4.5;
        }
      }
    },

    render(ctx, mapId, timeSec) {
      PEERS.forEach((p) => {
        if (p.mapId !== mapId) return;
        const moving = Math.abs(p.vx) > 2 || Math.abs(p.vy) > 2;
        const bob = moving ? Math.abs(Math.sin(timeSec * 11)) * -2 : 0;

        ctx.fillStyle = 'rgba(0,0,0,0.35)';
        ctx.fillRect(p.x - 10, p.y + 13, 20, 5);
        MC.PixelArt.drawHeroToCanvas(ctx, p.cls, p.polarity, p.x, p.y, 2, bob, p.vx < 0);

        ctx.font = '9px Silkscreen, monospace';
        ctx.textAlign = 'center';
        ctx.fillStyle = '#7ef2a6';
        ctx.fillText(`[${p.guild}] ${p.name}`, p.x, p.y - 22);

        if (p.bubbleTimer > 0 && p.bubble) {
          const tw = Math.min(200, ctx.measureText(p.bubble).width + 12);
          ctx.fillStyle = 'rgba(10, 14, 24, 0.88)';
          ctx.fillRect(p.x - tw / 2, p.y - 44, tw, 16);
          ctx.strokeStyle = '#ffd369';
          ctx.strokeRect(p.x - tw / 2, p.y - 44, tw, 16);
          ctx.fillStyle = '#fff';
          ctx.fillText(p.bubble, p.x, p.y - 33);
        }
      });
    },

    handleUserChat(raw) {
      const msg = raw.trim();
      if (!msg) return;
      if (msg === '/help') {
        MC.HUD.addChat('sys', 'Perintah: /tips (ilmu magnet), /kutub (info polaritas), /kota (pulang), /clear');
        return;
      }
      if (msg === '/clear') {
        MC.HUD.clearChat();
        return;
      }
      if (msg === '/tips') {
        MC.HUD.addChat('ipas', '[IPAS] Kutub berlawanan (N+S) tarik-menarik = CRIT! Kutub sama (N+N) tolak-menolak = Knockback!');
        return;
      }
      if (msg === '/kutub') {
        const p = MC.Game.state.player;
        MC.HUD.addChat('ipas', `[STATUS] Kutub aktifmu saat ini: ${p.polarity === 'N' ? 'UTARA [N]' : 'SELATAN [S]'}. Tekan [Q] untuk mengganti!`);
        return;
      }
      if (msg === '/kota') {
        MC.Game.changeMap('town', 21.5, 17);
        MC.HUD.addChat('sys', 'Kamu melakukan warp cepat ke Kota Batu Magnesia!');
        return;
      }
      const p = MC.Game.state.player;
      MC.HUD.addChat('world', `[${p.guild}] ${p.name}: ${msg}`);
    }
  };
})();
