# Magnesia Chronicles — MMORPG 2D Pixel Lintas Platform (Web, Windows .EXE, Android .APK)

Game MMORPG 2D pixel bergaya warnet klasik untuk materi **Magnet (IPAS Kurikulum Merdeka)** yang kini mendukung **Web/PWA**, **Desktop Windows (`.exe`)**, dan **Android (`.apk`)**, lengkap dengan **Sistem Login** dan **Cloud Save Firebase (Hemat Kuota Spark Plan)**.

## Fitur Utama
1. **Sistem Kontrol Hybrid (PC & Android Layar Sentuh)**:
   - **PC (`Web` & `.exe`)**: Keyboard (`WASD` / Panah gerak, `Spasi` / Klik serang, `Q` ganti kutub, `1–8` hotbar skill & ramuan, `F` interaksi, `E/I/C/L/K/P` menu RPG).
   - **Android / Layar Sentuh**: Virtual Analog D-Pad transparan di kiri bawah dan tombol Aksi/Skill (`SERANG`, `AKSI`, `N/S`, `WAVE`, `FLUKS`, `PETIR`) di kanan bawah dengan multi-touch. Tombol virtual otomatis **tersembunyi di PC** (`@media (pointer: coarse)`).
2. **Sistem Login & Cloud Save Firebase (Hemat Kuota Spark Plan)**:
   - Layar Login/Register (Email & Password, Daftar Akun, Login Google khusus Web, serta Mode Tamu dengan `localStorage`).
   - **Cloud Load** hanya 1x saat berhasil login; **Cloud Save** hanya pada momen krusial (Naik Level, Selesai Misi/Boss, Pingsan/Game Over, Upgrade Stat/Equip/Beli/Craft, atau Save Manual) — tidak pernah membaca/menulis Firestore di dalam game loop.
   - Konfigurasi proyek Firebase dapat diisi di `www/src/config/firebaseConfig.js`.
3. **Konten RPG IPAS Magnet Lengkap**:
   - Mekanik Tarik-Menarik (Crit) & Tolak-Menolak antar kutub Utara (`N`) dan Selatan (`S`).
   - Bengkel 3 cara membuat magnet (*Metode Gosok*, *Induksi*, dan *Elektromagnet* dengan variabel lilitan & baterai).
   - 4 Zona Peta Dunia, 11 Monster & Boss *Raja Magnetit Agung*, Kodex Bestiary, Kuis Buff, & Musik Chiptune Web Audio API.

## Build Aplikasi Lintas Platform
1. **Web / Netlify**: `netlify.toml` sudah diarahkan ke `publish = "www"`.
2. **Desktop Windows Portable (`.exe`)**:
   ```bash
   npm install
   npm run build:exe
   ```
   Hasil file `.exe` portabel berada di folder `dist-electron/`.
3. **Android (`.apk`) via Capacitor & GitHub Actions**:
   - Cukup `git push` ke branch `main` (atau `master`) di GitHub, atau jalankan manual lewat tab **Actions → Build Android Debug APK (Capacitor) → Run workflow**.
   - Unduh file jadi `app-debug.apk` dari bagian **Artifacts** di hasil workflow tersebut (tanpa perlu install Android Studio).
