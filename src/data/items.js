/* ==========================================================================
   MAGNESIA CHRONICLES — Database Item, Senjata, Zirah & Material IPAS
   ========================================================================== */
(function () {
  const MC = (window.MC = window.MC || {});

  const ITEMS = {
    // -------------------- WEAPONS --------------------
    w_iron_dull: {
      id: 'w_iron_dull',
      name: 'Pedang Besi Tumpul',
      type: 'weapon',
      slot: 'weapon',
      icon: 'sword_iron',
      rarity: 'common',
      atk: 8,
      tesla: 4,
      crit: 5,
      price: 40,
      desc: 'Besi biasa belum bermagnet. Bisa digosok di Bengkel agar menjadi magnet!'
    },
    w_coil_basic: {
      id: 'w_coil_basic',
      name: 'Tongkat Kumparan Dasar',
      type: 'weapon',
      slot: 'weapon',
      icon: 'staff_coil',
      rarity: 'common',
      atk: 6,
      tesla: 10,
      crit: 6,
      price: 45,
      desc: 'Tongkat kayu berujung cincin ferit yang mengalirkan medan fluks awal.'
    },
    w_bow_steel: {
      id: 'w_bow_steel',
      name: 'Busur Baja Peluncur',
      type: 'weapon',
      slot: 'weapon',
      icon: 'bow_steel',
      rarity: 'common',
      atk: 7,
      tesla: 7,
      crit: 10,
      price: 45,
      desc: 'Busur baja penembak paku logam jarak jauh.'
    },
    w_sword_rubbed: {
      id: 'w_sword_rubbed',
      name: 'Pedang Magnet Gosok',
      type: 'weapon',
      slot: 'weapon',
      icon: 'sword_rub',
      rarity: 'uncommon',
      atk: 17,
      tesla: 14,
      crit: 10,
      method: 'Gosok',
      price: 160,
      desc: 'Ditempa dengan menggosok batang besi searah memakai batu magnet alam!'
    },
    w_spear_induct: {
      id: 'w_spear_induct',
      name: 'Tombak Baja Induksi',
      type: 'weapon',
      slot: 'weapon',
      icon: 'spear_induct',
      rarity: 'rare',
      atk: 26,
      tesla: 22,
      crit: 14,
      method: 'Induksi',
      price: 320,
      desc: 'Baja bersifat magnet permanen kuat hasil induksi dekat magnet induk.'
    },
    w_bow_flux: {
      id: 'w_bow_flux',
      name: 'Busur Fluks Induksi',
      type: 'weapon',
      slot: 'weapon',
      icon: 'bow_flux',
      rarity: 'rare',
      atk: 24,
      tesla: 24,
      crit: 20,
      method: 'Induksi',
      price: 340,
      desc: 'Melontarkan anak panah terinduksi yang mengejar target feromagnetik.'
    },
    w_staff_electro: {
      id: 'w_staff_electro',
      name: 'Tongkat Elektromagnet',
      type: 'weapon',
      slot: 'weapon',
      icon: 'staff_electro',
      rarity: 'epic',
      atk: 34,
      tesla: 38,
      crit: 16,
      coils: 10,
      method: 'Elektromagnet',
      price: 620,
      desc: 'Lilitan kawat tembaga + baterai Volta! Medan magnet bisa diatur kuatnya.'
    },
    w_sword_dynamo: {
      id: 'w_sword_dynamo',
      name: 'Pedang Dinamo Agung',
      type: 'weapon',
      slot: 'weapon',
      icon: 'weapon_dynamo',
      rarity: 'mythic',
      atk: 54,
      tesla: 52,
      crit: 24,
      coils: 20,
      method: 'Elektromagnet',
      price: 1400,
      desc: 'Senjata legendaris warnet! Menggabungkan inti kobalt & 20 lilitan tembaga.'
    },

    // -------------------- SHIELDS / CORES --------------------
    s_stone_nat: {
      id: 's_stone_nat',
      name: 'Batu Magnet Alam',
      type: 'shield',
      slot: 'shield',
      icon: 'stone_magnetite',
      rarity: 'common',
      def: 5,
      tesla: 6,
      price: 65,
      desc: 'Batuan magnetit alami dari daerah Magnesia yang menjaga keseimbangan kutub.'
    },
    s_shield_induct: {
      id: 's_shield_induct',
      name: 'Perisai Kutub Induksi',
      type: 'shield',
      slot: 'shield',
      icon: 'shield_mag',
      rarity: 'rare',
      def: 15,
      tesla: 14,
      hp: 35,
      method: 'Induksi',
      price: 290,
      desc: 'Memantulkan serangan lawan dengan gaya tolak-menolak medan magnet.'
    },
    s_core_ferrite: {
      id: 's_core_ferrite',
      name: 'Inti Ferit Elektromagnet',
      type: 'shield',
      slot: 'shield',
      icon: 'core_ferrite',
      rarity: 'epic',
      def: 22,
      tesla: 28,
      mp: 30,
      method: 'Elektromagnet',
      price: 580,
      desc: 'Inti besi lunak yang mudah kehilangan dan menerima kemagnetan seketika.'
    },

    // -------------------- ARMOR / HELM / CHARM --------------------
    a_leather: {
      id: 'a_leather',
      name: 'Zirah Kulit Petualang',
      type: 'armor',
      slot: 'armor',
      icon: 'armor',
      rarity: 'common',
      def: 5,
      hp: 20,
      price: 60,
      desc: 'Zirah ringan anti-magnet agar tidak ikut tertarik pusaran boss.'
    },
    a_iron_chain: {
      id: 'a_iron_chain',
      name: 'Zirah Rantai Besi',
      type: 'armor',
      slot: 'armor',
      icon: 'armor',
      rarity: 'uncommon',
      def: 12,
      hp: 50,
      tesla: 6,
      price: 190,
      desc: 'Anyaman rantai besi kokoh penahan serangan monster padang.'
    },
    a_cobalt_plate: {
      id: 'a_cobalt_plate',
      name: 'Zirah Baja Kobalt',
      type: 'armor',
      slot: 'armor',
      icon: 'armor',
      rarity: 'epic',
      def: 24,
      hp: 110,
      tesla: 16,
      price: 650,
      desc: 'Dibuat dari logam kobalt feromagnetik murni dengan daya tahan ekstrem.'
    },
    h_miner: {
      id: 'h_miner',
      name: 'Helm Penambang Magnesia',
      type: 'helm',
      slot: 'helm',
      icon: 'helm_miner',
      rarity: 'uncommon',
      def: 7,
      hp: 25,
      mp: 15,
      price: 140,
      desc: 'Helm tembaga dengan lampu fluks untuk menjelajahi gua bijih.'
    },
    h_crown_mag: {
      id: 'h_crown_mag',
      name: 'Mahkota Raja Magnetit',
      type: 'helm',
      slot: 'helm',
      icon: 'helm_crown',
      rarity: 'mythic',
      def: 18,
      tesla: 25,
      hp: 90,
      mp: 40,
      price: 1200,
      desc: 'Drop langka Raja Magnetit Agung! Memancarkan aura Utara & Selatan sekaligus.'
    },
    c_compass: {
      id: 'c_compass',
      name: 'Jimat Kompas Emas',
      type: 'charm',
      slot: 'charm',
      icon: 'charm_compass',
      rarity: 'rare',
      tesla: 14,
      crit: 10,
      mp: 20,
      price: 250,
      desc: 'Jarum kompasnya beresonansi dengan medan magnet Bumi & menambah Crit!'
    },

    // -------------------- CONSUMABLES --------------------
    p_hp_small: {
      id: 'p_hp_small',
      name: 'Ramuan Merah HP',
      type: 'consumable',
      icon: 'hp_pot',
      rarity: 'common',
      healHp: 75,
      price: 20,
      desc: 'Memulihkan +75 HP seketika saat berburu monster.'
    },
    p_mp_small: {
      id: 'p_mp_small',
      name: 'Ramuan Biru Fluks',
      type: 'consumable',
      icon: 'mp_pot',
      rarity: 'common',
      healMp: 50,
      price: 22,
      desc: 'Mengisi +50 Energi Fluks (MP) untuk skill magnetik.'
    },
    p_town_scroll: {
      id: 'p_town_scroll',
      name: 'Batu Pulang Kota',
      type: 'consumable',
      icon: 'town_scroll',
      rarity: 'uncommon',
      teleportTown: true,
      price: 35,
      desc: 'Teleportasi seketika ke Monumen Magnet di Kota Batu Magnesia.'
    },

    // -------------------- IPAS CRAFTING MATERIALS --------------------
    m_iron_ore: {
      id: 'm_iron_ore',
      name: 'Bijih Besi',
      type: 'material',
      matClass: 'Feromagnetik',
      icon: 'ore_iron',
      rarity: 'common',
      price: 14,
      desc: 'Benda FEROMAGNETIK: ditarik kuat oleh magnet. Bahan inti besi & metode gosok.'
    },
    m_nickel_shard: {
      id: 'm_nickel_shard',
      name: 'Serpihan Nikel',
      type: 'material',
      matClass: 'Feromagnetik',
      icon: 'ore_iron',
      rarity: 'uncommon',
      price: 24,
      desc: 'Benda FEROMAGNETIK: logam tahan karat yang dapat ditarik kuat oleh magnet.'
    },
    m_cobalt_ore: {
      id: 'm_cobalt_ore',
      name: 'Bijih Kobalt',
      type: 'material',
      matClass: 'Feromagnetik',
      icon: 'ore_cobalt',
      rarity: 'rare',
      price: 45,
      desc: 'Benda FEROMAGNETIK kuat! Cocok untuk membuat magnet permanen baja/kobalt.'
    },
    m_copper_wire: {
      id: 'm_copper_wire',
      name: 'Kawat Tembaga',
      type: 'material',
      matClass: 'Non-Magnetis (Konduktor)',
      icon: 'wire_copper',
      rarity: 'uncommon',
      price: 28,
      desc: 'NON-MAGNETIS (tidak ditarik magnet), tetapi konduktor listrik utama lilitan elektromagnet!'
    },
    m_volta_battery: {
      id: 'm_volta_battery',
      name: 'Baterai Volta',
      type: 'material',
      matClass: 'Sumber Arus DC',
      icon: 'battery_volta',
      rarity: 'rare',
      price: 48,
      desc: 'Sumber arus listrik searah untuk mengaktifkan senjata Elektromagnet.'
    },
    m_magnetite: {
      id: 'm_magnetite',
      name: 'Batu Magnetit Alam',
      type: 'material',
      matClass: 'Magnet Alami',
      icon: 'stone_magnetite',
      rarity: 'rare',
      price: 55,
      desc: 'Magnet alami yang ditemukan di alam. Digunakan untuk menggosok & menginduksi besi.'
    },
    m_plastic_scrap: {
      id: 'm_plastic_scrap',
      name: 'Serat Polimer & Kayu',
      type: 'material',
      matClass: 'Non-Magnetis (Isolator)',
      icon: 'scrap_plastic',
      rarity: 'common',
      price: 12,
      desc: 'Benda NON-MAGNETIS: tidak ditarik oleh magnet sama sekali. Berguna sebagai pegangan isolator.'
    }
  };

  const CLASSES = {
    knight: {
      id: 'knight',
      name: 'Ksatria Ferrum',
      shortName: 'Ksatria',
      defaultPole: 'N',
      desc: 'HP tebal & tebasan jarak dekat kuat. Bonus daya tarik magnet.',
      baseHp: 135,
      baseMp: 55,
      str: 9,
      mag: 5,
      vit: 8,
      agi: 5,
      starterWeapon: 'w_iron_dull',
      starterArmor: 'a_leather'
    },
    mage: {
      id: 'mage',
      name: 'Penyihir Fluks',
      shortName: 'Penyihir',
      defaultPole: 'S',
      desc: 'Ahli medan magnet & elektromagnet jarak jauh dengan Fluks melimpah.',
      baseHp: 95,
      baseMp: 90,
      str: 4,
      mag: 10,
      vit: 5,
      agi: 6,
      starterWeapon: 'w_coil_basic',
      starterArmor: 'a_leather'
    },
    ranger: {
      id: 'ranger',
      name: 'Pemburu Kompas',
      shortName: 'Pemburu',
      defaultPole: 'N',
      desc: 'Lincah, Critical tinggi, dan tembakan presisi terpandu kompas.',
      baseHp: 110,
      baseMp: 70,
      str: 6,
      mag: 7,
      vit: 6,
      agi: 9,
      starterWeapon: 'w_bow_steel',
      starterArmor: 'a_leather'
    }
  };

  MC.Items = {
    DB: ITEMS,
    CLASSES: CLASSES,
    get(id) {
      return ITEMS[id] || null;
    },
    createCustomWeapon(templateId, customName, extraTesla, extraAtk, coils, batteries) {
      const base = ITEMS[templateId];
      if (!base) return null;
      return Object.assign({}, base, {
        uid: 'cw_' + Date.now() + '_' + Math.floor(Math.random() * 999),
        name: customName || base.name,
        atk: base.atk + (extraAtk || 0),
        tesla: base.tesla + (extraTesla || 0),
        coils: coils || base.coils || 0,
        batteries: batteries || 0,
        crafted: true
      });
    }
  };
})();
