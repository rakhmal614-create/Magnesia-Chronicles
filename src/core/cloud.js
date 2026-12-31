/* ==========================================================================
   MAGNESIA CHRONICLES — Firebase SDK v10+ Modular Auth & Cloud Save (Spark Plan)
   Menggunakan dynamic ESM import CDN agar tetap berjalan aman saat offline /
   mode tamu di Electron (.exe) & Capacitor (.apk).
   Hemat Kuota: 1x Cloud Load saat login, Cloud Save HANYA pada momen krusial.
   ========================================================================== */
(function () {
  const MC = (window.MC = window.MC || {});
  const GUEST_SESSION_KEY = 'magnesia_guest_session_v1';
  const FB_VER = '10.14.1';

  let fb = null; // { initializeApp, getAuth, ..., getFirestore, doc, getDoc, setDoc }
  let app = null;
  let auth = null;
  let db = null;
  let currentUser = null;
  let isGuestMode = false;
  let loadedUid = null;
  let lastCloudSaveAt = 0;
  let lastSaveReason = '';

  function isWebBrowserHost() {
    return (
      (window.location.protocol === 'http:' || window.location.protocol === 'https:') &&
      !navigator.userAgent.includes('Electron')
    );
  }

  function isFirebaseReady() {
    return Boolean(fb && auth && db);
  }

  async function ensureFirebaseSdkLoaded() {
    const cfgApi = MC.FirebaseConfig;
    if (!cfgApi || !cfgApi.isConfigured()) {
      return false;
    }
    if (isFirebaseReady()) return true;

    try {
      const [appMod, authMod, fsMod] = await Promise.all([
        import(`https://www.gstatic.com/firebasejs/${FB_VER}/firebase-app.js`),
        import(`https://www.gstatic.com/firebasejs/${FB_VER}/firebase-auth.js`),
        import(`https://www.gstatic.com/firebasejs/${FB_VER}/firebase-firestore.js`)
      ]);
      fb = Object.assign({}, appMod, authMod, fsMod);
      app = fb.initializeApp(cfgApi.config);
      auth = fb.getAuth(app);
      db = fb.getFirestore(app);
      return true;
    } catch (err) {
      console.warn('Firebase SDK tidak dapat dimuat (kemungkinan offline), memakai penyimpanan lokal:', err);
      fb = null;
      auth = null;
      db = null;
      return false;
    }
  }

  function countBag(bag, itemId) {
    if (!Array.isArray(bag)) return 0;
    let sum = 0;
    bag.forEach((b) => {
      if (b.id === itemId) sum += b.qty || 1;
    });
    return sum;
  }

  function buildPlayerDataFromState(state, user) {
    const p = state.player;
    const computed = MC.Combat.getPlayerStats(p);
    const gemsCount =
      countBag(p.bag, 'm_magnetite') + countBag(p.bag, 'm_cobalt_ore');
    const bossKills = (state.statsMeta && state.statsMeta.bossKills) || 0;
    const totalKills = (state.statsMeta && state.statsMeta.totalKills) || 0;
    const highScore = bossKills * 1000 + p.level * 100 + p.exp + totalKills * 10;

    return {
      profile: {
        username: p.name || 'FaradayJr',
        guild: p.guild || 'GARUDA',
        email: (user && user.email) || '',
        lastSaved: new Date().toISOString()
      },
      progress: {
        level: p.level,
        exp: p.exp,
        highScore: highScore,
        currentStage: state.mapId || 'town'
      },
      currency: {
        coins: p.gold || 0,
        gems: gemsCount
      },
      characters: {
        unlocked: ['knight', 'mage', 'ranger'],
        selected: p.cls || 'knight'
      },
      stats: {
        hp: Math.round(p.hp),
        maxHp: computed.maxHp,
        attack: computed.atk,
        defense: computed.def,
        speed: Math.round(165 + p.agi * 2.5),
        tesla: computed.tesla
      },
      gameState: JSON.parse(
        JSON.stringify({
          version: 2,
          savedAt: Date.now(),
          server: state.server,
          mapId: state.mapId,
          player: state.player,
          quests: state.quests,
          codex: state.codex,
          quizAnswered: state.quizAnswered,
          statsMeta: state.statsMeta
        })
      )
    };
  }

  function buildDefaultPlayerData(user, displayName) {
    const fallbackName =
      (displayName && displayName.trim()) ||
      (user && user.displayName) ||
      (user && user.email ? user.email.split('@')[0] : 'FaradayJr');

    const fresh = MC.Game.createFreshState({
      name: fallbackName.slice(0, 16),
      guild: 'GARUDA',
      cls: 'knight',
      server: 'CH-1'
    });

    return buildPlayerDataFromState(fresh, user);
  }

  function applyCloudDataToLocal(playerData) {
    if (!playerData) return;
    if (playerData.gameState && playerData.gameState.player) {
      MC.Storage.save(playerData.gameState);
      return;
    }

    const selectedCls =
      (playerData.characters && playerData.characters.selected) || 'knight';
    const reconstructed = MC.Game.createFreshState({
      name: (playerData.profile && playerData.profile.username) || 'FaradayJr',
      guild: (playerData.profile && playerData.profile.guild) || 'GARUDA',
      cls: selectedCls,
      server: 'CH-1'
    });
    if (playerData.progress) {
      reconstructed.player.level = playerData.progress.level || 1;
      reconstructed.player.exp = playerData.progress.exp || 0;
      reconstructed.mapId = playerData.progress.currentStage || 'town';
    }
    if (playerData.currency) {
      reconstructed.player.gold = playerData.currency.coins || 0;
    }
    if (playerData.stats) {
      reconstructed.player.hp = playerData.stats.hp || reconstructed.player.hp;
    }
    MC.Storage.save(reconstructed);
  }

  function showSaveToast(msg) {
    if (MC.HUD && typeof MC.HUD.showToast === 'function') {
      MC.HUD.showToast(msg || 'Progress Saved!');
    }
  }

  MC.Cloud = {
    isConfigured() {
      return Boolean(MC.FirebaseConfig && MC.FirebaseConfig.isConfigured());
    },

    isGoogleSupported() {
      return isWebBrowserHost();
    },

    isAuthenticated() {
      return Boolean(currentUser);
    },

    isGuest() {
      return isGuestMode;
    },

    getSessionInfo() {
      if (currentUser) {
        return {
          mode: 'cloud',
          uid: currentUser.uid,
          label: currentUser.displayName || currentUser.email || 'Akun Cloud',
          email: currentUser.email || ''
        };
      }
      if (isGuestMode) {
        return {
          mode: 'guest',
          uid: 'guest',
          label: 'Tamu (LocalStorage)',
          email: ''
        };
      }
      return null;
    },

    async init(onSessionReady) {
      const hasFirebase = await ensureFirebaseSdkLoaded();
      if (hasFirebase && fb && auth) {
        fb.onAuthStateChanged(auth, async (user) => {
          if (user) {
            currentUser = user;
            isGuestMode = false;
            try {
              localStorage.removeItem(GUEST_SESSION_KEY);
            } catch (e) {}
            await this.loadCloudOnce(user);
            if (onSessionReady) onSessionReady(this.getSessionInfo());
          } else {
            currentUser = null;
            loadedUid = null;
            const savedGuest = localStorage.getItem(GUEST_SESSION_KEY);
            if (savedGuest === '1') {
              isGuestMode = true;
              if (onSessionReady) onSessionReady(this.getSessionInfo());
            } else if (onSessionReady) {
              onSessionReady(null);
            }
          }
        });
      } else {
        let savedGuest = null;
        try {
          savedGuest = localStorage.getItem(GUEST_SESSION_KEY);
        } catch (e) {}
        if (savedGuest === '1') {
          isGuestMode = true;
          if (onSessionReady) onSessionReady(this.getSessionInfo());
        } else if (onSessionReady) {
          onSessionReady(null);
        }
      }
    },

    // HANYA 1x baca Firestore saat berhasil login!
    async loadCloudOnce(user, fallbackUsername) {
      if (!isFirebaseReady() || !user) return null;
      if (loadedUid === user.uid) return null;
      loadedUid = user.uid;

      try {
        const userRef = fb.doc(db, 'users', user.uid);
        const snap = await fb.getDoc(userRef);
        if (snap.exists()) {
          const data = snap.data();
          if (data && data.playerData) {
            applyCloudDataToLocal(data.playerData);
            return data.playerData;
          }
        }
        const initialData = buildDefaultPlayerData(user, fallbackUsername);
        await fb.setDoc(userRef, { playerData: initialData }, { merge: true });
        applyCloudDataToLocal(initialData);
        return initialData;
      } catch (err) {
        console.warn('Gagal memuat Cloud Save:', err);
        return null;
      }
    },

    async loginEmail(email, password) {
      if (!this.isConfigured()) {
        throw new Error(
          'Firebase belum dikonfigurasi! Isi firebaseConfig di www/src/config/firebaseConfig.js atau pilih Main sebagai Tamu.'
        );
      }
      const ok = await ensureFirebaseSdkLoaded();
      if (!ok) {
        throw new Error('Tidak dapat terhubung ke server Firebase. Periksa koneksi internet atau gunakan Mode Tamu.');
      }
      const cred = await fb.signInWithEmailAndPassword(auth, email, password);
      currentUser = cred.user;
      isGuestMode = false;
      await this.loadCloudOnce(cred.user);
      return this.getSessionInfo();
    },

    async registerEmail(email, password, username) {
      if (!this.isConfigured()) {
        throw new Error(
          'Firebase belum dikonfigurasi! Isi firebaseConfig di www/src/config/firebaseConfig.js atau pilih Main sebagai Tamu.'
        );
      }
      const ok = await ensureFirebaseSdkLoaded();
      if (!ok) {
        throw new Error('Tidak dapat terhubung ke server Firebase. Periksa koneksi internet atau gunakan Mode Tamu.');
      }
      const cred = await fb.createUserWithEmailAndPassword(auth, email, password);
      if (username && username.trim()) {
        await fb.updateProfile(cred.user, { displayName: username.trim().slice(0, 16) });
      }
      currentUser = cred.user;
      isGuestMode = false;
      loadedUid = null;
      await this.loadCloudOnce(cred.user, username);
      return this.getSessionInfo();
    },

    async loginGoogle() {
      if (!isWebBrowserHost()) {
        throw new Error('Login Google khusus browser web. Gunakan Email/Password atau Mode Tamu.');
      }
      if (!this.isConfigured()) {
        throw new Error(
          'Firebase belum dikonfigurasi! Isi firebaseConfig di www/src/config/firebaseConfig.js atau pilih Main sebagai Tamu.'
        );
      }
      const ok = await ensureFirebaseSdkLoaded();
      if (!ok) {
        throw new Error('Tidak dapat terhubung ke server Firebase.');
      }
      const provider = new fb.GoogleAuthProvider();
      const cred = await fb.signInWithPopup(auth, provider);
      currentUser = cred.user;
      isGuestMode = false;
      await this.loadCloudOnce(cred.user);
      return this.getSessionInfo();
    },

    loginGuest() {
      currentUser = null;
      isGuestMode = true;
      loadedUid = null;
      try {
        localStorage.setItem(GUEST_SESSION_KEY, '1');
      } catch (e) {}
      return this.getSessionInfo();
    },

    async logout() {
      isGuestMode = false;
      loadedUid = null;
      try {
        localStorage.removeItem(GUEST_SESSION_KEY);
      } catch (e) {}
      if (fb && auth && currentUser) {
        try {
          await fb.signOut(auth);
        } catch (e) {}
      }
      currentUser = null;
    },

    // Simpan ke Firestore HANYA pada momen krusial (Level/Stage selesai, Game Over, Upgrade/Beli, Manual)
    async saveCrucial(reason, notify) {
      const state = MC.Game && MC.Game.state ? MC.Game.state : MC.Storage.load();
      if (!state || !state.player) {
        if (notify) showSaveToast('Belum ada progres karakter untuk disimpan.');
        return false;
      }

      MC.Storage.save(state);

      if (!currentUser || !isFirebaseReady()) {
        if (notify !== false) showSaveToast('Progress Saved!');
        return true;
      }

      const now = Date.now();
      if (reason !== 'manual' && reason === lastSaveReason && now - lastCloudSaveAt < 1800) {
        return true;
      }
      lastCloudSaveAt = now;
      lastSaveReason = reason || 'crucial';

      try {
        const playerData = buildPlayerDataFromState(state, currentUser);
        const userRef = fb.doc(db, 'users', currentUser.uid);
        await fb.setDoc(userRef, { playerData: playerData }, { merge: true });
        if (notify !== false) showSaveToast('Progress Saved!');
        return true;
      } catch (err) {
        console.warn('Gagal menulis Cloud Save:', err);
        if (notify) showSaveToast('Tersimpan lokal (Cloud offline).');
        return false;
      }
    }
  };
})();
