/* ==========================================================================
   MAGNESIA CHRONICLES — Konfigurasi Firebase (Spark Plan / Gratis)
   Terhubung ke proyek Firebase: magnesia-chronicles
   ========================================================================== */
(function () {
  const MC = (window.MC = window.MC || {});

  const firebaseConfig = {
    apiKey: 'AIzaSyDg6EBve8R156Aa5HytdYoRI-39gJyvWK0',
    authDomain: 'magnesia-chronicles.firebaseapp.com',
    projectId: 'magnesia-chronicles',
    storageBucket: 'magnesia-chronicles.firebasestorage.app',
    messagingSenderId: '499245431963',
    appId: '1:499245431963:web:a1bcca925d365633bc5a3e',
    measurementId: 'G-8M2JK7Q7MR'
  };

  function isConfigured() {
    return Boolean(
      firebaseConfig.apiKey &&
        !firebaseConfig.apiKey.startsWith('GANTI_DENGAN') &&
        firebaseConfig.projectId &&
        !firebaseConfig.projectId.startsWith('GANTI_DENGAN')
    );
  }

  MC.FirebaseConfig = {
    config: firebaseConfig,
    isConfigured: isConfigured
  };
})();
