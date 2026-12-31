/* ==========================================================================
   MAGNESIA CHRONICLES — Quest Warnet, Ensiklopedia Kodex IPAS & Kuis
   ========================================================================== */
(function () {
  const MC = (window.MC = window.MC || {});

  const QUESTS = [
    {
      id: 'q1_intro_poles',
      giver: 'faraday',
      title: 'Hukum Dua Kutub Magnesia',
      desc: 'Kalahkan 4 Slime Besi di Padang Serbuk Besi menggunakan pergantian kutub [Q]!',
      type: 'kill',
      target: 'slime_iron',
      required: 4,
      rewardExp: 90,
      rewardGold: 80,
      rewardItem: 'p_hp_small',
      rewardCount: 3,
      ipasTip: 'Kutub tidak senama (N & S) tarik-menarik (Bonus Crit!), kutub senama tolak-menolak!'
    },
    {
      id: 'q2_non_magnetic',
      giver: 'lyra',
      title: 'Uji Benda Non-Magnetis',
      desc: 'Buktikan bahwa Plastik tidak mempan tarikan magnet! Kalahkan 4 Lendir Plastik & kumpulkan 3 Serat Polimer.',
      type: 'kill',
      target: 'slime_plastic',
      required: 4,
      rewardExp: 130,
      rewardGold: 110,
      rewardItem: 'c_compass',
      rewardCount: 1,
      ipasTip: 'Benda non-magnetis seperti plastik, kayu, dan kaca tidak dapat ditarik oleh magnet.'
    },
    {
      id: 'q3_make_rub',
      giver: 'lorentz',
      title: 'Tempa Magnet Cara Gosok',
      desc: 'Kumpulkan 4 Bijih Besi & 1 Batu Magnetit Alam, lalu buat senjata dengan Metode Gosok di Bengkel [C]!',
      type: 'craft_method',
      target: 'Gosok',
      required: 1,
      rewardExp: 180,
      rewardGold: 150,
      rewardItem: 'p_town_scroll',
      rewardCount: 2,
      ipasTip: 'Menggosok besi searah dengan magnet membuat magnet elementer besi berbaris teratur!'
    },
    {
      id: 'q4_copper_conductor',
      giver: 'faraday',
      title: 'Misteri Tembaga di Hutan',
      desc: 'Jelajahi Hutan Non-Magnetis di sebelah timur Padang Besi. Kalahkan 5 Phantom Tembaga untuk mendapatkan Kawat Tembaga!',
      type: 'kill',
      target: 'phantom_copper',
      required: 5,
      rewardExp: 260,
      rewardGold: 200,
      rewardItem: 'm_volta_battery',
      rewardCount: 2,
      ipasTip: 'Tembaga tidak ditarik magnet, tetapi sangat penting sebagai kawat penghantar arus pada Elektromagnet!'
    },
    {
      id: 'q5_electromagnet',
      giver: 'lorentz',
      title: 'Rakit Senjata Elektromagnet!',
      desc: 'Kumpulkan Kawat Tembaga & Baterai Volta, lalu rakit senjata dengan Metode Elektromagnet di Bengkel [C]!',
      type: 'craft_method',
      target: 'Elektromagnet',
      required: 1,
      rewardExp: 350,
      rewardGold: 280,
      rewardItem: 'p_mp_small',
      rewardCount: 4,
      ipasTip: 'Semakin banyak lilitan kawat & baterai pada elektromagnet, semakin besar gaya magnetnya!'
    },
    {
      id: 'q6_boss_magnetite',
      giver: 'faraday',
      title: 'Tumbangkan Raja Magnetit Agung',
      desc: 'Masuki Benteng Dinamo di utara Hutan Non-Magnetis dan kalahkan Boss Raja Magnetit Agung!',
      type: 'kill',
      target: 'boss_magnetite',
      required: 1,
      rewardExp: 800,
      rewardGold: 600,
      rewardItem: 'w_sword_dynamo',
      rewardCount: 1,
      ipasTip: 'Selamat! Kamu telah menguasai seluruh konsep gaya magnet, kutub, bahan, dan elektromagnet!'
    }
  ];

  const IPAS_LESSONS = [
    {
      id: 'lesson_poles',
      title: '1. Kutub Magnet & Sifat Tarik-Tolak',
      badge: 'Konsep Dasar',
      summary:
        'Setiap magnet selalu memiliki dua kutub: Utara (North / N) dan Selatan (South / S). Jika kutub berbeda didekatkan (N + S), keduanya TARIK-MENARIK. Jika kutub sama didekatkan (N + N atau S + S), keduanya TOLAK-MENOLAK.',
      gameLink:
        'Di game: Tekan [Q] untuk ubah kutubmu! Lawan kutub berbeda -> Tarik + Crit 1.5x! Lawan kutub sama -> Terpental mundur (aman dari serangan jarak dekat)!'
    },
    {
      id: 'lesson_materials',
      title: '2. Benda Magnetis vs Non-Magnetis',
      badge: 'Klasifikasi Bahan',
      summary:
        'Benda Magnetis (Feromagnetik) ditarik kuat oleh magnet: Besi, Baja, Nikel, dan Kobalt. Benda Non-Magnetis tidak ditarik magnet: Kayu, Plastik, Kaca, Kertas, Emas, dan Tembaga.',
      gameLink:
        'Di game: Skill [2] Gelombang Polaritas & [3] Medan Fluks sangat efektif pada Slime Besi, Kepiting Nikel, & Kumbang Kobalt, tapi Lendir Plastik & Phantom Tembaga kebal tarikan!'
    },
    {
      id: 'lesson_field',
      title: '3. Medan Magnet & Kompas Bumi',
      badge: 'Medan & Sifat',
      summary:
        'Daerah di sekitar magnet yang masih dipengaruhi gaya magnet disebut Medan Magnet (digambarkan dengan garis gaya magnet dari Utara ke Selatan). Gaya magnet terkuat berada di ujung kutub dan mampu menembus penghalang tipis seperti kertas/plastik.',
      gameLink:
        'Di game: Aktifkan Skill [3] Medan Fluks untuk melihat garis gaya magnet menarik semua koin & drop di sekitarmu, dan perhatikan jarum Kompas di kanan atas!'
    },
    {
      id: 'lesson_making',
      title: '4. Tiga Cara Membuat Magnet',
      badge: 'Praktik Bengkel',
      summary:
        '(1) GOSOK: menggosok besi/baja dengan magnet permanen SEARAH berulang-ulang. (2) INDUKSI: mendekatkan besi/baja ke magnet kuat tanpa menyentuh. (3) ELEKTROMAGNET: melilitkan kawat tembaga berarus listrik pada inti besi.',
      gameLink:
        'Di game: Buka Bengkel Magnet [C]! Kamu bisa mempraktikkan langsung cara Gosok searah, Induksi, dan merakit Elektromagnet dengan variasi lilitan & baterai!'
    },
    {
      id: 'lesson_daily',
      title: '5. Manfaat Magnet di Kehidupan Sehari-hari',
      badge: 'Penerapan',
      summary:
        'Magnet dipakai pada kompas penunjuk arah, pintu kulkas, dinamo sepeda, speaker, bel listrik, kereta cepat Maglev (tolak-menolak magnet superkuat), hingga alat pengangkat besi tua di pelabuhan.',
      gameLink:
        'Di game: Benteng Dinamo & Raja Magnetit Agung memanfaatkan prinsip dinamo dan elektromagnet raksasa!'
    }
  ];

  const QUIZ_BANK = [
    {
      q: 'Jika kutub Utara [N] magnet didekatkan dengan kutub Utara [N] magnet lain, yang terjadi adalah...',
      options: ['Tarik-menarik kuat', 'Tolak-menolak', 'Menjadi listrik', 'Hilang sifat magnetnya'],
      answer: 1,
      explain: 'Kutub senama (N dengan N atau S dengan S) selalu saling tolak-menolak.'
    },
    {
      q: 'Manakah kelompok benda yang seluruhnya bersifat FEROMAGNETIK (ditarik kuat magnet)?',
      options: ['Besi, Kayu, Nikel', 'Baja, Tembaga, Plastik', 'Besi, Nikel, Kobalt', 'Kaca, Emas, Aluminium'],
      answer: 2,
      explain: 'Besi, baja, nikel, dan kobalt merupakan bahan feromagnetik.'
    },
    {
      q: 'Mengapa Tembaga sering dipakai membuat Elektromagnet walaupun tidak ditarik magnet?',
      options: [
        'Karena tembaga adalah magnet alami',
        'Karena tembaga konduktor listrik yang sangat baik untuk lilitan',
        'Karena tembaga bisa digosok menjadi magnet',
        'Karena tembaga lebih berat dari besi'
      ],
      answer: 1,
      explain: 'Tembaga adalah benda non-magnetis tetapi konduktor listrik ulung untuk kumparan elektromagnet.'
    },
    {
      q: 'Cara yang BENAR membuat magnet dengan metode menggosok adalah...',
      options: [
        'Menggosokkan magnet bolak-balik maju mundur',
        'Menggosokkan magnet secara searah berulang-ulang',
        'Membakar batang besi dengan api',
        'Merendam besi bersama plastik'
      ],
      answer: 1,
      explain: 'Gosokan harus SEARAH agar magnet-magnet elementer di dalam besi tersusun sejajar.'
    },
    {
      q: 'Bagaimana cara memperbesar kekuatan gaya tarik Elektromagnet?',
      options: [
        'Mengurangi jumlah lilitan kawat',
        'Mengganti inti besi dengan plastik',
        'Menambah jumlah lilitan kawat & jumlah baterai',
        'Memutus aliran listriknya'
      ],
      answer: 2,
      explain: 'Makin banyak lilitan kawat dan makin besar arus listrik (baterai), medan elektromagnet makin kuat!'
    },
    {
      q: 'Bagian magnet yang memiliki gaya tarik paling kuat adalah...',
      options: ['Bagian tengah magnet', 'Kedua ujung kutub magnet', 'Sisi luar bungkusan magnet', 'Semua bagian sama lemahnya'],
      answer: 1,
      explain: 'Garis gaya magnet paling rapat berada di kedua ujung kutub Utara dan Selatan.'
    }
  ];

  MC.Quests = {
    LIST: QUESTS,
    LESSONS: IPAS_LESSONS,
    QUIZ: QUIZ_BANK,
    get(id) {
      return QUESTS.find((q) => q.id === id) || null;
    }
  };
})();
