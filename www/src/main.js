/* ==========================================================================
   MAGNESIA CHRONICLES — Bootstrapper Entry Point & PWA Service Worker
   ========================================================================== */
(function () {
  let deferredInstallPrompt = null;

  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    deferredInstallPrompt = e;
    const btn = document.getElementById('btn-install-pwa');
    if (btn) btn.classList.remove('hidden');
  });

  window.addEventListener('appinstalled', () => {
    deferredInstallPrompt = null;
    const btn = document.getElementById('btn-install-pwa');
    if (btn) btn.classList.add('hidden');
  });

  document.addEventListener('DOMContentLoaded', () => {
    const MC = window.MC;
    if (MC.Input) MC.Input.init();
    MC.Title.init();
    MC.HUD.init();
    MC.Modals.init();
    if (MC.Auth) MC.Auth.init();

    if (MC.Cloud) {
      MC.Cloud.init((session) => {
        if (MC.Auth) MC.Auth.onCloudSessionDetected(session);
      });
    }

    const installBtn = document.getElementById('btn-install-pwa');
    if (installBtn) {
      installBtn.addEventListener('click', async () => {
        if (!deferredInstallPrompt) return;
        MC.Audio.sfx('click');
        deferredInstallPrompt.prompt();
        const choice = await deferredInstallPrompt.userChoice;
        if (choice && choice.outcome === 'accepted') {
          installBtn.classList.add('hidden');
        }
        deferredInstallPrompt = null;
      });
    }

    if (
      'serviceWorker' in navigator &&
      (location.protocol === 'https:' ||
        location.hostname === 'localhost' ||
        location.hostname === '127.0.0.1')
    ) {
      navigator.serviceWorker.register('./sw.js').catch(() => {});
    }
  });
})();
