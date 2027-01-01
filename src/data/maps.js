/* ==========================================================================
   MAGNESIA CHRONICLES — 4 Zona Peta Dunia Pixel, NPC, Portal & Node Bijih
   ========================================================================== */
(function () {
  const MC = (window.MC = window.MC || {});

  const TILE_SIZE = 32;
  const MAP_W = 44;
  const MAP_H = 32;

  // Tile codes:
  // 0: grass, 1: stone_path, 2: water, 3: tree/wall_solid, 4: iron_ground,
  // 5: rock_spire_solid, 6: dark_floor, 7: citadel_wall_solid, 8: rune_floor,
  // 9: plaza_tile, 10: bridge_wood
  function buildGrid(fillCode, fn) {
    const grid = [];
    for (let y = 0; y < MAP_H; y++) {
      const row = [];
      for (let x = 0; x < MAP_W; x++) {
        row.push(fillCode);
      }
      grid.push(row);
    }
    if (fn) fn(grid);
    // Border perimeter walls
    for (let x = 0; x < MAP_W; x++) {
      grid[0][x] = fillCode === 6 ? 7 : 3;
      grid[MAP_H - 1][x] = fillCode === 6 ? 7 : 3;
    }
    for (let y = 0; y < MAP_H; y++) {
      grid[y][0] = fillCode === 6 ? 7 : 3;
      grid[y][MAP_W - 1] = fillCode === 6 ? 7 : 3;
    }
    return grid;
  }

  function rect(grid, x0, y0, w, h, code) {
    for (let y = y0; y < y0 + h; y++) {
      for (let x = x0; x < x0 + w; x++) {
        if (y >= 0 && y < MAP_H && x >= 0 && x < MAP_W) {
          grid[y][x] = code;
        }
      }
    }
  }

  const TOWN_GRID = buildGrid(0, (g) => {
    // Plaza batu tengah
    rect(g, 13, 9, 18, 14, 9);
    // Jalan utama timur, barat, utara, selatan
    rect(g, 20, 1, 4, 30, 1);
    rect(g, 1, 14, 42, 4, 1);
    // Lantai rune di sekitar monumen magnet tengah (21..22, 15..16)
    rect(g, 19, 13, 6, 6, 8);
    // Kolam air warnet di pojok kiri atas & kanan bawah
    rect(g, 4, 4, 7, 5, 2);
    rect(g, 33, 22, 7, 5, 2);
    // Jembatan kayu hias
    rect(g, 6, 9, 3, 2, 10);
    // Pepohonan & batu hias kota
    const trees = [
      [3, 11], [4, 24], [7, 25], [10, 26], [14, 5], [16, 4],
      [27, 4], [30, 6], [35, 6], [38, 10], [38, 19], [28, 26]
    ];
    trees.forEach(([tx, ty]) => (g[ty][tx] = 3));
  });

  const IRON_FIELD_GRID = buildGrid(4, (g) => {
    // Jalan setapak
    rect(g, 2, 14, 40, 3, 1);
    rect(g, 20, 3, 3, 26, 1);
    // Sungai magnet di x=27 dengan jembatan
    rect(g, 27, 1, 2, 30, 2);
    rect(g, 26, 14, 4, 3, 10);
    rect(g, 26, 24, 4, 3, 10);
    // Batu lancip & pepohonan besi
    const rocks = [
      [8, 6], [9, 6], [14, 9], [7, 21], [15, 24], [33, 7],
      [36, 9], [34, 21], [38, 24], [19, 6], [24, 22]
    ];
    rocks.forEach(([rx, ry]) => (g[ry][rx] = 5));
  });

  const NONMAG_FOREST_GRID = buildGrid(0, (g) => {
    rect(g, 2, 14, 40, 3, 1);
    rect(g, 20, 2, 3, 28, 1);
    rect(g, 11, 1, 2, 30, 2);
    rect(g, 10, 14, 4, 3, 10);
    rect(g, 10, 7, 4, 3, 10);
    // Rumpun pohon rimbun
    const trees = [
      [5, 5], [6, 5], [5, 21], [7, 24], [16, 6], [17, 7], [15, 22],
      [26, 6], [29, 8], [32, 5], [35, 9], [28, 21], [33, 24], [38, 22], [37, 6]
    ];
    trees.forEach(([tx, ty]) => (g[ty][tx] = 3));
    rect(g, 18, 2, 7, 4, 8);
  });

  const CITADEL_GRID = buildGrid(6, (g) => {
    rect(g, 18, 18, 8, 12, 8);
    rect(g, 10, 6, 24, 13, 8);
    // Pilar benteng
    const pillars = [
      [12, 9], [12, 15], [31, 9], [31, 15],
      [7, 7], [7, 23], [36, 7], [36, 23]
    ];
    pillars.forEach(([px, py]) => (g[py][px] = 7));
  });

  const MAPS = {
    town: {
      id: 'town',
      name: 'Kota Batu Magnesia',
      subtitle: 'Zona Aman • Pusat Petualang & Bengkel',
      bgm: 'town',
      safeZone: true,
      grid: TOWN_GRID,
      monument: { tx: 21.5, ty: 15.5 },
      npcs: [
        {
          id: 'faraday',
          name: 'Master Faraday',
          title: 'Guru Ilmu Magnet',
          sprite: 'npc_faraday',
          tx: 19,
          ty: 12,
          greeting:
            'Selamat datang di Kota Batu Magnesia! Ingat kunci bertarung di dunia ini: tekan [Q] untuk mengganti kutub Utara [N] dan Selatan [S]. Berlawanan = Tarik & Crit! Sama = Tolak Mundur!'
        },
        {
          id: 'lorentz',
          name: 'Pandai Besi Lorentz',
          title: 'Penempa Bengkel Magnet',
          sprite: 'npc_lorentz',
          tx: 25,
          ty: 12,
          greeting:
            'Ha! Senjata besi biasa belum cukup buat lawan Boss. Kumpulkan Bijih Besi, Kawat Tembaga, & Baterai Volta lalu tempa dengan 3 cara membuat magnet di Bengkel [C]!'
        },
        {
          id: 'lyra',
          name: 'Penjaga Kompas Lyra',
          title: 'Pengintai Medan',
          sprite: 'hero_ranger',
          tx: 25,
          ty: 19,
          greeting:
            'Perhatikan jarum kompas di kanan atas! Medan magnet Bumi membuat jarum menunjuk Utara, tapi dekat Boss Raja Magnetit jarum akan bergetar hebat!'
        },
        {
          id: 'budi',
          name: 'Pak Budi Warnet',
          title: 'Toko Ramuan & Pengamat Teknologi',
          sprite: 'npc_budi',
          tx: 17,
          ty: 19,
          shopItems: [
            'p_hp_small',
            'p_mp_small',
            'p_town_scroll',
            'w_iron_dull',
            'w_coil_basic',
            'w_bow_steel',
            's_stone_nat',
            'a_leather',
            'a_iron_chain',
            'h_miner'
          ],
          greeting:
            'Yo anak warnet! Sedia Ramuan HP, Fluks MP, Batu Pulang, sama perlengkapan awal. Mau bahas gimana magnet dipakai di headset & komputer warnet juga bisa!'
        }
      ],
      portals: [
        {
          tx: 41,
          ty: 15.5,
          targetMap: 'field_iron',
          spawnTx: 3,
          spawnTy: 15.5,
          label: 'Padang Serbuk Besi (Lv 1-4)'
        },
        {
          tx: 21.5,
          ty: 2,
          targetMap: 'citadel_dynamo',
          spawnTx: 22,
          spawnTy: 28,
          label: 'Benteng Dinamo (Lv 9+ Boss)'
        }
      ],
      oreNodes: [],
      spawns: []
    },

    field_iron: {
      id: 'field_iron',
      name: 'Padang Serbuk Besi',
      subtitle: 'Zona Berburu Lv 1-4 • Kaya Bahan Feromagnetik',
      bgm: 'field',
      safeZone: false,
      grid: IRON_FIELD_GRID,
      npcs: [
        {
          id: 'mira',
          name: 'Asisten Lab Mira',
          title: 'Peneliti Lapangan Feromagnetik',
          sprite: 'npc_mira',
          tx: 5,
          ty: 13,
          greeting:
            'Hai petualang! Aku meneliti perbedaan besi lunak & baja di Padang Serbuk Besi ini. Kalau HP-mu berkurang kena Slime Besi, aku juga bisa bantu P3K khusus HP lho!'
        }
      ],
      portals: [
        {
          tx: 2,
          ty: 15.5,
          targetMap: 'town',
          spawnTx: 39,
          spawnTy: 15.5,
          label: 'Kembali ke Kota Magnesia'
        },
        {
          tx: 41,
          ty: 15.5,
          targetMap: 'forest_nonmag',
          spawnTx: 3,
          spawnTy: 15.5,
          label: 'Hutan Non-Magnetis (Lv 5-8)'
        }
      ],
      oreNodes: [
        { tx: 11, ty: 8, dropId: 'm_iron_ore', name: 'Urat Bijih Besi' },
        { tx: 18, ty: 24, dropId: 'm_iron_ore', name: 'Urat Bijih Besi' },
        { tx: 33, ty: 12, dropId: 'm_magnetite', name: 'Batu Magnetit Alam' }
      ],
      spawns: [
        { type: 'slime_iron', tx: 9, ty: 11 },
        { type: 'slime_iron', tx: 13, ty: 19 },
        { type: 'slime_iron', tx: 18, ty: 9 },
        { type: 'slime_iron', tx: 22, ty: 22 },
        { type: 'slime_plastic', tx: 14, ty: 13 },
        { type: 'slime_plastic', tx: 23, ty: 10 },
        { type: 'crab_nickel', tx: 32, ty: 9 },
        { type: 'crab_nickel', tx: 34, ty: 20 },
        { type: 'crab_nickel', tx: 37, ty: 12 },
        { type: 'golem_iron', tx: 36, ty: 25 }
      ]
    },

    forest_nonmag: {
      id: 'forest_nonmag',
      name: 'Hutan Non-Magnetis & Jurang Tembaga',
      subtitle: 'Zona Berburu Lv 5-8 • Kawat Tembaga & Baterai Volta',
      bgm: 'field',
      safeZone: false,
      grid: NONMAG_FOREST_GRID,
      npcs: [
        {
          id: 'reno',
          name: 'Insinyur Reno',
          title: 'Ahli Tembaga & Elektromagnet',
          sprite: 'npc_reno',
          tx: 5,
          ty: 13,
          greeting:
            'Selamat datang di Hutan Non-Magnetis! Awas, Phantom Tembaga itu tidak ketarik magnet lho—tapi kawat tembaganya penting buat rakit Elektromagnet!'
        }
      ],
      portals: [
        {
          tx: 2,
          ty: 15.5,
          targetMap: 'field_iron',
          spawnTx: 39,
          spawnTy: 15.5,
          label: 'Kembali ke Padang Serbuk Besi'
        },
        {
          tx: 21.5,
          ty: 2.5,
          targetMap: 'citadel_dynamo',
          spawnTx: 22,
          spawnTy: 28,
          label: 'Masuk Benteng Dinamo (Boss!)'
        }
      ],
      oreNodes: [
        { tx: 24, ty: 12, dropId: 'm_copper_wire', name: 'Vena Tembaga Murni' },
        { tx: 35, ty: 18, dropId: 'm_cobalt_ore', name: 'Kristal Kobalt' }
      ],
      spawns: [
        { type: 'wisp_wood', tx: 7, ty: 10 },
        { type: 'wisp_wood', tx: 8, ty: 20 },
        { type: 'phantom_copper', tx: 18, ty: 10 },
        { type: 'phantom_copper', tx: 24, ty: 22 },
        { type: 'phantom_copper', tx: 30, ty: 12 },
        { type: 'beetle_cobalt', tx: 34, ty: 11 },
        { type: 'beetle_cobalt', tx: 37, ty: 20 },
        { type: 'bat_spark', tx: 27, ty: 25 },
        { type: 'bat_spark', tx: 32, ty: 26 },
        { type: 'bat_spark', tx: 22, ty: 6 }
      ]
    },

    citadel_dynamo: {
      id: 'citadel_dynamo',
      name: 'Benteng Dinamo & Tahta Magnetit',
      subtitle: 'Dungeon Lv 9-12 • Sarang Raja Magnetit Agung',
      bgm: 'boss',
      safeZone: false,
      grid: CITADEL_GRID,
      npcs: [
        {
          id: 'tesla',
          name: 'Komandan Tesla',
          title: 'Pengawal Gerbang Dinamo',
          sprite: 'npc_tesla',
          tx: 20,
          ty: 26,
          greeting:
            'Di depan sana bersemayam Raja Magnetit Agung dengan perisai dinamo raksasanya! Yuk diskusi strategi & prinsip dinamo sebelum kamu maju!'
        }
      ],
      portals: [
        {
          tx: 22,
          ty: 29.5,
          targetMap: 'forest_nonmag',
          spawnTx: 21.5,
          spawnTy: 5,
          label: 'Keluar ke Hutan Non-Magnetis'
        },
        {
          tx: 17,
          ty: 29.5,
          targetMap: 'town',
          spawnTx: 21.5,
          spawnTy: 5,
          label: 'Portal Darurat ke Kota Magnesia'
        }
      ],
      oreNodes: [
        { tx: 9, ty: 24, dropId: 'm_volta_battery', name: 'Generator Volta Tua' },
        { tx: 34, ty: 24, dropId: 'm_cobalt_ore', name: 'Bongkahan Kobalt' }
      ],
      spawns: [
        { type: 'knight_cobalt', tx: 15, ty: 20 },
        { type: 'knight_cobalt', tx: 29, ty: 20 },
        { type: 'drone_coil', tx: 15, ty: 13 },
        { type: 'drone_coil', tx: 29, ty: 13 },
        { type: 'boss_magnetite', tx: 22, ty: 10 }
      ]
    }
  };

  MC.Maps = {
    TILE_SIZE: TILE_SIZE,
    W: MAP_W,
    H: MAP_H,
    DB: MAPS,
    isSolidTile(code) {
      return code === 2 || code === 3 || code === 5 || code === 7;
    },
    get(id) {
      return MAPS[id] || MAPS.town;
    }
  };
})();
