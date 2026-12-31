/* ==========================================================================
   MAGNESIA CHRONICLES — Penyimpanan Save Game & Leaderboard Warnet
   ========================================================================== */
(function () {
  const MC = (window.MC = window.MC || {});

  const SAVE_KEY = 'magnesia_chronicles_save_v1';

  const MOCK_RANKING = [
    { name: 'LorentzPro99', guild: 'LORENTZ', cls: 'Ksatria', level: 14, tesla: 118, bossKills: 5 },
    { name: 'SuhuFaraday', guild: 'FARADAY', cls: 'Penyihir', level: 12, tesla: 106, bossKills: 3 },
    { name: 'AnakBilling07', guild: 'WARNET07', cls: 'Pemburu', level: 10, tesla: 84, bossKills: 2 },
    { name: 'GarudaKutub', guild: 'GARUDA', cls: 'Ksatria', level: 8, tesla: 68, bossKills: 1 },
    { name: 'KumparanJaya', guild: 'FARADAY', cls: 'Penyihir', level: 6, tesla: 52, bossKills: 0 },
    { name: 'BudiMagnet', guild: 'WARNET07', cls: 'Pemburu', level: 4, tesla: 34, bossKills: 0 }
  ];

  MC.Storage = {
    hasSave() {
      try {
        return !!localStorage.getItem(SAVE_KEY);
      } catch (e) {
        return false;
      }
    },

    load() {
      try {
        const raw = localStorage.getItem(SAVE_KEY);
        return raw ? JSON.parse(raw) : null;
      } catch (e) {
        return null;
      }
    },

    save(state) {
      try {
        const payload = {
          version: 1,
          savedAt: Date.now(),
          server: state.server,
          mapId: state.mapId,
          player: state.player,
          quests: state.quests,
          codex: state.codex,
          quizAnswered: state.quizAnswered,
          statsMeta: state.statsMeta
        };
        localStorage.setItem(SAVE_KEY, JSON.stringify(payload));
        return true;
      } catch (e) {
        return false;
      }
    },

    clear() {
      try {
        localStorage.removeItem(SAVE_KEY);
      } catch (e) {}
    },

    getLeaderboard(player, statsMeta, totalTesla) {
      const clsInfo = MC.Items.CLASSES[player.cls] || MC.Items.CLASSES.knight;
      const me = {
        name: player.name,
        guild: player.guild,
        cls: clsInfo.shortName,
        level: player.level,
        tesla: totalTesla,
        bossKills: (statsMeta && statsMeta.bossKills) || 0,
        isMe: true
      };
      const all = MOCK_RANKING.concat([me]);
      all.sort((a, b) => {
        if (b.level !== a.level) return b.level - a.level;
        if (b.bossKills !== a.bossKills) return b.bossKills - a.bossKills;
        return b.tesla - a.tesla;
      });
      return all;
    }
  };
})();
