/* ==========================================================================
   MAGNESIA CHRONICLES — Layar Login / Register & Status Akun Menu Utama
   ========================================================================== */
(function () {
  const MC = (window.MC = window.MC || {});

  let authMode = 'login'; // 'login' | 'register'
  let busy = false;

  function setMsg(text, isError) {
    const el = document.getElementById('auth-message');
    if (!el) return;
    if (!text) {
      el.classList.add('hidden');
      el.textContent = '';
      return;
    }
    el.classList.remove('hidden', 'error', 'ok');
    el.classList.add(isError ? 'error' : 'ok');
    el.textContent = text;
  }

  function setBusy(flag) {
    busy = flag;
    const submitBtn = document.getElementById('btn-auth-submit');
    const googleBtn = document.getElementById('btn-auth-google');
    const guestBtn = document.getElementById('btn-auth-guest');
    if (submitBtn) submitBtn.disabled = flag;
    if (googleBtn) googleBtn.disabled = flag;
    if (guestBtn) guestBtn.disabled = flag;
  }

  function updateAccountBar() {
    const bar = document.getElementById('account-status-bar');
    const dot = document.getElementById('acc-status-dot');
    const label = document.getElementById('acc-status-label');
    if (!bar || !MC.Cloud) return;

    const session = MC.Cloud.getSessionInfo();
    if (!session) {
      bar.classList.add('hidden');
      return;
    }
    bar.classList.remove('hidden');
    if (dot) {
      dot.className = 'acc-dot ' + (session.mode === 'cloud' ? 'cloud' : 'guest');
    }
    if (label) {
      label.textContent =
        session.mode === 'cloud'
          ? `Cloud: ${session.label}`
          : `Mode Tamu (${session.label})`;
    }
  }

  function enterTitleMenu() {
    document.getElementById('auth-screen').classList.remove('active');
    document.getElementById('game-screen').classList.remove('active');
    document.getElementById('title-screen').classList.add('active');
    if (MC.Input) MC.Input.reset();
    updateAccountBar();
    if (MC.Title) {
      MC.Title.refreshContinueBox();
      MC.Title.startAnim();
    }
  }

  function enterAuthScreen() {
    document.getElementById('title-screen').classList.remove('active');
    document.getElementById('game-screen').classList.remove('active');
    document.getElementById('auth-screen').classList.add('active');
    if (MC.Input) MC.Input.reset();
    if (MC.Audio) MC.Audio.stopBgm();
    updateAccountBar();
    if (MC.Title) MC.Title.startAnim();
  }

  function syncModeTabs() {
    const regRow = document.getElementById('auth-username-wrap');
    const subBtn = document.getElementById('btn-auth-submit');
    document.querySelectorAll('[data-authtab]').forEach((b) => {
      b.classList.toggle('active', b.dataset.authtab === authMode);
    });
    if (regRow) regRow.classList.toggle('hidden', authMode !== 'register');
    if (subBtn) {
      subBtn.textContent =
        authMode === 'register' ? 'DAFTAR AKUN & MASUK' : 'MASUK DENGAN EMAIL';
    }
    setMsg('', false);
  }

  function friendlyAuthError(err) {
    const msg = (err && err.message) || String(err);
    if (msg.includes('auth/invalid-credential') || msg.includes('auth/wrong-password')) {
      return 'Email atau password salah. Silakan cek kembali.';
    }
    if (msg.includes('auth/email-already-in-use')) {
      return 'Email ini sudah terdaftar. Silakan pindah ke tab Masuk.';
    }
    if (msg.includes('auth/weak-password')) {
      return 'Password minimal 6 karakter.';
    }
    if (msg.includes('auth/invalid-email')) {
      return 'Format email tidak valid.';
    }
    if (msg.includes('auth/popup-closed-by-user')) {
      return 'Login Google dibatalkan.';
    }
    return msg;
  }

  MC.Auth = {
    init() {
      // Tab Login / Daftar
      document.querySelectorAll('[data-authtab]').forEach((btn) => {
        btn.addEventListener('click', () => {
          MC.Audio.sfx('click');
          authMode = btn.dataset.authtab;
          syncModeTabs();
        });
      });

      // Google login hanya ditampilkan di browser web (bukan Electron/file://)
      const googleBtn = document.getElementById('btn-auth-google');
      if (googleBtn && MC.Cloud && !MC.Cloud.isGoogleSupported()) {
        googleBtn.classList.add('hidden');
      }

      // Hint config placeholder
      const notice = document.getElementById('firebase-config-notice');
      if (notice && MC.Cloud) {
        if (MC.Cloud.isConfigured()) {
          notice.classList.add('hidden');
        } else {
          notice.classList.remove('hidden');
        }
      }

      // Submit Email Auth
      const form = document.getElementById('auth-form');
      if (form) {
        form.addEventListener('submit', async (e) => {
          e.preventDefault();
          if (busy) return;
          const email = document.getElementById('auth-email').value.trim();
          const pass = document.getElementById('auth-password').value;
          const uname = document.getElementById('auth-username').value.trim();

          if (!email || !pass) {
            setMsg('Email dan password wajib diisi.', true);
            return;
          }

          setBusy(true);
          setMsg(authMode === 'register' ? 'Mendaftarkan akun & menyiapkan Cloud Save...' : 'Menghubungkan ke Cloud Save...', false);
          try {
            if (authMode === 'register') {
              await MC.Cloud.registerEmail(email, pass, uname);
            } else {
              await MC.Cloud.loginEmail(email, pass);
            }
            MC.Audio.sfx('quest');
            enterTitleMenu();
            MC.HUD.showToast('Cloud Save Aktif!');
          } catch (err) {
            MC.Audio.sfx('repel');
            setMsg(friendlyAuthError(err), true);
          } finally {
            setBusy(false);
          }
        });
      }

      // Google OAuth
      if (googleBtn) {
        googleBtn.addEventListener('click', async () => {
          if (busy) return;
          setBusy(true);
          setMsg('Membuka jendela Login Google...', false);
          try {
            await MC.Cloud.loginGoogle();
            MC.Audio.sfx('quest');
            enterTitleMenu();
            MC.HUD.showToast('Login Google Berhasil!');
          } catch (err) {
            MC.Audio.sfx('repel');
            setMsg(friendlyAuthError(err), true);
          } finally {
            setBusy(false);
          }
        });
      }

      // Mode Tamu (LocalStorage)
      const guestBtn = document.getElementById('btn-auth-guest');
      if (guestBtn) {
        guestBtn.addEventListener('click', () => {
          MC.Audio.sfx('click');
          MC.Cloud.loginGuest();
          enterTitleMenu();
        });
      }

      // Tombol Save Manual & Logout di Menu Utama
      const saveManualBtn = document.getElementById('btn-menu-save-manual');
      if (saveManualBtn) {
        saveManualBtn.addEventListener('click', () => {
          MC.Audio.sfx('click');
          if (MC.Game && MC.Game.state) {
            MC.Game.saveNow(true);
          } else if (MC.Storage.hasSave()) {
            MC.Cloud.saveCrucial('manual', true);
          } else {
            MC.HUD.showToast('Mulai petualangan dulu sebelum menyimpan!');
          }
        });
      }

      const logoutBtn = document.getElementById('btn-menu-logout');
      if (logoutBtn) {
        logoutBtn.addEventListener('click', async () => {
          MC.Audio.sfx('click');
          if (MC.Game && MC.Game.state) {
            await MC.Cloud.saveCrucial('manual', false);
          }
          await MC.Cloud.logout();
          enterAuthScreen();
        });
      }

      syncModeTabs();
    },

    onCloudSessionDetected(session) {
      if (session) {
        enterTitleMenu();
      } else {
        enterAuthScreen();
      }
    },

    updateAccountBar: updateAccountBar
  };
})();
