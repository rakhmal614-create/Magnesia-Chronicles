/* ==========================================================================
   MAGNESIA CHRONICLES — Database Monster, Polaritas & Bestiary IPAS
   ========================================================================== */
(function () {
  const MC = (window.MC = window.MC || {});

  const MONSTERS = {
    slime_iron: {
      id: 'slime_iron',
      name: 'Slime Besi',
      sprite: 'slime_iron',
      level: 1,
      hp: 55,
      atk: 7,
      def: 2,
      speed: 58,
      exp: 24,
      gold: [8, 16],
      materialType: 'Feromagnetik',
      isMagnetic: true,
      polarity: 'S',
      size: 32,
      aggroRange: 170,
      drops: [
        { id: 'm_iron_ore', chance: 0.72 },
        { id: 'p_hp_small', chance: 0.25 },
        { id: 'm_magnetite', chance: 0.14 }
      ],
      ipasFact:
        'Slime Besi tersusun dari serbuk besi (Fe). Besi adalah benda FEROMAGNETIK yang ditarik sangat kuat oleh magnet dan mudah dijadikan magnet sementara dengan cara digosok!'
    },
    crab_nickel: {
      id: 'crab_nickel',
      name: 'Kepiting Nikel',
      sprite: 'crab_nickel',
      level: 2,
      hp: 85,
      atk: 11,
      def: 4,
      speed: 72,
      exp: 38,
      gold: [12, 22],
      materialType: 'Feromagnetik',
      isMagnetic: true,
      polarity: 'N',
      size: 34,
      aggroRange: 190,
      drops: [
        { id: 'm_nickel_shard', chance: 0.68 },
        { id: 'm_iron_ore', chance: 0.4 },
        { id: 'm_magnetite', chance: 0.18 }
      ],
      ipasFact:
        'Cangkang Kepiting Nikel mengandung logam Nikel (Ni). Selain besi dan baja, nikel serta kobalt merupakan contoh utama benda FEROMAGNETIK.'
    },
    slime_plastic: {
      id: 'slime_plastic',
      name: 'Lendir Plastik',
      sprite: 'slime_plastic',
      level: 2,
      hp: 70,
      atk: 9,
      def: 3,
      speed: 62,
      exp: 32,
      gold: [10, 19],
      materialType: 'Non-Magnetis',
      isMagnetic: false,
      polarity: 'NONE',
      size: 32,
      aggroRange: 165,
      drops: [
        { id: 'm_plastic_scrap', chance: 0.75 },
        { id: 'p_mp_small', chance: 0.25 }
      ],
      ipasFact:
        'Plastik termasuk benda NON-MAGNETIS (diamagnetik/isolator). Gaya magnet dapat menembus plastik tipis, tetapi plastik sendiri TIDAK dapat ditarik oleh magnet!'
    },
    golem_iron: {
      id: 'golem_iron',
      name: 'Golem Besi Tua',
      sprite: 'golem_iron',
      level: 4,
      hp: 260,
      atk: 19,
      def: 8,
      speed: 52,
      exp: 115,
      gold: [45, 75],
      materialType: 'Feromagnetik',
      isMagnetic: true,
      polarity: 'N',
      isMiniBoss: true,
      size: 46,
      aggroRange: 230,
      drops: [
        { id: 'm_iron_ore', chance: 1.0 },
        { id: 'm_magnetite', chance: 0.85 },
        { id: 'a_iron_chain', chance: 0.3 }
      ],
      ipasFact:
        'Golem Besi bermassa besar punya kutub Utara [N] di tubuhnya. Jika diserang kutub Selatan [S], gaya tarik-menarik membuatnya terguncang (Crit!). Jika sama [N], ia terpental!'
    },
    wisp_wood: {
      id: 'wisp_wood',
      name: 'Roh Kayu Rimba',
      sprite: 'wisp_wood',
      level: 5,
      hp: 135,
      atk: 17,
      def: 4,
      speed: 90,
      exp: 62,
      gold: [22, 36],
      materialType: 'Non-Magnetis',
      isMagnetic: false,
      polarity: 'NONE',
      size: 32,
      aggroRange: 210,
      drops: [
        { id: 'm_plastic_scrap', chance: 0.65 },
        { id: 'p_hp_small', chance: 0.3 },
        { id: 'c_compass', chance: 0.08 }
      ],
      ipasFact:
        'Kayu adalah benda NON-MAGNETIS. Skill tarikan kutub tidak mempan menarik Roh Kayu — gunakan tebasan langsung atau Sengatan Elektromagnet!'
    },
    phantom_copper: {
      id: 'phantom_copper',
      name: 'Phantom Tembaga',
      sprite: 'phantom_copper',
      level: 6,
      hp: 165,
      atk: 21,
      def: 5,
      speed: 86,
      exp: 78,
      gold: [28, 45],
      materialType: 'Non-Magnetis (Konduktor)',
      isMagnetic: false,
      polarity: 'NONE',
      size: 34,
      aggroRange: 220,
      drops: [
        { id: 'm_copper_wire', chance: 0.8 },
        { id: 'p_mp_small', chance: 0.3 }
      ],
      ipasFact:
        'FAKTA PENTING IPAS: Tembaga (Cu) adalah logam yang TIDAK ditarik magnet (non-magnetis/diamagnetik), NAMUN menjadi konduktor terbaik untuk kawat lilitan Elektromagnet!'
    },
    beetle_cobalt: {
      id: 'beetle_cobalt',
      name: 'Kumbang Kobalt',
      sprite: 'beetle_cobalt',
      level: 6,
      hp: 195,
      atk: 23,
      def: 9,
      speed: 78,
      exp: 88,
      gold: [30, 50],
      materialType: 'Feromagnetik',
      isMagnetic: true,
      polarity: 'S',
      size: 36,
      aggroRange: 210,
      drops: [
        { id: 'm_cobalt_ore', chance: 0.72 },
        { id: 'm_magnetite', chance: 0.35 }
      ],
      ipasFact:
        'Kobalt (Co) adalah salah satu dari 3 logam Feromagnetik utama bersama Besi dan Nikel. Paduan kobalt sering dipakai untuk membuat magnet permanen super kuat.'
    },
    bat_spark: {
      id: 'bat_spark',
      name: 'Kelelawar Petir Volta',
      sprite: 'bat_spark',
      level: 7,
      hp: 180,
      atk: 25,
      def: 6,
      speed: 105,
      exp: 95,
      gold: [32, 54],
      materialType: 'Elektromagnet',
      isMagnetic: true,
      polarity: 'N',
      size: 34,
      aggroRange: 240,
      drops: [
        { id: 'm_volta_battery', chance: 0.72 },
        { id: 'p_mp_small', chance: 0.4 }
      ],
      ipasFact:
        'Arus listrik yang mengalir pada kawat dapat menimbulkan medan magnet di sekitarnya (percobaan Oersted). Baterai Volta adalah nyawa bagi senjata Elektromagnet!'
    },
    knight_cobalt: {
      id: 'knight_cobalt',
      name: 'Ksatria Kobalt',
      sprite: 'knight_cobalt',
      level: 9,
      hp: 340,
      atk: 34,
      def: 13,
      speed: 82,
      exp: 165,
      gold: [60, 95],
      materialType: 'Feromagnetik',
      isMagnetic: true,
      polarity: 'S',
      size: 38,
      aggroRange: 240,
      drops: [
        { id: 'm_cobalt_ore', chance: 0.8 },
        { id: 'm_volta_battery', chance: 0.45 },
        { id: 'h_miner', chance: 0.15 }
      ],
      ipasFact:
        'Zirah Ksatria Kobalt bermuatan magnet induksi Selatan [S]. Manfaatkan prinsip gaya magnet terkuat di ujung kutub untuk melumpuhkannya!'
    },
    drone_coil: {
      id: 'drone_coil',
      name: 'Drone Kumparan',
      sprite: 'drone_coil',
      level: 10,
      hp: 310,
      atk: 36,
      def: 10,
      speed: 96,
      exp: 175,
      gold: [65, 105],
      materialType: 'Elektromagnet',
      isMagnetic: true,
      polarity: 'N',
      alternatesPolarity: true,
      size: 36,
      aggroRange: 250,
      drops: [
        { id: 'm_copper_wire', chance: 0.75 },
        { id: 'm_volta_battery', chance: 0.65 },
        { id: 's_core_ferrite', chance: 0.12 }
      ],
      ipasFact:
        'Keunggulan Elektromagnet adalah kutub Utara-Selatannya dapat dibalik dengan membalik arah arus listrik, dan kemagnetannya hilang saat listrik dimatikan!'
    },
    boss_magnetite: {
      id: 'boss_magnetite',
      name: 'Raja Magnetit Agung',
      sprite: 'boss_magnetite',
      level: 12,
      hp: 1600,
      atk: 46,
      def: 16,
      speed: 74,
      exp: 900,
      gold: [350, 500],
      materialType: 'Feromagnetik + Dinamo',
      isMagnetic: true,
      polarity: 'N',
      alternatesPolarity: true,
      isBoss: true,
      size: 64,
      aggroRange: 340,
      drops: [
        { id: 'w_sword_dynamo', chance: 0.6 },
        { id: 'h_crown_mag', chance: 0.7 },
        { id: 'm_cobalt_ore', chance: 1.0 },
        { id: 'm_volta_battery', chance: 1.0 }
      ],
      ipasFact:
        'Raja Magnetit Agung menggabungkan batu magnet alam dan dinamo listrik raksasa! Setiap 7 detik ia membalik kutub perisainya — selalu baca polaritas [N]/[S] di atas bar Boss!'
    }
  };

  MC.Monsters = {
    DB: MONSTERS,
    get(id) {
      return MONSTERS[id] || null;
    }
  };
})();
