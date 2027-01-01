/* ==========================================================================
   MAGNESIA CHRONICLES — 16-bit Pixel Sprite Matrix Compiler & Cache
   Menghasilkan seluruh sprite karakter, monster, senjata, NPC, dan ikon UI
   dari matriks piksel tajam (tanpa blur).
   ========================================================================== */
(function () {
  const MC = (window.MC = window.MC || {});

  const canvasCache = new Map();
  const dataUrlCache = new Map();

  function compileMatrix(key, rows, palette, scale) {
    const s = scale || 2;
    const cacheKey = key + '@' + s;
    if (canvasCache.has(cacheKey)) return canvasCache.get(cacheKey);

    const h = rows.length;
    const w = rows[0] ? rows[0].length : 16;
    const c = document.createElement('canvas');
    c.width = w * s;
    c.height = h * s;
    const ctx = c.getContext('2d');
    ctx.imageSmoothingEnabled = false;

    for (let y = 0; y < h; y++) {
      const row = rows[y];
      for (let x = 0; x < row.length; x++) {
        const ch = row[x];
        if (ch === '.' || ch === ' ') continue;
        const color = palette[ch];
        if (!color) continue;
        ctx.fillStyle = color;
        ctx.fillRect(x * s, y * s, s, s);
      }
    }

    canvasCache.set(cacheKey, c);
    return c;
  }

  function getDataUrl(key, rows, palette, scale) {
    const s = scale || 2;
    const cacheKey = key + '@' + s;
    if (dataUrlCache.has(cacheKey)) return dataUrlCache.get(cacheKey);
    const c = compileMatrix(key, rows, palette, s);
    const url = c.toDataURL();
    dataUrlCache.set(cacheKey, url);
    return url;
  }

  /* ==================== SHARED PALETTES ==================== */
  const PAL = {
    // Outlines & Metals
    k: '#10131e', // dark outline
    w: '#ffffff',
    g: '#d8e0ef', // bright silver
    s: '#8d9bb8', // steel
    d: '#4f5c7a', // dark iron
    b: '#ffd369', // gold bright
    o: '#c88222', // gold shadow
    n: '#ff4757', // North red
    N: '#ff8a95', // North bright
    r: '#9e1c2b', // North dark
    u: '#3898ff', // South blue
    U: '#8ac7ff', // South bright
    v: '#164c94', // South dark
    c: '#ff964f', // Copper bright
    C: '#b85627', // Copper dark
    y: '#ffe761', // Electric yellow
    e: '#5ce67e', // Emerald / Heal
    E: '#258747', // Emerald dark
    p: '#c77dff', // Purple arcane
    P: '#7834b8', // Purple dark
    m: '#8f623d', // Wood / Leather
    M: '#59391f', // Wood dark
    f: '#ffd7b3', // Skin light
    F: '#d99e73', // Skin shadow
    t: '#53e2ff', // Cyan flux
    T: '#1b89b8'  // Cyan dark
  };

  /* ==================== 16x16 ITEM & SKILL ICON MATRICES ==================== */
  const MATRICES = {
    // UI Icons
    armor: [
      '....kkkkkkkk....',
      '...kssssssssk...',
      '..kssggggggssk..',
      '.kssgddddddgssk.',
      '.kskkddddddkksk.',
      '.kkk.kddddk.kkk.',
      '.....kdbddk.....',
      '....kssddssk....',
      '....kssddssk....',
      '....kssddssk....',
      '....kddddddk....',
      '....kdk..kdk....',
      '....kdk..kdk....',
      '...kddk..kddk...',
      '...kkkk..kkkk...',
      '................'
    ],
    bag: [
      '......kkkk......',
      '.....kbbbbk.....',
      '....kmmmmmmk....',
      '.....kboobk.....',
      '...kkmmmmmmkk...',
      '..kmmmmmmmmmmk..',
      '.kmmmbbmmbbmmmk.',
      '.kmmbmmmmmmbmmk.',
      '.kmmmmmmmmmmmmk.',
      '.kmmmMMMMMMmmmk.',
      '.kmMMMMMMMMMMmk.',
      '.kmMMMMMMMMMMmk.',
      '..kMMMMMMMMMMk..',
      '...kkkkkkkkkk...',
      '................',
      '................'
    ],
    anvil: [
      '................',
      '....kkkkkkkk....',
      '..kkggggggggkkk.',
      '.kgggggggggssssk',
      '.kkksssssssssssk',
      '....kddddddkkkk.',
      '.....kddddk.....',
      '.....kddddk.....',
      '....kddddddk....',
      '...kssssssssk...',
      '..kddddddddddk..',
      '..kkkkkkkkkkkk..',
      '...knn....uuu...',
      '..knn......uuu..',
      '................',
      '................'
    ],
    scroll: [
      '....kkkkkkkkkk..',
      '...kbbbbbbbbbkk.',
      '..kbooooooooobk.',
      '..kbwwwwwwwwkbk.',
      '..kbwddddddwkkk.',
      '..kbwwwwwwwwk...',
      '..kbwddbbddwk...',
      '..kbwwwwwwwwk...',
      '..kbwddddddwk...',
      '..kbwwwwwwwwk...',
      '..kbwwwbbwwk....',
      '.kkbooooooobk...',
      '.kbbbbbbbbbkk...',
      '.kkkkkkkkkkk....',
      '................',
      '................'
    ],
    book: [
      '...kkkkkkkkkk...',
      '..kppppppppppk..',
      '..kpbbbbbbbbpk..',
      '..kpbppnnppbpk..',
      '..kpbppuuppbpk..',
      '..kppppppppppk..',
      '..kpbwwwwwwbpk..',
      '..kppPPPPPPppk..',
      '..kppppppppppk..',
      '..kpbppbbppbpk..',
      '..kppPPPPPPppk..',
      '..kppppppppppk..',
      '..kbbbbbbbbbbk..',
      '...kkkkkkkkkk...',
      '................',
      '................'
    ],
    trophy: [
      '....kkkkkkkk....',
      '..kkbbbbbbbbkk..',
      '.kbkbbwwwwbbkbk.',
      '.kbkbbbbbbbbkbk.',
      '.kbkboooooobkbk.',
      '..kk.kbbbbk.kk..',
      '.....kboobk.....',
      '......kbbk......',
      '......kbbk......',
      '.....kboobk.....',
      '....kbbbbbbk....',
      '...kboooooobk...',
      '...kkkkkkkkkk...',
      '................',
      '................',
      '................'
    ],
    sound: [
      '.......kkk......',
      '......kbbk......',
      '.....kbbbk.kk...',
      '..kkkbbbbk..kk..',
      '.kssgbbbbk.k.kk.',
      '.kssgbbbbk.k..k.',
      '.kssgbbbbk.k..k.',
      '.kssgbbbbk.k..k.',
      '.kssgbbbbk.k.kk.',
      '..kkkbbbbk..kk..',
      '.....kbbbk.kk...',
      '......kbbk......',
      '.......kkk......',
      '................',
      '................',
      '................'
    ],
    save: [
      '..kkkkkkkkkkk...',
      '.kuddddddddddk..',
      '.kudwwwwwwwwdk..',
      '.kudwddddddwdk..',
      '.kudwwwwwwwwdk..',
      '.kuddddddddddk..',
      '.kuddddddddddk..',
      '.kudkkkkkkkkdk..',
      '.kudkggggggkdk..',
      '.kudkgddgggkdk..',
      '.kudkggggggkdk..',
      '.kudkkkkkkkkdk..',
      '..kkkkkkkkkkk...',
      '................',
      '................',
      '................'
    ],

    // Weapons
    sword_iron: [
      '............kkkk',
      '...........kggwk',
      '..........kggwgk',
      '.........kggwgk.',
      '........kggwgk..',
      '.......ksswgk...',
      '......ksssgk....',
      '...kk.ksssk.....',
      '..kbbksssk......',
      '...kbbsssk......',
      '...kmbkk........',
      '..kmkbbk........',
      '.kmk..kk........',
      'kkk.............',
      '................',
      '................'
    ],
    sword_rub: [
      '............kkkk',
      '...........knNwk',
      '..........knNwgk',
      '.........knNsgk.',
      '........ksssgk..',
      '.......ksswgk...',
      '......kssuuk....',
      '...kk.kssuk.....',
      '..kbbksuuk......',
      '...kbbuuk.......',
      '...kmbkk........',
      '..kmkbbk........',
      '.kmk..kk........',
      'kkk.............',
      '................',
      '................'
    ],
    spear_induct: [
      '............kkkk',
      '...........kUUwk',
      '..........kUUugk',
      '.........kUUugk.',
      '........kbbkk...',
      '.......kmmk.....',
      '......kmmk......',
      '.....kmmk.......',
      '....kmmk........',
      '...kmmk.........',
      '..kmmk..........',
      '.kbbk...........',
      '.kkk............',
      '................',
      '................',
      '................'
    ],
    staff_coil: [
      '...........kkkk.',
      '..........ktttwk',
      '.........ktwwtck',
      '.........kttccck',
      '........kckkcck.',
      '.......kckmkk...',
      '......kmmk......',
      '.....kmmk.......',
      '....kmmk........',
      '...kmmk.........',
      '..kmmk..........',
      '.kmmk...........',
      '.kkk............',
      '................',
      '................',
      '................'
    ],
    staff_electro: [
      '..........kkkkk.',
      '.........kywwwyk',
      '........kyttttwk',
      '........kccyycck',
      '........kcctccck',
      '.......kckccck..',
      '......kccckk....',
      '.....kmmk.......',
      '....kmmk........',
      '...kmmk.........',
      '..kmmk..........',
      '.kbbk...........',
      '.kkk............',
      '................',
      '................',
      '................'
    ],
    bow_steel: [
      '.....kkkk.......',
      '...kkssskk......',
      '..kss..kggk.....',
      '.kss....kwk.....',
      '.ks...kk.wk.....',
      'ks..kkbbk.wk....',
      'ks.kwsssssswk...',
      'ks..kkbbk.wk....',
      '.ks...kk.wk.....',
      '.kss....kwk.....',
      '..kss..kggk.....',
      '...kkssskk......',
      '.....kkkk.......',
      '................',
      '................',
      '................'
    ],
    bow_flux: [
      '.....kkkk.......',
      '...kktttkk......',
      '..ktu..kbbk.....',
      '.ktu....ktk.....',
      '.ku...kk.tk.....',
      'ku..kknNuktk....',
      'ku.kttttttttwk..',
      'ku..kknNuktk....',
      '.ku...kk.tk.....',
      '.ktu....ktk.....',
      '..ktu..kbbk.....',
      '...kktttkk......',
      '.....kkkk.......',
      '................',
      '................',
      '................'
    ],
    weapon_dynamo: [
      '...........kkkkk',
      '..........knNwyk',
      '.........knNwyuk',
      '........kbyywuk.',
      '.......kccwyuk..',
      '......kcccyuk...',
      '..kkk.kccbbk....',
      '.kbbbkccck......',
      '..kbbccbk.......',
      '..kmbkk.........',
      '.kNkbbk.........',
      '.kkk..kk........',
      '................',
      '................',
      '................',
      '................'
    ],

    // Shields / Cores / Armor / Helms / Charms
    shield_mag: [
      '...kkkkkkkkkk...',
      '..knnnnnnuuuuk..',
      '..knNnnnnuuUuk..',
      '..knnnbbbbuuuk..',
      '..knnbwwwwbuuk..',
      '..knnbwbbwbuuk..',
      '..knnnbbbbuuuk..',
      '...knnnnnuuuk...',
      '...knnnnnuuuk...',
      '....knnnnuuk....',
      '.....knnuuk.....',
      '......knuk......',
      '.......kk.......',
      '................',
      '................',
      '................'
    ],
    core_ferrite: [
      '................',
      '.....kkkkkk.....',
      '...kkddddddkk...',
      '..kddssssssddk..',
      '.kdssggggggssdk.',
      '.kdsgwwttwwgsdk.',
      '.kdsgwtbbtwgsdk.',
      '.kdsgwwttwwgsdk.',
      '.kdssggggggssdk.',
      '..kddssssssddk..',
      '...kkddddddkk...',
      '.....kkkkkk.....',
      '................',
      '................',
      '................',
      '................'
    ],
    helm_miner: [
      '................',
      '......kkkk......',
      '....kkbbbbkk....',
      '...kbbwwwwbbk...',
      '..kbbboooobbbk..',
      '..kbooooooook...',
      '.kbbbbbbbbbbbbk.',
      '.kddddddddddddk.',
      '..kddddddddddk..',
      '..kkkkkkkkkkkk..',
      '................',
      '................',
      '................',
      '................',
      '................',
      '................'
    ],
    helm_crown: [
      '................',
      '..kk...kk...kk..',
      '.knNk.kbbk.kuUk.',
      '.knnk.kwwk.kuuk.',
      '.kbbkbbbbbkbkkk.',
      '.kbbbbbbbbbbbbk.',
      '.kboooooooooobk.',
      '.kbnbbubbbnbbuk.',
      '.kkkkkkkkkkkkkk.',
      '................',
      '................',
      '................',
      '................',
      '................',
      '................',
      '................'
    ],
    charm_compass: [
      '......kkkk......',
      '.....kboobk.....',
      '....kkbbbbkk....',
      '...kbwwwwwwbk...',
      '..kbwwwnnwwwbk..',
      '..kbwwwnnwwwbk..',
      '..kbwwbbbbwwbk..',
      '..kbwwwuuwwwbk..',
      '..kbwwwuuwwwbk..',
      '...kbwwwwwwbk...',
      '....kkbbbbkk....',
      '......kkkk......',
      '................',
      '................',
      '................',
      '................'
    ],

    // Materials & Potions
    ore_iron: [
      '................',
      '.....kkkkk......',
      '...kkssggskk....',
      '..ksssggggssk...',
      '.kssgddddddgsk..',
      '.ksddggggggddk..',
      '.ksdggwwwwggdk..',
      '.kddddssssdddk..',
      '..kddddddddddk..',
      '...kkkkkkkkkk...',
      '................',
      '................',
      '................',
      '................',
      '................',
      '................'
    ],
    ore_cobalt: [
      '................',
      '.....kkkkk......',
      '...kkuUUUukkk...',
      '..kuuuUUUUuuk...',
      '.kuUuvvvvvvuUk..',
      '.kuuvUUUUUUvuk..',
      '.kuuvUwwwwUvuk..',
      '.kvvvvuuuuuvvk..',
      '..kvvvvvvvvvvk..',
      '...kkkkkkkkkk...',
      '................',
      '................',
      '................',
      '................',
      '................',
      '................'
    ],
    wire_copper: [
      '................',
      '....kkkkkkkk....',
      '...kcccccccck...',
      '..kccCCCCCCcck..',
      '..kcCCCCCCCCck..',
      '..kccccccccCCk..',
      '..kccCCCCCCcck..',
      '..kcCCCCCCCCck..',
      '..kccccccccCCk..',
      '...kCCCCCCCCk...',
      '....kkkkkkkk....',
      '................',
      '................',
      '................',
      '................',
      '................'
    ],
    battery_volta: [
      '......kkkk......',
      '......kbbk......',
      '...kkkkkkkkkk...',
      '..kddddddddddk..',
      '..kccyccccycck..',
      '..kccyyccyycck..',
      '..kssyssssyssk..',
      '..kssyyyyyyssk..',
      '..kddssyyssddk..',
      '..kddddyyddddk..',
      '..kbbbbbbbbbbk..',
      '...kkkkkkkkkk...',
      '................',
      '................',
      '................',
      '................'
    ],
    stone_magnetite: [
      '....kkkkkkkk....',
      '...knnkkkkkukk..',
      '..knNnk..kuUuk..',
      '..knnnk..kuuuk..',
      '..knnnk..kuuuk..',
      '..knnnk..kuuuk..',
      '..ksssk..ksssk..',
      '..ksggk..kggsk..',
      '...kssk..kssk...',
      '....kk....kk....',
      '................',
      '................',
      '................',
      '................',
      '................',
      '................'
    ],
    scrap_plastic: [
      '................',
      '....kkkkkk......',
      '..kkeettppkk....',
      '.keeetttpppkk...',
      '.keettwwwwppk...',
      '..keettttppk....',
      '...kkeeepkk.....',
      '.....kkkk.......',
      '................',
      '................',
      '................',
      '................',
      '................',
      '................',
      '................',
      '................'
    ],
    hp_pot: [
      '.....kkkkk......',
      '.....kmmmk......',
      '......ksk.......',
      '.....ksssk......',
      '...kkrrrrrkk....',
      '..krrnnnnnrrk...',
      '.krrnnNwnnnrrk..',
      '.krnnNwwwnnnrk..',
      '.krrnnnnnnnrrk..',
      '.krrnnnnnnnrrk..',
      '..krrrrrrrrrk...',
      '...kkkkkkkkk....',
      '................',
      '................',
      '................',
      '................'
    ],
    mp_pot: [
      '.....kkkkk......',
      '.....kmmmk......',
      '......ksk.......',
      '.....ksssk......',
      '...kkTTTTTkk....',
      '..kTTtttttTTk...',
      '.kTTttwttttTTk..',
      '.kTttwwwttttTk..',
      '.kTTtttttttTTk..',
      '.kTTtttttttTTk..',
      '..kTTTTTTTTTk...',
      '...kkkkkkkkk....',
      '................',
      '................',
      '................',
      '................'
    ],
    town_scroll: [
      '....kkkkkkkk....',
      '...kbbwwwwbbk...',
      '..kbowwwwwwwbk..',
      '..kbowwttwwobk..',
      '..kbowtbbtwobk..',
      '..kbowtbbtwobk..',
      '..kbowwttwwobk..',
      '..kbowwwwwwwbk..',
      '...kboooooobk...',
      '....kkkkkkkk....',
      '................',
      '................',
      '................',
      '................',
      '................',
      '................'
    ],

    // Skill Icons
    skill_slash: [
      '...........kkkk.',
      '.........kkwwwk.',
      '.......kkggwwk..',
      '.....kkssggwk...',
      '....kssggwk.....',
      '...kssgwk.......',
      '..ksswk.........',
      '.kssk..kk.......',
      '.ksk.kbbk.......',
      '.kk.kmbk........',
      '...kmkk.........',
      '..kkk...........',
      '................',
      '................',
      '................',
      '................'
    ],
    skill_pole: [
      '................',
      '..kkkk....kkkk..',
      '.knNnnk..kuUuuk.',
      '.knnnnk..kuuuk..',
      '.knnnnk..kuuuk..',
      '.knnnnk..kuuuk..',
      '..k..wy..yw..k..',
      '..k.wwyyyyww.k..',
      '..k..wy..yw..k..',
      '.knnnnk..kuuuk..',
      '.knnnnk..kuuuk..',
      '.knnnnk..kuuuk..',
      '..kkkk....kkkk..',
      '................',
      '................',
      '................'
    ],
    skill_flux: [
      '....kkkkkkkk....',
      '..kkttttttttkk..',
      '.ktt........ttk.',
      '.kt..kkkkkk..tk.',
      'kt..ktwwwwtk..tk',
      'kt.ktwwbbwwtk.tk',
      'kt.ktwbnnbutk.tk',
      'kt.ktwwbbwwtk.tk',
      'kt..ktwwwwtk..tk',
      '.kt..kkkkkk..tk.',
      '.ktt........ttk.',
      '..kkttttttttkk..',
      '....kkkkkkkk....',
      '................',
      '................',
      '................'
    ],
    skill_electro: [
      '........kkkk....',
      '.......kywwk....',
      '......kywwk.....',
      '.....kywwk......',
      '....kywwkkkkk...',
      '...kywwwwwwwk...',
      '....kkkkkywwk...',
      '.......kywwk....',
      '......kywwk.....',
      '.....kywwk......',
      '....kywwk.......',
      '....kyyk........',
      '.....kk.........',
      '................',
      '................',
      '................'
    ],
    skill_scan: [
      '....kkkkkkk.....',
      '..kktttttttkk...',
      '.ktwwwwwwwwttk..',
      '.ktwttttttwtkk..',
      '.ktwtwwwwtwtk...',
      '.ktwtwbbwtwtk...',
      '.ktwtwwwwtwtk...',
      '.ktwttttttwtk...',
      '..kktttttttkk...',
      '....kkkkk..kbbk.',
      '..........kboobk',
      '...........kbbk.',
      '............kk..',
      '................',
      '................',
      '................'
    ],
    skill_heal: [
      '................',
      '.....kkkkkk.....',
      '...kkeeeeeeek...',
      '..keewwwwwwwek..',
      '.keewweeeeewwek.',
      '.keewwewwwewwek.',
      '.keewwewwwewwek.',
      '.keewwewwwewwek.',
      '.keewweeeeewwek.',
      '.keewwewwwewwek.',
      '..keewwwwwwwek..',
      '...kkeeeeeeek...',
      '.....kkkkkk.....',
      '..knn......uuu..',
      '.knn........uuu.',
      '................'
    ],

    // Hero & NPC 16x16 sprites (base templates)
    hero_knight: [
      '.....kkkkkk.....',
      '....kssggssk....',
      '...kssggggssk...',
      '...kskkffkksk...',
      '...kskffffksk...',
      '....kffffffk....',
      '...kkddbbddkk...',
      '..kssddddddssk..',
      '..ksnndddduusk..',
      '..kffddddddffk..',
      '....kddddddk....',
      '....kddkkddk....',
      '....kddk.kddk...',
      '...kddk...kddk..',
      '...kkkk...kkkk..',
      '................'
    ],
    hero_mage: [
      '.......kk.......',
      '......kppk......',
      '.....kppppk.....',
      '....kppppppk....',
      '..kkpbbbbbbpkk..',
      '...kskffffksk...',
      '....kffffffk....',
      '...kkppbbppkk...',
      '..kppPPttPPppk..',
      '..kffppTTppffk..',
      '....kppppppk....',
      '...kppPPPPppk...',
      '...kppk..kppk...',
      '...kmmk..kmmk...',
      '...kkkk..kkkk...',
      '................'
    ],
    hero_ranger: [
      '.....kkkkkk.....',
      '....keeeeeeek...',
      '...keeEEEEeeek..',
      '...kefkffkfek...',
      '....kffffffk....',
      '....kffffffk....',
      '...kkeebbEEkk...',
      '..keemmmmmmeek..',
      '..kffmmbbmmffk..',
      '....kmmmmmmk....',
      '....kEEkkEEk....',
      '....kmmk.kmmk...',
      '....kmmk.kmmk...',
      '...kmmk...kmmk..',
      '...kkkk...kkkk..',
      '................'
    ],
    npc_faraday: [
      '.....kkkkkk.....',
      '....kwwwwwwk....',
      '...kwwwwwwwwk...',
      '...kwkffffkwk...',
      '...kwffffffwk...',
      '....kwwwwwwk....',
      '...kkwwwwwwkk...',
      '..kuuuubbuuuuk..',
      '..kffuuuuuuffk..',
      '....kuuuuuuk....',
      '...kuuuvvvuuuk..',
      '...kuuk..kuuk...',
      '...kbbk..kbbk...',
      '...kkkk..kkkk...',
      '................',
      '................'
    ],
    npc_lorentz: [
      '.....kkkkkk.....',
      '....kcccccck....',
      '...kccCCCCcck...',
      '...kskffffksk...',
      '....kffffffk....',
      '...kkmmbbmmkk...',
      '..kffmmmmmmffk..',
      '..kffmMMMMmffk..',
      '....kmmmmmmk....',
      '....kddkkddk....',
      '....kddk.kddk...',
      '...kmmk...kmmk..',
      '...kkkk...kkkk..',
      '................',
      '................',
      '................'
    ],
    npc_budi: [
      '.....kkkkkk.....',
      '....kddddddk....',
      '...kddbbbbddk...',
      '...kdkffffkdk...',
      '...kdkffffkdk...',
      '....kffffffk....',
      '...kkeebbeek....',
      '..kffeeeeeeffk..',
      '..kffeEEEEeefk..',
      '....keeeeeeek...',
      '...kdddddddk....',
      '....kddk.kddk...',
      '....kmmk.kmmk...',
      '...kkkk..kkkk...',
      '................',
      '................'
    ],
    npc_mira: [
      '.....kkkkkk.....',
      '....knnnnnnk....',
      '...knnNwwNnnk...',
      '...knkffffknk...',
      '....kffffffk....',
      '...kkwwwwwwkk...',
      '..kffwwnnwwffk..',
      '..kffwwwwwwffk..',
      '....kwwwwwwk....',
      '....ksskkssk....',
      '....kssk.kssk...',
      '...kddk...kddk..',
      '...kkkk...kkkk..',
      '................',
      '................',
      '................'
    ],
    npc_reno: [
      '.....kkkkkk.....',
      '....kbbbbbbk....',
      '...kbbwwwwbbk...',
      '...kbkffffkbk...',
      '....kffffffk....',
      '...kkcccccckk...',
      '..kffccccccffk..',
      '..kffCCCCCCffk..',
      '....kcccccck....',
      '....kddkkddk....',
      '....kddk.kddk...',
      '...kmmk...kmmk..',
      '...kkkk...kkkk..',
      '................',
      '................',
      '................'
    ],
    npc_tesla: [
      '.....kkkkkk.....',
      '....kppppppk....',
      '...kppyyyyppk...',
      '...kpkffffkpk...',
      '....kffffffk....',
      '...kkuuttuukk...',
      '..kffuuuuuuffk..',
      '..kffuuyyuuufk..',
      '....kuuuuuuk....',
      '....kddkkddk....',
      '....kddk.kddk...',
      '...kbbk...kbbk..',
      '...kkkk...kkkk..',
      '................',
      '................',
      '................'
    ],

    // Monsters
    slime_iron: [
      '................',
      '................',
      '......kkkk......',
      '....kkggggkk....',
      '...kggwwwwggk...',
      '..kgssssssssgk..',
      '.ksskksssskkssk.',
      '.ksskwsssswkssk.',
      '.kssddddddddssk.',
      '.kddddddddddddk.',
      '..kddddddddddk..',
      '...kkkkkkkkkk...',
      '................',
      '................',
      '................',
      '................'
    ],
    crab_nickel: [
      '................',
      '..kk........kk..',
      '.kssk......kssk.',
      '.ksgk.kkkk.kgsk.',
      '..kskksssskksk..',
      '...kssggggssk...',
      '..ksskwsswkssk..',
      '.ksssddddddsssk.',
      '.kskkddddddkksk.',
      'ksk..kdkkdk..ksk',
      'kk..kdk..kdk..kk',
      '....kk....kk....',
      '................',
      '................',
      '................',
      '................'
    ],
    slime_plastic: [
      '................',
      '................',
      '......kkkk......',
      '....kkeettkk....',
      '...kewwwwpppk...',
      '..keetttpppppk..',
      '.keekkttttkkppk.',
      '.keekwtppkwpppk.',
      '.keeeeppppppppk.',
      '.keeeeeeeeeeppk.',
      '..keeeeeeeeeek..',
      '...kkkkkkkkkk...',
      '................',
      '................',
      '................',
      '................'
    ],
    wisp_wood: [
      '......kkkk......',
      '....kkeEeek.....',
      '...keEeeeeEk....',
      '..kEemmmmmmeEk..',
      '..kemmwwwwmmek..',
      '..kemmkyykmmek..',
      '...kmmMMMMmmk...',
      '....kmmMMmmk....',
      '...kEmk..kmEk...',
      '..kEk......kEk..',
      '......kmmk......',
      '.......kk.......',
      '................',
      '................',
      '................',
      '................'
    ],
    phantom_copper: [
      '.....kkkkkk.....',
      '...kkcccccckk...',
      '..kccwwwwwwcck..',
      '..kcwyyyyyywck..',
      '.kcccykkkkcycck.',
      '.kccCCCCCCCCcck.',
      '.kccCCCCCCCCcck.',
      '.kccCCCCCCCCcck.',
      '..kccCCkkCCcck..',
      '..kcCk.kk.kCck..',
      '...kk......kk...',
      '................',
      '................',
      '................',
      '................',
      '................'
    ],
    beetle_cobalt: [
      '....kk....kk....',
      '.....kk..kk.....',
      '....kkkkkkkk....',
      '..kkuUUUUUuukk..',
      '.kuuvvvUUvvvuuk.',
      '.kuvkwwUUwwkvuk.',
      'kkuuvvuuuuuvvukk',
      'k.kuuvvvvvvuuk.k',
      'k..kuuuuuuuuk..k',
      '...k.kuuuuk.k...',
      '..k...kkkk...k..',
      '................',
      '................',
      '................',
      '................',
      '................'
    ],
    bat_spark: [
      '................',
      '.kk..........kk.',
      'kppkk..kk..kkppk',
      'kpppkkkyykpkpppk',
      '.kpppkwwwwkpppk.',
      '..kppkyyyykppk..',
      '...kkppPPppkk...',
      '....kppPPppk....',
      '.....kk..kk.....',
      '................',
      '................',
      '................',
      '................',
      '................',
      '................',
      '................'
    ],
    drone_coil: [
      '......kkkk......',
      '....kkttttkk....',
      '..kkcccccccckk..',
      '.kccwyyyyyywcck.',
      '.kcCyksssskyCck.',
      '.kcccksnnukccck.',
      '.kcCCksnnukCCck.',
      '..kkcccccccckk..',
      '....kddddddk....',
      '...ky......yk...',
      '................',
      '................',
      '................',
      '................',
      '................',
      '................'
    ],
    golem_iron: [
      '.....kkkkkk.....',
      '...kkddddddkk...',
      '..kddssssssddk..',
      '..kdswwwwwwsdk..',
      '.kkdsnnwwuusdmk.',
      'kssddssssssddssk',
      'ksgddddbbddddgsk',
      'ksgdddbwwbdddgsk',
      'kssddddbbddddssk',
      '.kkddddddddddkk.',
      '..kddddkkddddk..',
      '..kdddk..kdddk..',
      '..kdddk..kdddk..',
      '.kssssk..kssssk.',
      '.kkkkkk..kkkkkk.',
      '................'
    ],
    knight_cobalt: [
      '...kk.kkkk.kk...',
      '..kuukbbbbkuuk..',
      '...kkuuuuuukk...',
      '...kudddddduk...',
      '..kudkffffkduk..',
      '..kkvvvvvvvvkk..',
      '.kuuvvbbbbvvuuk.',
      '.kuuvvbwwbvvuuk.',
      '.kddvvvvvvvvddk.',
      '..kkvvvvvvvvkk..',
      '...kvvvkkvvvk...',
      '...kvvk..kvvk...',
      '...kvvk..kvvk...',
      '..ksssk..ksssk..',
      '..kkkkk..kkkkk..',
      '................'
    ],
    boss_magnetite: [
      '.kk..........kk.',
      'knNk..kkkk..kuUk',
      'knnk.kbbbbk.kuuk',
      '.knkkbwwwwbkkuk.',
      '..kbbnNwwuUbbk..',
      '..kddnkkkkuddk..',
      '.kddsswwwwssddk.',
      'knnnddbbbbduuuuk',
      'knNndbwyywbduUuk',
      'knnnddbbbbduuuuk',
      '.kddssddddssddk.',
      '..kddddddddddk..',
      '..kdddkkkkdddk..',
      '.ksssk....ksssk.',
      '.kkkkk....kkkkk.',
      '................'
    ]
  };

  /* ==================== PUBLIC API ==================== */
  MC.PixelArt = {
    PAL: PAL,
    MATRICES: MATRICES,

    getCanvas(key, scale, customPalette) {
      const rows = MATRICES[key] || MATRICES.ore_iron;
      const pal = customPalette ? Object.assign({}, PAL, customPalette) : PAL;
      const cacheKey = customPalette ? key + '_' + JSON.stringify(customPalette) : key;
      return compileMatrix(cacheKey, rows, pal, scale || 2);
    },

    getIconUrl(key, scale, customPalette) {
      const rows = MATRICES[key] || MATRICES.ore_iron;
      const pal = customPalette ? Object.assign({}, PAL, customPalette) : PAL;
      const cacheKey = customPalette ? key + '_' + JSON.stringify(customPalette) : key;
      return getDataUrl(cacheKey, rows, pal, scale || 2);
    },

    drawHeroToCanvas(ctx, heroClass, polarity, x, y, scale, bobY, facingLeft) {
      const key =
        heroClass === 'mage'
          ? 'hero_mage'
          : heroClass === 'ranger'
          ? 'hero_ranger'
          : 'hero_knight';

      const customPal =
        polarity === 'S'
          ? { n: '#3898ff', N: '#8ac7ff', r: '#164c94' }
          : null;

      const spr = this.getCanvas(key, scale || 2, customPal);
      ctx.save();
      ctx.translate(Math.round(x), Math.round(y + (bobY || 0)));
      if (facingLeft) {
        ctx.scale(-1, 1);
      }
      ctx.drawImage(spr, -spr.width / 2, -spr.height / 2);
      ctx.restore();
    }
  };
})();
