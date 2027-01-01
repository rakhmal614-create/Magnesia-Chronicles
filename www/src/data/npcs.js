/* ==========================================================================
   MAGNESIA CHRONICLES — Database Percakapan Interaktif, Materi IPAS Magnet,
   Mini-Eksperimen Sortir Benda & Kuis NPC
   ========================================================================== */
(function () {
  const MC = (window.MC = window.MC || {});

  const NPC_DIALOGS = {
    faraday: {
      barks: [
        'Tekan [Q] untuk ubah kutub Utara [N] / Selatan [S]!',
        'Kutub beda tarik-menarik, kutub sama tolak-menolak!',
        'Ujung kutub adalah bagian magnet paling kuat!'
      ],
      topics: [
        {
          id: 'poles',
          label: 'Kutub & Tarik-Tolak',
          title: 'Kutub Magnet & Sifat Tarik-Tolak',
          text: 'Setiap magnet selalu punya dua kutub: <b>Utara (N)</b> dan <b>Selatan (S)</b>. Jika kutub berbeda didekatkan (N dengan S), keduanya <b>tarik-menarik</b> kuat. Jika kutub senama didekatkan (N dengan N atau S dengan S), keduanya <b>tolak-menolak</b>! Bagian magnet yang gaya tariknya paling kuat terletak di <b>kedua ujung kutubnya</b>.'
        },
        {
          id: 'field',
          label: 'Medan & Daya Tembus',
          title: 'Medan Magnet & Menembus Penghalang',
          text: 'Daerah di sekitar magnet yang masih dipengaruhi gaya magnet disebut <b>Medan Magnet</b>. Garis gaya magnet digambarkan keluar dari kutub <b>Utara menuju Selatan</b>. Gaya magnet juga mampu <b>menembus penghalang tipis</b> non-magnetis seperti kertas, plastik, atau kaca tipis!'
        },
        {
          id: 'cut',
          label: 'Jika Magnet Dipotong?',
          title: 'Apa yang Terjadi Jika Magnet Dipotong?',
          text: 'Ini fakta penting IPAS: Jika sebuah magnet batang dipotong menjadi dua bagian, masing-masing potongan <b>TIDAK</b> menjadi kutub Utara saja atau Selatan saja, melainkan langsung membentuk <b>kutub Utara &amp; Selatan baru</b> lengkap di setiap potongannya!'
        }
      ],
      quiz: {
        question: 'Jika sebuah magnet batang utuh dipotong menjadi dua bagian sama besar, maka setiap potongan akan memiliki...',
        options: [
          'Hanya kutub Utara saja atau Selatan saja',
          'Kutub Utara dan kutub Selatan baru yang lengkap',
          'Sifat magnetnya hilang selamanya',
          'Berubah menjadi listrik statis'
        ],
        answer: 1,
        explain: 'Benar! Setiap potongan magnet selalu mempunyai dua kutub (Utara dan Selatan) karena magnet elementernya tetap tersusun berpasangan.',
        rewardExp: 35,
        rewardGold: 25
      }
    },

    lorentz: {
      barks: [
        'Gosok besi harus SEARAH, jangan bolak-balik!',
        'Tempa senjata magnet di Bengkel [C]!',
        'Jangan dipukul atau dibakar ya magnetnya!'
      ],
      topics: [
        {
          id: 'make3',
          label: '3 Cara Membuat Magnet',
          title: 'Tiga Cara Membuat Magnet di Bengkel',
          text: 'Ada 3 cara membuat benda feromagnetik menjadi magnet:<br/>1. <b>Menggosok:</b> Gosok besi/baja secara <b>searah</b> berulang-ulang dengan magnet tetap.<br/>2. <b>Induksi:</b> Dekatkan besi/baja ke magnet kuat tanpa menyentuh; ujung yang dekat kutub N akan terinduksi menjadi S.<br/>3. <b>Elektromagnet:</b> Lilitkan kawat tembaga berarus baterai DC pada inti besi!'
        },
        {
          id: 'demag',
          label: 'Menghilangkan Sifat Magnet',
          title: 'Hati-hati! Ini Penyebab Sifat Magnet Hilang',
          text: 'Sifat kemagnetan sebuah benda bisa hilang jika susunan magnet elementernya menjadi acak kembali. Tiga penyebab utamanya adalah: <b>dipanaskan / dibakar hingga berpijar</b>, <b>dipukul-pukul atau dijatuhkan keras berulang kali</b>, dan <b>dialiri arus listrik bolak-balik (AC)</b>!'
        },
        {
          id: 'shapes',
          label: 'Bentuk-Bentuk Magnet',
          title: 'Berbagai Bentuk Magnet Buatan',
          text: 'Dalam kehidupan sehari-hari, magnet dibuat dalam beragam bentuk sesuai kegunaannya: <b>Magnet Batang</b>, <b>Magnet Ladam / Tapal Kuda (huruf U)</b> untuk mengangkat beban berat, <b>Magnet Jarum</b> untuk kompas, <b>Magnet Cincin</b> di speaker, dan <b>Magnet Silinder</b>.'
        }
      ],
      quiz: {
        question: 'Tindakan manakah yang dapat MENGHILANGKAN sifat kemagnetan suatu magnet batang?',
        options: [
          'Membungkus magnet dengan kertas tipis',
          'Memukul-mukul magnet keras-keras atau membakarnya',
          'Mendekatkan magnet dengan paku besi',
          'Menyimpannya di kotak kayu kering'
        ],
        answer: 1,
        explain: 'Tepat! Pukulan keras, panas tinggi (dibakar), atau arus bolak-balik AC membuat magnet elementer menjadi acak sehingga kemagnetannya hilang.',
        rewardExp: 35,
        rewardGold: 25
      }
    },

    lyra: {
      barks: [
        'Jarum kompas menunjuk Utara karena Magnet Bumi!',
        'Besi, Baja, Nikel, Kobalt = Feromagnetik!',
        'Yuk main tebak benda magnetis di dialogku [F]!'
      ],
      topics: [
        {
          id: 'earth',
          label: 'Magnet Bumi & Kompas',
          title: 'Rahasia Jarum Kompas & Medan Magnet Bumi',
          text: 'Mengapa kutub Utara [N] jarum kompas selalu mengarah ke Utara geografis Bumi? Karena Bumi sendiri adalah magnet raksasa! Di dekat kutub Utara geografis Bumi terdapat <b>Kutub Selatan Magnet Bumi</b>, sehingga menarik kutub Utara jarum kompas!'
        },
        {
          id: 'materials',
          label: 'Magnetis vs Non-Magnetis',
          title: 'Klasifikasi Bahan Berdasarkan Daya Tarik Magnet',
          text: '• <b>Feromagnetik (Ditarik Kuat):</b> Besi, Baja, Nikel, Kobalt.<br/>• <b>Paramagnetik (Ditarik Sangat Lemah):</b> Aluminium, Platina.<br/>• <b>Diamagnetik / Non-Magnetis (Tidak Ditarik):</b> Kayu, Plastik, Kaca, Kertas, Karet, Emas, dan Tembaga.'
        }
      ],
      sortGame: [
        { name: 'Paku Besi', isMag: true, note: 'Besi adalah benda FEROMAGNETIK yang ditarik kuat magnet.' },
        { name: 'Penggaris Plastik', isMag: false, note: 'Plastik adalah benda NON-MAGNETIS (tidak ditarik magnet).' },
        { name: 'Kawat Tembaga', isMag: false, note: 'Walau logam, Tembaga TIDAK ditarik magnet (diamagnetik) — cocok sebagai penghantar listrik kumparan!' },
        { name: 'Sendok Nikel', isMag: true, note: 'Nikel termasuk logam FEROMAGNETIK bersama besi, baja, dan kobalt.' },
        { name: 'Bijih Kobalt', isMag: true, note: 'Kobalt merupakan salah satu bahan magnet permanen paling kuat!' }
      ],
      quiz: {
        question: 'Kutub Utara jarum kompas selalu menunjuk arah Utara geografis karena di sekitar Kutub Utara Bumi terdapat...',
        options: [
          'Kutub Selatan Magnet Bumi yang menariknya',
          'Kutub Utara Magnet Bumi yang menariknya',
          'Angin kutub yang mendorong jarum',
          'Lapisan plastik pelindung atmosfer'
        ],
        answer: 0,
        explain: 'Brilian! Kutub berlawanan tarik-menarik: kutub Utara jarum kompas ditarik oleh Kutub Selatan Magnet Bumi di bagian utara.',
        rewardExp: 35,
        rewardGold: 25
      }
    },

    budi: {
      barks: [
        'Headset warnet & speaker itu pakai magnet lho!',
        'Kena damage? Tekan [H] buat Heal HP (pakai FLK)!',
        'Sedia Ramuan HP [5] & Ramuan Biru Fluks [6]!'
      ],
      topics: [
        {
          id: 'daily',
          label: 'Magnet di Warnet & Harian',
          title: 'Manfaat Magnet di Kehidupan Sehari-hari',
          text: 'Di warnet saja banyak banget magnet! <b>Speaker & Headset</b> bekerja dari interaksi magnet cincin + kumparan listrik untuk menggetarkan suara. <b>Harddisk</b> menyimpan data secara magnetik, <b>pintu kulkas</b> menutup rapat pakai karet bermagnet, dan <b>kereta Maglev</b> melayang memakai gaya tolak-menolak elektromagnet!'
        },
        {
          id: 'heal_tips',
          label: 'Tips Heal HP & Atur MP',
          title: 'Cara Mengatasi Damage & Menghemat Energi Fluks',
          text: 'Kalau kena serangan monster:<br/>• Tekan <b>[H]</b> (atau tombol <b>HEAL</b>) untuk mengaktifkan <i>Medan Pemulihan</i> — langsung menyembuhkan <b>HP saja</b> (memakai 14 Fluks).<br/>• Atau minum <b>Ramuan Merah HP [5]</b>.<br/>• Setelah menjauh dari monster selama beberapa detik, HP akan pulih duluan, sedangkan MP (Fluks) baru pulih belakangan!'
        }
      ],
      quiz: {
        question: 'Kereta supercepat Maglev dapat melayang sedikit di atas rel tanpa gesekan karena memanfaatkan...',
        options: [
          'Bantalan karet pengisi celah',
          'Gaya tolak-menolak magnet kutub senama yang sangat kuat',
          'Menggosok roda baja ke aspal',
          'Lapisan plastik antigravitasi'
        ],
        answer: 1,
        explain: 'Mantap! Maglev (Magnetic Levitation) memakai gaya tolak-menolak antar elektromagnet superkuat agar kereta melayang di atas rel.',
        rewardExp: 30,
        rewardGold: 30
      }
    },

    mira: {
      barks: [
        'Besi lunak cepat jadi magnet, tapi cepat hilang juga!',
        'Baja susah jadi magnet, tapi awet jadi magnet permanen!',
        'Luka kena Slime Besi? Sini kutambal HP-mu!'
      ],
      canHealHpOnly: true,
      topics: [
        {
          id: 'iron_steel',
          label: 'Besi vs Baja',
          title: 'Perbedaan Magnet Sementara (Besi) & Permanen (Baja)',
          text: 'Kenapa Slime Besi mudah terpengaruh kutubmu? Karena <b>besi lunak</b> punya magnet elementer yang mudah diarahkan menjadi <b>magnet sementara</b>, namun cepat acak kembali. Sebaliknya, <b>baja</b> lebih sulit dibuat menjadi magnet, tetapi jika sudah jadi, sifat kemagnetannya bertahan lama (<b>magnet permanen</b>)!'
        },
        {
          id: 'tactics',
          label: 'Taktik Padang Besi',
          title: 'Mengenal Target Feromagnetik & Non-Magnetis',
          text: 'Di padang ini ada <i>Slime Besi</i> [S] dan <i>Kepiting Nikel</i> [N] yang bersifat <b>Feromagnetik</b> — gunakan kutub berlawanan [Q] untuk menarik & memicu Crit! Sementara <i>Lendir Plastik</i> bersifat <b>Non-Magnetis</b>, jadi langsung tebas saja atau pakai Sengatan Elektromagnet [4]!'
        }
      ],
      quiz: {
        question: 'Mengapa Baja lebih sering dipilih untuk membuat MAGNET PERMANEN dibandingkan Besi lunak?',
        options: [
          'Karena baja tidak ditarik magnet',
          'Karena sifat magnet pada baja bertahan lama dan tidak mudah hilang',
          'Karena baja bisa meleleh oleh air sungai',
          'Karena baja terbuat dari campuran plastik dan kayu'
        ],
        answer: 1,
        explain: 'Benar! Baja sulit dimagnetisasi, tetapi sekali menjadi magnet ia mempertahankan susunan magnet elementernya sangat lama (permanen).',
        rewardExp: 40,
        rewardGold: 30
      }
    },

    reno: {
      barks: [
        'Tembaga BUKAN benda magnetis, tapi konduktor top!',
        'Tambah lilitan & baterai -> Elektromagnet makin kuat!',
        'Butuh P3K HP di Hutan Non-Magnetis? Bicara padaku!'
      ],
      canHealHpOnly: true,
      topics: [
        {
          id: 'copper_myth',
          label: 'Mitos Logam & Tembaga',
          title: 'Tidak Semua Logam Ditarik Magnet!',
          text: 'Banyak siswa mengira semua logam menempel di magnet. Faktanya, <b>Tembaga, Aluminium, dan Emas TIDAK ditarik magnet</b> (non-magnetis)! Di hutan ini, <i>Phantom Tembaga</i> kebal terhadap tarikan magnet, namun kawat tembaganya wajib dipakai melilit inti besi pada <b>Elektromagnet</b> karena daya hantar listriknya sangat baik!'
        },
        {
          id: 'electro_power',
          label: 'Memperkuat Elektromagnet',
          title: '3 Faktor Kekuatan Gaya Elektromagnet',
          text: 'Kelebihan Elektromagnet dibanding magnet biasa:<br/>1. Kekuatannya bisa diperbesar dengan <b>menambah jumlah lilitan kawat</b> &amp; <b>menambah jumlah baterai</b>.<br/>2. Kutub Utara-Selatannya bisa dibalik dengan membalik arah arus.<br/>3. Sifat magnetnya langsung hilang saat sakelar dimatikan!'
        }
      ],
      quiz: {
        question: 'Apa yang terjadi pada paku-paku kecil yang menempel di ujung paku besar Elektromagnet jika baterai dilepas?',
        options: [
          'Paku kecil tetap menempel selamanya',
          'Paku kecil langsung berjatuhan karena sifat magnetnya hilang',
          'Paku besar berubah menjadi tembaga',
          'Kutub magnetnya menjadi semakin kuat'
        ],
        answer: 1,
        explain: 'Tepat sekali! Kemagnetan elektromagnet bersifat sementara dan bergantung pada arus listrik; saat arus diputus, sifat magnetnya langsung hilang.',
        rewardExp: 50,
        rewardGold: 40
      }
    },

    tesla: {
      barks: [
        'Dinamo mengubah energi gerak + magnet menjadi listrik!',
        'Awas! Raja Magnetit membalik kutubnya tiap 7 detik!',
        'Baca bar Boss di atas layar lalu sesuaikan kutub [Q]!'
      ],
      canHealHpOnly: true,
      topics: [
        {
          id: 'dynamo',
          label: 'Prinsip Dinamo & Induksi',
          title: 'Bagaimana Dinamo Menghasilkan Listrik?',
          text: 'Jika magnet digerakkan keluar-masuk atau diputar di dalam kumparan kawat tembaga, muncullah arus listrik! Fenomena inilah yang disebut <b>Induksi Elektromagnetik</b> (ditemukan Michael Faraday), dan menjadi dasar kerja <b>dinamo sepeda</b> serta generator pembangkit listrik!'
        },
        {
          id: 'boss_guide',
          label: 'Strategi Raja Magnetit',
          title: 'Menaklukkan Raja Magnetit Agung',
          text: 'Boss di aula utara memiliki perisai dinamo yang membalik kutubnya antara <b>Utara [N]</b> dan <b>Selatan [S]</b> secara berkala. Jika kutub Boss [N], tekan [Q] ke [S] untuk Crit! Jika dia mau menarikmu terlalu dekat, samakan kutubmu untuk menolaknya. Gunakan Skill [H] untuk Heal HP jika terkena gelombang energi!'
        }
      ],
      quiz: {
        question: 'Alat yang memanfaatkan putaran magnet di dalam kumparan kawat untuk menghasilkan listrik disebut...',
        options: [
          'Kompas jarum',
          'Dinamo / Generator listrik',
          'Isolator plastik',
          'Magnet tapal kuda statis'
        ],
        answer: 1,
        explain: 'Sempurna! Dinamo / generator memanfaatkan gerak relatif antara magnet dan kumparan kawat untuk membangkitkan arus listrik.',
        rewardExp: 65,
        rewardGold: 55
      }
    }
  };

  MC.NPCs = {
    DB: NPC_DIALOGS,
    getDialog(npcId) {
      return NPC_DIALOGS[npcId] || null;
    }
  };
})();
