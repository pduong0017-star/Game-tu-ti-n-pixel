import type { PlayableZoneId, ResourceNodeConfig, Vec2, WorldProp } from './types';
import { isLowObstacleForFlight } from './cultivationSystems';
import {
  getZoneConfig,
  HUYEN_BANG_CONFIG,
  LOI_MINH_CONFIG,
  THANH_VAN_CONFIG,
  U_MINH_CONFIG,
  VAN_DOC_CONFIG,
  XICH_HOA_CONFIG,
  type PlayableZoneConfig,
} from './zoneConfig';

export const TILE_SIZE = 32;

// Backward-compatible exports pointing to Zone 1 defaults (6000 x 4500 px)
export const MAP_COLS = THANH_VAN_CONFIG.cols; // 188
export const MAP_ROWS = THANH_VAN_CONFIG.rows; // 141
export const WORLD_WIDTH = THANH_VAN_CONFIG.width; // 6000
export const WORLD_HEIGHT = THANH_VAN_CONFIG.height; // 4500
export const PLAZA_CENTER = THANH_VAN_CONFIG.safeCenter;
export const BOSS_ALTAR_CENTER = THANH_VAN_CONFIG.bossAltarCenter;
export const BAMBOO_FARM_CENTER = THANH_VAN_CONFIG.farmCenter;
export const WORLD_NPCS = THANH_VAN_CONFIG.npcs;
export const MONSTER_SPAWNS = THANH_VAN_CONFIG.monsterSpawns;

// Tile IDs for multi-zone top-down pixel art tilemaps
export const TILE_GRASS = 0;
export const TILE_GRASS_FLOWERS = 1;
export const TILE_PLAZA_STONE = 2;
export const TILE_ROAD_STONE = 3;
export const TILE_BAMBOO_SOIL = 4;
export const TILE_WATER = 5;
export const TILE_BRIDGE = 6;
export const TILE_ALTAR_DARK = 7;
export const TILE_ALTAR_CRACKED = 8;
export const TILE_ALTAR_RUNE = 9;
export const TILE_CLOUD_WATER = 10;
export const TILE_DOCK_STONE = 11;
export const TILE_SNOW = 12;
export const TILE_SNOW_PATH = 13;
export const TILE_ICE_ALTAR = 14;
export const TILE_ICE_RUNE = 15;
// Zone 3: Xích Hỏa Hoang Mạc
export const TILE_DESERT_SAND = 16;
export const TILE_VOLCANIC_ROCK = 17;
export const TILE_LAVA = 18;
export const TILE_DESERT_BRIDGE = 19;
export const TILE_DESERT_ROAD = 20;
export const TILE_LAVA_ALTAR = 21;
export const TILE_LAVA_RUNE = 22;
// Zone 4: Vạn Độc Đầm Lầy
export const TILE_MARSH_MUD = 23;
export const TILE_POISON_WATER = 24;
export const TILE_MARSH_BRIDGE = 25;
export const TILE_MARSH_PATH = 26;
export const TILE_MARSH_ALTAR = 27;
export const TILE_MARSH_RUNE = 28;
// Zone 5: Lôi Minh Sơn Mạch
export const TILE_THUNDER_STONE = 29;
export const TILE_THUNDER_CRACK = 30;
export const TILE_THUNDER_CHASM = 31;
export const TILE_THUNDER_BRIDGE = 32;
export const TILE_THUNDER_ROAD = 33;
export const TILE_THUNDER_ALTAR = 34;
export const TILE_THUNDER_RUNE = 35;
// Zone 6: U Minh Cổ Thành
export const TILE_GHOST_BRICK = 36;
export const TILE_GHOST_ROAD = 37;
export const TILE_VONG_XUYEN = 38;
export const TILE_NAI_HA_BRIDGE = 39;
export const TILE_GHOST_ALTAR = 40;
export const TILE_GHOST_RUNE = 41;

// Micro ground decal IDs (breaks tile repetition cleanly!)
export const DECAL_NONE = 0;
export const DECAL_PEBBLES = 1;
export const DECAL_GRASS_TUFT = 2;
export const DECAL_TINY_FLOWER = 3;
export const DECAL_STONE_CRACK = 4;
export const DECAL_MOSS_PATCH = 5;
export const DECAL_SNOW_DRIFT = 6;
export const DECAL_DESERT_CRACK = 7;
export const DECAL_MARSH_MOSS = 8;
export const DECAL_THUNDER_SPARK = 9;
export const DECAL_GHOST_CRACK = 10;

export interface WorldMapData {
  zoneId: PlayableZoneId;
  cols: number;
  rows: number;
  width: number;
  height: number;
  tiles: Uint8Array;
  decals: Uint8Array;
  props: WorldProp[];
  resources: ResourceNodeConfig[];
}

export function getRegionAt(x: number, y: number, zoneId: PlayableZoneId = 'thanh_van_chau') {
  return getZoneConfig(zoneId).getRegionAt(x, y);
}

function deterministicHash(x: number, y: number): number {
  const n = Math.sin(x * 12.9898 + y * 78.233) * 43758.5453;
  return n - Math.floor(n);
}

const mapCache = new Map<PlayableZoneId, WorldMapData>();

// ---------------------------------------------------------------------------
// ZONE 1: THANH VÂN CHÂU (6000 x 4500 px — Tứ Đại Các, Tụ Linh Trận, Thạch Bi, Kiếm Trủng, Động Phủ)
// ---------------------------------------------------------------------------
function generateThanhVanChau(cfg: PlayableZoneConfig): WorldMapData {
  const { cols, rows, width, height } = cfg;
  const tiles = new Uint8Array(cols * rows);
  const decals = new Uint8Array(cols * rows);

  const setTile = (c: number, r: number, t: number) => {
    if (c >= 0 && c < cols && r >= 0 && r < rows) {
      tiles[r * cols + c] = t;
    }
  };
  const getTile = (c: number, r: number): number => {
    if (c < 0 || c >= cols || r < 0 || r >= rows) return TILE_GRASS;
    return tiles[r * cols + c];
  };

  // 1. Base verdant grass & eastern bamboo soil
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const h = deterministicHash(c, r);
      if (c > 108) {
        tiles[r * cols + c] = h > 0.66 ? TILE_BAMBOO_SOIL : h > 0.91 ? TILE_GRASS_FLOWERS : TILE_GRASS;
      } else {
        tiles[r * cols + c] = h > 0.87 ? TILE_GRASS_FLOWERS : TILE_GRASS;
      }
    }
  }

  // 2. Western Cloud-Sea / Spirit Lake along cols 0..15
  for (let r = 0; r < rows; r++) {
    const shoreCol = Math.round(14 + Math.sin(r * 0.08) * 2.2 + Math.cos(r * 0.19) * 1.1);
    for (let c = 0; c <= shoreCol; c++) {
      setTile(c, r, TILE_CLOUD_WATER);
    }
  }

  // 3. Winding mountain stream running north-to-south through Rừng Trúc (col ~142, x ~4544)
  for (let r = 5; r < rows - 5; r++) {
    const streamCenter = Math.round(142 + Math.sin(r * 0.09) * 3.8);
    for (let dc = -1; dc <= 1; dc++) {
      setTile(streamCenter + dc, r, TILE_WATER);
    }
  }

  // 4. Bến Linh Chu (Western carved stone pier at row 77..83, y ~2560)
  for (let r = 77; r <= 83; r++) {
    for (let c = 14; c <= 25; c++) {
      setTile(c, r, TILE_DOCK_STONE);
    }
  }
  for (let r = 78; r <= 82; r++) {
    for (let c = 12; c <= 14; c++) {
      setTile(c, r, TILE_DOCK_STONE);
    }
  }

  // 5. Grand Safe Sect Town Plaza: Thanh Vân Trấn (center col 85, row 80 -> x=2720, y=2560)
  for (let r = 63; r <= 97; r++) {
    for (let c = 63; c <= 107; c++) {
      const dx = (c - 85) / 22.5;
      const dy = (r - 80) / 17.5;
      if (dx * dx + dy * dy <= 1.08) {
        setTile(c, r, TILE_PLAZA_STONE);
      }
    }
  }

  // 6. Northern Boss Arena: Cổ Kiếm Đàn (center col 85, row 24.4 -> x=2720, y=780)
  for (let r = 8; r <= 41; r++) {
    for (let c = 63; c <= 107; c++) {
      const dx = c - 85;
      const dy = r - 24.4;
      const distSq = dx * dx * 0.65 + dy * dy;
      if (distSq <= 220) {
        const h = deterministicHash(c * 3, r * 3);
        if (distSq <= 36 && (Math.abs(dx) <= 1.2 || Math.abs(dy) <= 1.2 || Math.abs(distSq - 28) < 3.5)) {
          setTile(c, r, TILE_ALTAR_RUNE);
        } else {
          setTile(c, r, h > 0.6 ? TILE_ALTAR_CRACKED : TILE_ALTAR_DARK);
        }
      }
    }
  }

  // 7. Wide Stone Flagstone Roads connecting Bến Linh Chu, Thanh Vân Trấn, Kiếm Trủng, Cổ Kiếm Đàn & Rừng Trúc
  // West Road: Bến Linh Chu <-> Thanh Vân Trấn (cols 25..65, rows 79..81)
  for (let c = 25; c <= 65; c++) {
    const roadR = 80 + Math.round(Math.sin((c - 25) * 0.11) * 0.8);
    for (let dr = -1; dr <= 1; dr++) {
      setTile(c, roadR + dr, TILE_ROAD_STONE);
    }
  }
  // North Avenue through Kiếm Trủng: Thanh Vân Trấn <-> Cổ Kiếm Đàn (cols 83..87, rows 38..65)
  for (let r = 38; r <= 65; r++) {
    for (let c = 83; c <= 87; c++) {
      setTile(c, r, TILE_ROAD_STONE);
    }
  }
  // East Grand Road: Thanh Vân Trấn <-> Deep Rừng Trúc (cols 105..174, rows 79..81)
  for (let c = 105; c <= 174; c++) {
    const roadR = 80 + Math.round(Math.sin((c - 105) * 0.08) * 1.4);
    for (let dr = -1; dr <= 1; dr++) {
      const cur = getTile(c, roadR + dr);
      setTile(c, roadR + dr, cur === TILE_WATER ? TILE_BRIDGE : TILE_ROAD_STONE);
    }
  }
  // Upper & Lower Wooden Bridges over the bamboo stream
  for (let c = 136; c <= 149; c++) {
    for (let r = 54; r <= 56; r++) {
      if (getTile(c, r) === TILE_WATER) setTile(c, r, TILE_BRIDGE);
    }
    for (let r = 104; r <= 106; r++) {
      if (getTile(c, r) === TILE_WATER) setTile(c, r, TILE_BRIDGE);
    }
  }

  // 8. Procedural Micro-Decals
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const t = tiles[r * cols + c];
      const h = deterministicHash(c * 17.3 + 5, r * 29.1 + 11);
      if (t === TILE_GRASS || t === TILE_BAMBOO_SOIL) {
        if (h > 0.86) decals[r * cols + c] = DECAL_GRASS_TUFT;
        else if (h > 0.78) decals[r * cols + c] = DECAL_PEBBLES;
        else if (h < 0.06) decals[r * cols + c] = DECAL_TINY_FLOWER;
      } else if (t === TILE_PLAZA_STONE || t === TILE_ROAD_STONE || t === TILE_DOCK_STONE) {
        if (h > 0.935) decals[r * cols + c] = DECAL_STONE_CRACK;
        else if (h > 0.875) decals[r * cols + c] = DECAL_MOSS_PATCH;
        else if (h < 0.035) decals[r * cols + c] = DECAL_PEBBLES;
      } else if (t === TILE_ALTAR_DARK) {
        if (h > 0.88) decals[r * cols + c] = DECAL_STONE_CRACK;
      }
    }
  }

  // 9. Bustling Cultivation Architecture: Tứ Đại Các, Thạch Bi Thí Luyện, Kiếm Trủng & Động Phủ
  const props: WorldProp[] = [];
  let propSeq = 1;
  const addProp = (prop: Omit<WorldProp, 'id'>) => {
    props.push({ id: `tv_prop_${propSeq++}`, ...prop });
  };

  // Floating Linh Chu at Bến Linh Chu
  addProp({
    kind: 'spirit_ship',
    x: cfg.dockShipPosition.x,
    y: cfg.dockShipPosition.y,
    radius: 0,
    glowColor: 'rgba(94, 234, 212, 0.28)',
    glowRadius: 96,
  });
  for (const [lx, ly] of [[600, 2480], [600, 2640], [820, 2508], [820, 2612]]) {
    addProp({ kind: 'stone_lantern', x: lx, y: ly, radius: 11, glowColor: 'rgba(255, 200, 100, 0.30)', glowRadius: 56 });
  }

  // Grand 2-Tier Sect Main Hall (Đại Điện Tông Môn) crowning North Plaza!
  addProp({
    kind: 'grand_hall',
    x: 2720,
    y: 2258,
    radius: 0,
    colliderW: 152,
    colliderH: 40,
    colliderOffsetY: -14,
    glowColor: 'rgba(255, 192, 96, 0.34)',
    glowRadius: 118,
  });

  // --- TỨ ĐẠI CÁC (4 GREAT CULTIVATION HALLS) ---
  // 1. Tàng Kinh Các (Prominent 3-story ancient wooden curved-roof pagoda tower — NW Plaza)
  addProp({
    kind: 'pagoda_library_3f',
    x: 2456,
    y: 2406,
    radius: 0,
    colliderW: 112,
    colliderH: 38,
    colliderOffsetY: -14,
    glowColor: 'rgba(96, 165, 250, 0.32)',
    glowRadius: 112,
  });

  // 2. Luyện Đan Các (NE Plaza) + Giant Bronze Alchemy Cauldron (Lò Đan) emitting Jade/Gold Qi smoke!
  addProp({
    kind: 'pavilion_alchemy',
    x: 2988,
    y: 2406,
    radius: 0,
    colliderW: 116,
    colliderH: 36,
    colliderOffsetY: -12,
    glowColor: 'rgba(45, 212, 191, 0.34)',
    glowRadius: 100,
  });
  addProp({
    kind: 'alchemy_cauldron',
    x: 3008,
    y: 2468,
    radius: 20,
    glowColor: 'rgba(94, 234, 212, 0.34)',
    glowRadius: 68,
  });

  // 3. Luyện Khí Đường (SW Plaza) + Glowing Lava Forge (Lò Rèn) + Divine Weapon Rack (Giá Cắm Thần Binh)!
  addProp({
    kind: 'forge_hall',
    x: 2448,
    y: 2744,
    radius: 0,
    colliderW: 120,
    colliderH: 36,
    colliderOffsetY: -12,
    glowColor: 'rgba(249, 115, 22, 0.34)',
    glowRadius: 102,
  });
  addProp({
    kind: 'forge_furnace',
    x: 2394,
    y: 2806,
    radius: 19,
    glowColor: 'rgba(239, 68, 68, 0.42)',
    glowRadius: 72,
  });
  addProp({
    kind: 'weapon_rack',
    x: 2512,
    y: 2802,
    radius: 16,
    glowColor: 'rgba(250, 204, 21, 0.24)',
    glowRadius: 48,
  });

  // 4. Vạn Bảo Lâu · Phường Thị (SE Plaza: Cluster of 4 lantern-hung fabric market stalls!)
  const marketStalls: Array<[number, number]> = [
    [2930, 2728],
    [3048, 2728],
    [2930, 2838],
    [3048, 2838],
  ];
  for (const [mx, my] of marketStalls) {
    addProp({
      kind: 'market_stall',
      x: mx,
      y: my,
      radius: 0,
      colliderW: 68,
      colliderH: 24,
      colliderOffsetY: -8,
      glowColor: 'rgba(251, 191, 36, 0.32)',
      glowRadius: 64,
    });
  }

  // Thạch Bi Thí Luyện (DPS Test Stele right beside central Tụ Linh Trận Quảng Trường!)
  if (cfg.dpsStelePosition) {
    addProp({
      kind: 'dps_stele',
      x: cfg.dpsStelePosition.x,
      y: cfg.dpsStelePosition.y,
      radius: 22,
      glowColor: 'rgba(250, 204, 21, 0.34)',
      glowRadius: 72,
    });
  }

  // Jade Qi Fountain in upper courtyard & Scenic Lakeside Pavilion + Lotus Pond in SW Garden
  addProp({
    kind: 'qi_fountain',
    x: 2720,
    y: 2850,
    radius: 32,
    glowColor: 'rgba(94, 234, 212, 0.26)',
    glowRadius: 88,
  });
  addProp({
    kind: 'lotus_pond',
    x: 2236,
    y: 2856,
    radius: 30,
    sortYOffset: -36,
    glowColor: 'rgba(94, 234, 212, 0.18)',
    glowRadius: 72,
  });
  addProp({
    kind: 'lakeside_pavilion',
    x: 2110,
    y: 2824,
    radius: 0,
    colliderW: 64,
    colliderH: 22,
    colliderOffsetY: -8,
    glowColor: 'rgba(255, 198, 108, 0.28)',
    glowRadius: 72,
  });
  addProp({
    kind: 'sword_statue',
    x: 3228,
    y: 2772,
    radius: 20,
    glowColor: 'rgba(250, 204, 21, 0.24)',
    glowRadius: 64,
  });

  // White-walled Sect Cottages flanking outer town courtyard
  for (const [cx, cy, kind] of [
    [2210, 2330, 'cottage_a'],
    [3230, 2330, 'cottage_b'],
    [3230, 2948, 'cottage_a'],
  ] as const) {
    addProp({
      kind,
      x: cx,
      y: cy,
      radius: 0,
      colliderW: 84,
      colliderH: 28,
      colliderOffsetY: -10,
      glowColor: 'rgba(255, 186, 98, 0.24)',
      glowRadius: 68,
    });
  }

  // Grand Cổng Tam Quan (Mountain Gates) at North, East & West entrances (walkable center!)
  for (const [gx, gy] of [[2720, 2042], [3380, 2560], [2060, 2560]]) {
    addProp({
      kind: 'mountain_gate',
      x: gx,
      y: gy,
      radius: 0,
      archHalfGap: 52,
      archPillarRadius: 15,
      glowColor: 'rgba(255, 200, 96, 0.28)',
      glowRadius: 92,
    });
  }

  // Stone Plaza Perimeter Walls with wide openings
  for (const [wx, wy] of [
    [2240, 2088], [2420, 2088], [3020, 2088], [3200, 2088],
    [2240, 3044], [2420, 3044], [3020, 3044], [3200, 3044],
  ]) {
    addProp({ kind: 'plaza_wall_h', x: wx, y: wy, radius: 0, colliderW: 92, colliderH: 18, colliderOffsetY: -6 });
  }
  for (const [wx, wy] of [
    [2080, 2290], [2080, 2830], [3360, 2290], [3360, 2830],
  ]) {
    addProp({ kind: 'plaza_wall_v', x: wx, y: wy, radius: 0, colliderW: 20, colliderH: 88, colliderOffsetY: -22 });
  }

  // --- KIẾM TRỦNG (SWORD TOMB): Dozens of rusted ancient swords flanking the North Avenue to Cổ Kiếm Đàn! ---
  const swordTombSpots: Array<[number, number, 'sword_tomb_cluster' | 'broken_sword']> = [
    [2530, 1920, 'sword_tomb_cluster'],
    [2910, 1920, 'sword_tomb_cluster'],
    [2470, 1820, 'broken_sword'],
    [2970, 1820, 'broken_sword'],
    [2550, 1740, 'sword_tomb_cluster'],
    [2890, 1740, 'sword_tomb_cluster'],
    [2430, 1650, 'sword_tomb_cluster'],
    [3010, 1650, 'sword_tomb_cluster'],
    [2540, 1560, 'broken_sword'],
    [2900, 1560, 'broken_sword'],
    [2460, 1470, 'sword_tomb_cluster'],
    [2980, 1470, 'sword_tomb_cluster'],
    [2560, 1380, 'sword_tomb_cluster'],
    [2880, 1380, 'sword_tomb_cluster'],
    [2390, 1320, 'broken_sword'],
    [3050, 1320, 'broken_sword'],
    [2520, 1260, 'sword_tomb_cluster'],
    [2920, 1260, 'sword_tomb_cluster'],
  ];
  for (const [sx, sy, kind] of swordTombSpots) {
    addProp({
      kind,
      x: sx,
      y: sy,
      radius: 16,
      glowColor: 'rgba(94, 234, 212, 0.22)',
      glowRadius: 46,
    });
  }

  // --- ĐỘNG PHỦ (3 GLOWING CLIFF CAVE ABODE ENTRANCES ALONG OUTER EDGES) ---
  const caveAbodes: Array<[number, number]> = [
    [1360, 740],
    [5260, 760],
    [5240, 3920],
  ];
  for (const [cx, cy] of caveAbodes) {
    addProp({
      kind: 'cave_abode',
      x: cx,
      y: cy,
      radius: 0,
      colliderW: 110,
      colliderH: 36,
      colliderOffsetY: -12,
      glowColor: 'rgba(45, 212, 191, 0.36)',
      glowRadius: 108,
    });
  }

  // Blooming Ancient Đào Tiên (Peach Trees) & Lanterns framing Thanh Vân Trấn
  const peachTrees: Array<[number, number]> = [
    [2310, 2180], [3130, 2180], [2330, 2650], [3160, 2630],
    [2170, 2970], [2830, 2980], [1860, 2420], [1860, 2700],
    [1460, 2450], [3520, 2440], [3520, 2680], [2570, 1980], [2870, 1980],
  ];
  for (const [px, py] of peachTrees) {
    addProp({ kind: 'peach_tree', x: px, y: py, radius: 17 });
  }

  const lanterns: Array<[number, number]> = [
    [2210, 2496], [2210, 2624], [2600, 2140], [2840, 2140],
    [2600, 2960], [2840, 2960], [2630, 1860], [2810, 1860],
    [2630, 1520], [2810, 1520], [1640, 2504], [1640, 2616],
  ];
  for (const [lx, ly] of lanterns) {
    addProp({ kind: 'stone_lantern', x: lx, y: ly, radius: 11, glowColor: 'rgba(255, 196, 92, 0.28)', glowRadius: 54 });
  }

  // Spirit herb garden patches flanking Luyện Đan Các
  const alchemyHerbs: Array<[number, number]> = [
    [2210, 2320], [2255, 2350], [2440, 2340], [2475, 2310],
  ];
  for (const [hx, hy] of alchemyHerbs) {
    addProp({ kind: 'spirit_herb', x: hx, y: hy, radius: 0, glowColor: 'rgba(45, 212, 191, 0.24)', glowRadius: 34 });
  }

  // Wildflower bushes along the town paths & peach gardens
  const wildflowerSpots: Array<[number, number]> = [
    [2350, 2220], [3090, 2220], [2360, 2670], [3120, 2660],
    [1890, 2460], [1890, 2660], [3480, 2460], [3480, 2660],
  ];
  for (const [wx, wy] of wildflowerSpots) {
    addProp({ kind: 'wildflower_bush', x: wx, y: wy, radius: 0 });
  }

  // Ancient Pillars & Broken Giant Swords ringing Cổ Kiếm Đàn
  for (let i = 0; i < 12; i++) {
    const ang = (i / 12) * Math.PI * 2 + 0.25;
    if (ang > Math.PI * 0.34 && ang < Math.PI * 0.66) continue;
    const px = cfg.bossAltarCenter.x + Math.cos(ang) * 440;
    const py = cfg.bossAltarCenter.y + Math.sin(ang) * 320;
    addProp({
      kind: i % 2 === 0 ? 'ancient_pillar' : 'broken_sword',
      x: Math.round(px),
      y: Math.round(py),
      radius: 18,
    });
  }

  // Lush Bamboo Clusters across expanded Rừng Trúc Yêu Thú (6000 x 4500!)
  for (let r = 8; r < rows - 6; r += 5) {
    for (let c = 112; c < cols - 5; c += 6) {
      const h = deterministicHash(c * 7, r * 11);
      if (h < 0.44) continue;
      const bx = c * TILE_SIZE + Math.round((h - 0.5) * 52);
      const by = r * TILE_SIZE + Math.round((deterministicHash(r, c) - 0.5) * 48);
      const tile = getTile(Math.floor(bx / TILE_SIZE), Math.floor(by / TILE_SIZE));
      if (tile === TILE_WATER || tile === TILE_BRIDGE || tile === TILE_ROAD_STONE) continue;
      if (cfg.monsterSpawns.some((m) => Math.hypot(m.x - bx, m.y - by) < 96)) continue;
      if (caveAbodes.some(([cx, cy]) => Math.hypot(cx - bx, cy - by) < 170)) continue;
      addProp({
        kind: h > 0.85 ? 'rock_cluster' : 'bamboo_cluster',
        x: bx,
        y: by,
        radius: h > 0.85 ? 18 : 16,
      });
    }
  }

  // Spirit Pines & Peach Trees framing western, southern & northern hills
  for (let r = 8; r < rows - 6; r += 6) {
    for (let c = 20; c < 110; c += 7) {
      const x = c * TILE_SIZE + Math.round(deterministicHash(c, r) * 58);
      const y = r * TILE_SIZE + Math.round(deterministicHash(r, c) * 54);
      const tile = getTile(Math.floor(x / TILE_SIZE), Math.floor(y / TILE_SIZE));
      if (tile !== TILE_GRASS && tile !== TILE_GRASS_FLOWERS) continue;
      if (Math.hypot(x - cfg.safeCenter.x, y - cfg.safeCenter.y) < 820) continue;
      if (Math.hypot(x - cfg.bossAltarCenter.x, y - cfg.bossAltarCenter.y) < 560) continue;
      if (Math.abs(y - 2560) < 150 && x < 2100) continue;
      if (Math.abs(x - 2720) < 380 && y < 2100) continue;
      if (caveAbodes.some(([cx, cy]) => Math.hypot(cx - x, cy - y) < 170)) continue;
      const h = deterministicHash(c * 13, r * 5);
      if (h < 0.46) continue;
      addProp({
        kind: h > 0.88 ? 'rock_cluster' : h > 0.74 ? 'peach_tree' : 'spirit_pine',
        x,
        y,
        radius: 18,
      });
    }
  }

  // 10. Gatherable Field Resources (Linh Thảo & Mỏ Linh Thạch across monster fields + nearby edge!)
  const resources: ResourceNodeConfig[] = [
    // Near East Gate edge so players discover gathering quickly
    { id: 'tv_res_1', kind: 'spirit_herb_node', name: 'Thanh Vân Linh Thảo', x: 3560, y: 2490, rewardStones: 12, rewardTuVi: 24, accentColor: '#2dd4bf' },
    { id: 'tv_res_2', kind: 'spirit_ore_node', name: 'Mỏ Linh Thạch Thanh Ngọc', x: 3610, y: 2680, rewardStones: 20, rewardTuVi: 18, accentColor: '#38bdf8' },
    // Rừng Trúc wild fields
    { id: 'tv_res_3', kind: 'spirit_herb_node', name: 'Trúc Tâm Linh Thảo', x: 3890, y: 2040, rewardStones: 14, rewardTuVi: 26, accentColor: '#34d399' },
    { id: 'tv_res_4', kind: 'spirit_ore_node', name: 'Mỏ Linh Thạch Hạ Phẩm', x: 4160, y: 2880, rewardStones: 22, rewardTuVi: 20, accentColor: '#67e8f9' },
    { id: 'tv_res_5', kind: 'spirit_herb_node', name: 'Ngọc Lộ Linh Thảo', x: 4340, y: 2260, rewardStones: 14, rewardTuVi: 28, accentColor: '#2dd4bf' },
    { id: 'tv_res_6', kind: 'spirit_ore_node', name: 'Mỏ Linh Thạch Tinh Khí', x: 4780, y: 2220, rewardStones: 24, rewardTuVi: 22, accentColor: '#38bdf8' },
    { id: 'tv_res_7', kind: 'spirit_herb_node', name: 'Thanh Vân Linh Thảo', x: 4860, y: 2840, rewardStones: 15, rewardTuVi: 28, accentColor: '#34d399' },
    { id: 'tv_res_8', kind: 'spirit_ore_node', name: 'Mỏ Linh Thạch Trung Phẩm', x: 5220, y: 1820, rewardStones: 26, rewardTuVi: 24, accentColor: '#67e8f9' },
    { id: 'tv_res_9', kind: 'spirit_herb_node', name: 'Bách Niên Linh Thảo', x: 5440, y: 2620, rewardStones: 16, rewardTuVi: 32, accentColor: '#2dd4bf' },
    { id: 'tv_res_10', kind: 'spirit_ore_node', name: 'Mỏ Linh Thạch Cổ Mộ', x: 5180, y: 3340, rewardStones: 26, rewardTuVi: 24, accentColor: '#38bdf8' },
    { id: 'tv_res_11', kind: 'spirit_herb_node', name: 'Thanh Vân Linh Thảo', x: 4480, y: 3560, rewardStones: 15, rewardTuVi: 28, accentColor: '#34d399' },
    { id: 'tv_res_12', kind: 'spirit_ore_node', name: 'Mỏ Linh Thạch Kiếm Trủng', x: 2420, y: 1680, rewardStones: 24, rewardTuVi: 24, accentColor: '#67e8f9' },
    { id: 'tv_res_13', kind: 'spirit_herb_node', name: 'Kiếm Ý Linh Thảo', x: 3040, y: 1680, rewardStones: 16, rewardTuVi: 30, accentColor: '#2dd4bf' },
    { id: 'tv_res_14', kind: 'spirit_ore_node', name: 'Mỏ Linh Thạch Bắc Sơn', x: 1820, y: 1220, rewardStones: 24, rewardTuVi: 24, accentColor: '#38bdf8' },
    { id: 'tv_res_15', kind: 'spirit_herb_node', name: 'Tiên Lộ Linh Thảo', x: 3680, y: 1320, rewardStones: 16, rewardTuVi: 30, accentColor: '#34d399' },
    { id: 'tv_res_16', kind: 'spirit_ore_node', name: 'Mỏ Linh Thạch Động Phủ', x: 1460, y: 920, rewardStones: 26, rewardTuVi: 26, accentColor: '#67e8f9' },
    { id: 'tv_res_17', kind: 'spirit_herb_node', name: 'Linh Thảo Ven Đồi', x: 1580, y: 3420, rewardStones: 14, rewardTuVi: 26, accentColor: '#2dd4bf' },
    { id: 'tv_res_18', kind: 'spirit_ore_node', name: 'Mỏ Linh Thạch Nam Cốc', x: 2740, y: 3680, rewardStones: 22, rewardTuVi: 22, accentColor: '#38bdf8' },
    { id: 'tv_res_19', kind: 'spirit_herb_node', name: 'Thanh Vân Linh Thảo', x: 3640, y: 3780, rewardStones: 15, rewardTuVi: 28, accentColor: '#34d399' },
    { id: 'tv_res_20', kind: 'spirit_ore_node', name: 'Mỏ Linh Thạch Động Phủ', x: 5160, y: 940, rewardStones: 28, rewardTuVi: 28, accentColor: '#67e8f9' },
  ];

  return { zoneId: cfg.id, cols, rows, width, height, tiles, decals, props, resources };
}

// ---------------------------------------------------------------------------
// ZONE 2: HUYỀN BĂNG CỐC (6000 x 4500 px)
// ---------------------------------------------------------------------------
function generateHuyenBangCoc(cfg: PlayableZoneConfig): WorldMapData {
  const { cols, rows, width, height } = cfg;
  const tiles = new Uint8Array(cols * rows);
  const decals = new Uint8Array(cols * rows);

  const setTile = (c: number, r: number, t: number) => {
    if (c >= 0 && c < cols && r >= 0 && r < rows) tiles[r * cols + c] = t;
  };
  const getTile = (c: number, r: number): number => {
    if (c < 0 || c >= cols || r < 0 || r >= rows) return TILE_SNOW;
    return tiles[r * cols + c];
  };

  tiles.fill(TILE_SNOW);

  // Western Frosted Cloud-Sea
  for (let r = 0; r < rows; r++) {
    const shoreCol = Math.round(14 + Math.sin(r * 0.09) * 2.0);
    for (let c = 0; c <= shoreCol; c++) setTile(c, r, TILE_CLOUD_WATER);
  }

  // Glacial stream slicing North-South at col ~128 (x ~4096)
  for (let r = 5; r < rows - 5; r++) {
    const streamCenter = Math.round(128 + Math.sin(r * 0.09) * 3.4);
    for (let dc = -1; dc <= 1; dc++) setTile(streamCenter + dc, r, TILE_WATER);
  }

  // Bến Linh Chu Tuyết Cảng (row 72..78, y ~2400)
  for (let r = 72; r <= 78; r++) {
    for (let c = 14; c <= 25; c++) setTile(c, r, TILE_DOCK_STONE);
  }
  for (let r = 73; r <= 77; r++) {
    for (let c = 12; c <= 14; c++) setTile(c, r, TILE_DOCK_STONE);
  }

  // Safe Outpost Plaza in Tuyết Cảng (center col 49.4, row 75 -> x=1580, y=2400)
  for (let r = 67; r <= 83; r++) {
    for (let c = 40; c <= 59; c++) {
      const dx = (c - 49.4) / 9.6;
      const dy = (r - 75) / 8.2;
      if (dx * dx + dy * dy <= 1.08) setTile(c, r, TILE_DOCK_STONE);
    }
  }

  // Northern Glacial Boss Arena: Hàn Băng Tế Đàn (center col 97.5, row 25.6 -> x=3120, y=820)
  for (let r = 10; r <= 41; r++) {
    for (let c = 76; c <= 119; c++) {
      const dx = c - 97.5;
      const dy = r - 25.6;
      const distSq = dx * dx * 0.65 + dy * dy;
      if (distSq <= 210) {
        if (distSq <= 34 && (Math.abs(dx) <= 1.2 || Math.abs(dy) <= 1.2 || Math.abs(distSq - 26) < 3.2)) {
          setTile(c, r, TILE_ICE_RUNE);
        } else {
          setTile(c, r, TILE_ICE_ALTAR);
        }
      }
    }
  }

  // Frosted Slate Roads & Bridges
  for (let c = 25; c <= 168; c++) {
    const roadR = 75 + Math.round(Math.sin((c - 25) * 0.08) * 1.4);
    for (let dr = -1; dr <= 1; dr++) {
      const cur = getTile(c, roadR + dr);
      setTile(c, roadR + dr, cur === TILE_WATER ? TILE_BRIDGE : TILE_SNOW_PATH);
    }
  }
  for (let r = 39; r <= 76; r++) {
    for (let c = 96; c <= 99; c++) setTile(c, r, TILE_SNOW_PATH);
  }
  for (let c = 122; c <= 135; c++) {
    for (let r = 52; r <= 54; r++) if (getTile(c, r) === TILE_WATER) setTile(c, r, TILE_BRIDGE);
    for (let r = 102; r <= 104; r++) if (getTile(c, r) === TILE_WATER) setTile(c, r, TILE_BRIDGE);
  }

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const t = tiles[r * cols + c];
      const h = deterministicHash(c * 19.7 + 3, r * 31.3 + 9);
      if (t === TILE_SNOW) {
        if (h > 0.76) decals[r * cols + c] = DECAL_SNOW_DRIFT;
        else if (h < 0.08) decals[r * cols + c] = DECAL_PEBBLES;
      } else if (t === TILE_SNOW_PATH || t === TILE_DOCK_STONE || t === TILE_ICE_ALTAR) {
        if (h > 0.83) decals[r * cols + c] = DECAL_STONE_CRACK;
        else if (h < 0.08) decals[r * cols + c] = DECAL_SNOW_DRIFT;
      }
    }
  }

  const props: WorldProp[] = [];
  let propSeq = 1;
  const addProp = (prop: Omit<WorldProp, 'id'>) => {
    props.push({ id: `hb_prop_${propSeq++}`, ...prop });
  };

  addProp({ kind: 'spirit_ship', x: cfg.dockShipPosition.x, y: cfg.dockShipPosition.y, radius: 0, glowColor: 'rgba(125, 211, 252, 0.34)', glowRadius: 96 });
  addProp({ kind: 'ice_palace', x: 1580, y: 2236, radius: 0, colliderW: 126, colliderH: 36, colliderOffsetY: -12, glowColor: 'rgba(56, 189, 248, 0.36)', glowRadius: 108 });
  addProp({ kind: 'snow_tent', x: 1368, y: 2348, radius: 0, colliderW: 54, colliderH: 22, colliderOffsetY: -8, glowColor: 'rgba(125, 211, 252, 0.25)', glowRadius: 56 });
  addProp({ kind: 'snow_tent', x: 1784, y: 2512, radius: 0, colliderW: 54, colliderH: 22, colliderOffsetY: -8, glowColor: 'rgba(125, 211, 252, 0.25)', glowRadius: 56 });
  addProp({ kind: 'frozen_gate', x: 1920, y: 2400, radius: 0, archHalfGap: 48, archPillarRadius: 15, glowColor: 'rgba(125, 211, 252, 0.32)', glowRadius: 88 });
  addProp({ kind: 'frozen_gate', x: 3120, y: 1420, radius: 0, archHalfGap: 48, archPillarRadius: 15, glowColor: 'rgba(125, 211, 252, 0.34)', glowRadius: 92 });
  addProp({ kind: 'ice_crystal_large', x: 1580, y: 2426, radius: 22, glowColor: 'rgba(56, 189, 248, 0.36)', glowRadius: 90 });

  // 2 Frosted Cliff Động Phủ Abodes
  const caves: Array<[number, number]> = [[1380, 740], [5280, 820]];
  for (const [cx, cy] of caves) {
    addProp({ kind: 'cave_abode', x: cx, y: cy, radius: 0, colliderW: 110, colliderH: 36, colliderOffsetY: -12, glowColor: 'rgba(56, 189, 248, 0.38)', glowRadius: 108 });
  }

  for (const [lx, ly] of [
    [590, 2320], [590, 2480], [820, 2340], [820, 2460],
    [1440, 2320], [1720, 2320], [1440, 2490], [1720, 2490],
    [3036, 1520], [3204, 1520], [3980, 2340], [3980, 2460],
  ]) {
    addProp({ kind: 'frost_lantern', x: lx, y: ly, radius: 11, glowColor: 'rgba(125, 211, 252, 0.36)', glowRadius: 58 });
  }

  for (let i = 0; i < 10; i++) {
    const ang = (i / 10) * Math.PI * 2 + 0.32;
    if (ang > Math.PI * 0.34 && ang < Math.PI * 0.66) continue;
    const px = cfg.bossAltarCenter.x + Math.cos(ang) * 410;
    const py = cfg.bossAltarCenter.y + Math.sin(ang) * 300;
    addProp({ kind: i % 2 === 0 ? 'ice_pillar' : 'ice_crystal_large', x: Math.round(px), y: Math.round(py), radius: 20, glowColor: 'rgba(125, 211, 252, 0.32)', glowRadius: 72 });
  }

  for (let r = 8; r < rows - 6; r += 5) {
    for (let c = 20; c < cols - 5; c += 6) {
      const h = deterministicHash(c * 11, r * 17);
      if (h < 0.46) continue;
      const x = c * TILE_SIZE + Math.round((h - 0.5) * 52);
      const y = r * TILE_SIZE + Math.round((deterministicHash(r, c) - 0.5) * 48);
      if (getTile(Math.floor(x / TILE_SIZE), Math.floor(y / TILE_SIZE)) !== TILE_SNOW) continue;
      if (Math.hypot(x - cfg.safeCenter.x, y - cfg.safeCenter.y) < 380) continue;
      if (Math.hypot(x - cfg.bossAltarCenter.x, y - cfg.bossAltarCenter.y) < 480) continue;
      if (caves.some(([cx, cy]) => Math.hypot(cx - x, cy - y) < 170)) continue;
      if (cfg.monsterSpawns.some((m) => Math.hypot(m.x - x, m.y - y) < 96)) continue;

      if (h > 0.91) {
        addProp({ kind: 'snow_lotus', x, y, radius: 0, glowColor: 'rgba(125, 211, 252, 0.30)', glowRadius: 34 });
      } else if (h > 0.82) {
        addProp({ kind: 'ice_crystal_large', x, y, radius: 18, glowColor: 'rgba(56, 189, 248, 0.28)', glowRadius: 68 });
      } else if (h > 0.70) {
        addProp({ kind: 'ice_crystal_small', x, y, radius: 13, glowColor: 'rgba(125, 211, 252, 0.24)', glowRadius: 48 });
      } else {
        addProp({ kind: 'snow_pine', x, y, radius: 17 });
      }
    }
  }

  const resources: ResourceNodeConfig[] = [
    { id: 'hb_res_1', kind: 'spirit_herb_node', name: 'Tuyết Liên Linh Thảo', x: 2140, y: 2320, rewardStones: 18, rewardTuVi: 36, accentColor: '#7dd3fc' },
    { id: 'hb_res_2', kind: 'spirit_ore_node', name: 'Mỏ Hàn Băng Linh Thạch', x: 2220, y: 2540, rewardStones: 28, rewardTuVi: 28, accentColor: '#38bdf8' },
    { id: 'hb_res_3', kind: 'spirit_herb_node', name: 'Băng Tâm Linh Thảo', x: 2740, y: 1860, rewardStones: 20, rewardTuVi: 38, accentColor: '#7dd3fc' },
    { id: 'hb_res_4', kind: 'spirit_ore_node', name: 'Mỏ Huyền Băng Tinh', x: 2940, y: 2920, rewardStones: 30, rewardTuVi: 30, accentColor: '#38bdf8' },
    { id: 'hb_res_5', kind: 'spirit_herb_node', name: 'Tuyết Liên Linh Thảo', x: 3560, y: 2180, rewardStones: 20, rewardTuVi: 40, accentColor: '#7dd3fc' },
    { id: 'hb_res_6', kind: 'spirit_ore_node', name: 'Mỏ Hàn Băng Linh Thạch', x: 3780, y: 2680, rewardStones: 30, rewardTuVi: 32, accentColor: '#38bdf8' },
    { id: 'hb_res_7', kind: 'spirit_herb_node', name: 'Băng Phách Linh Thảo', x: 4320, y: 2240, rewardStones: 22, rewardTuVi: 42, accentColor: '#7dd3fc' },
    { id: 'hb_res_8', kind: 'spirit_ore_node', name: 'Mỏ Huyền Băng Tinh', x: 4780, y: 1740, rewardStones: 32, rewardTuVi: 34, accentColor: '#38bdf8' },
    { id: 'hb_res_9', kind: 'spirit_herb_node', name: 'Thiên Sơn Tuyết Liên', x: 4860, y: 2940, rewardStones: 22, rewardTuVi: 42, accentColor: '#7dd3fc' },
    { id: 'hb_res_10', kind: 'spirit_ore_node', name: 'Mỏ Hàn Băng Linh Thạch', x: 5360, y: 2480, rewardStones: 34, rewardTuVi: 36, accentColor: '#38bdf8' },
    { id: 'hb_res_11', kind: 'spirit_herb_node', name: 'Tuyết Liên Linh Thảo', x: 4540, y: 3620, rewardStones: 20, rewardTuVi: 40, accentColor: '#7dd3fc' },
    { id: 'hb_res_12', kind: 'spirit_ore_node', name: 'Mỏ Linh Thạch Tuyết Vực', x: 2640, y: 3440, rewardStones: 30, rewardTuVi: 32, accentColor: '#38bdf8' },
    { id: 'hb_res_13', kind: 'spirit_herb_node', name: 'Băng Tâm Linh Thảo', x: 2460, y: 1180, rewardStones: 22, rewardTuVi: 42, accentColor: '#7dd3fc' },
    { id: 'hb_res_14', kind: 'spirit_ore_node', name: 'Mỏ Huyền Băng Tinh', x: 3780, y: 1160, rewardStones: 32, rewardTuVi: 34, accentColor: '#38bdf8' },
    { id: 'hb_res_15', kind: 'spirit_herb_node', name: 'Tuyết Liên Động Phủ', x: 1480, y: 900, rewardStones: 24, rewardTuVi: 44, accentColor: '#7dd3fc' },
    { id: 'hb_res_16', kind: 'spirit_ore_node', name: 'Mỏ Linh Thạch Động Phủ', x: 5180, y: 960, rewardStones: 36, rewardTuVi: 36, accentColor: '#38bdf8' },
  ];

  return { zoneId: cfg.id, cols, rows, width, height, tiles, decals, props, resources };
}

// ---------------------------------------------------------------------------
// ZONE 3: XÍCH HỎA HOANG MẠC (6000 x 4500 px · Cảnh giới Kim Đan!)
// ---------------------------------------------------------------------------
function generateXichHoaHoangMac(cfg: PlayableZoneConfig): WorldMapData {
  const { cols, rows, width, height } = cfg;
  const tiles = new Uint8Array(cols * rows);
  const decals = new Uint8Array(cols * rows);

  const setTile = (c: number, r: number, t: number) => {
    if (c >= 0 && c < cols && r >= 0 && r < rows) tiles[r * cols + c] = t;
  };
  const getTile = (c: number, r: number): number => {
    if (c < 0 || c >= cols || r < 0 || r >= rows) return TILE_DESERT_SAND;
    return tiles[r * cols + c];
  };

  // 1. Base red-orange desert sand & patches of black volcanic basalt rock
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const wave = Math.sin(c * 0.08 + r * 0.06) + Math.cos(c * 0.14 - r * 0.11);
      tiles[r * cols + c] = wave > 1.05 ? TILE_VOLCANIC_ROCK : TILE_DESERT_SAND;
    }
  }

  // 2. Western Cloud-Sea along cols 0..14
  for (let r = 0; r < rows; r++) {
    const shoreCol = Math.round(14 + Math.sin(r * 0.09) * 2.0);
    for (let c = 0; c <= shoreCol; c++) setTile(c, r, TILE_CLOUD_WATER);
  }

  // 3. Flowing Glowing Lava River slicing North-to-South through the desert (col ~130, x ~4160)
  // Plus a branching fiery magma channel in the south-west desert!
  for (let r = 4; r < rows - 4; r++) {
    const lavaCenter = Math.round(130 + Math.sin(r * 0.085) * 4.5);
    for (let dc = -2; dc <= 2; dc++) {
      const tc = lavaCenter + dc;
      if (Math.abs(dc) === 2) {
        setTile(tc, r, TILE_VOLCANIC_ROCK);
      } else {
        setTile(tc, r, TILE_LAVA);
      }
    }
  }
  // Secondary lava tributary curving across SE desert (rows 105..112)
  for (let c = 76; c <= 130; c++) {
    const lr = Math.round(112 + Math.sin(c * 0.1) * 3.0);
    setTile(c, lr, TILE_LAVA);
    setTile(c, lr + 1, TILE_LAVA);
    setTile(c, lr - 1, TILE_VOLCANIC_ROCK);
    setTile(c, lr + 2, TILE_VOLCANIC_ROCK);
  }

  // 4. Bến Linh Chu Xích Hỏa (rows 72..78, y ~2400)
  for (let r = 72; r <= 78; r++) {
    for (let c = 14; c <= 25; c++) setTile(c, r, TILE_DOCK_STONE);
  }
  for (let r = 73; r <= 77; r++) {
    for (let c = 12; c <= 14; c++) setTile(c, r, TILE_DOCK_STONE);
  }

  // 5. Safe Outpost Courtyard around Hỏa Thần Điện (center col 49.4, row 75 -> x=1580, y=2400)
  for (let r = 66; r <= 84; r++) {
    for (let c = 39; c <= 60; c++) {
      const dx = (c - 49.4) / 10.2;
      const dy = (r - 75) / 8.8;
      if (dx * dx + dy * dy <= 1.08) setTile(c, r, TILE_DESERT_ROAD);
    }
  }

  // 6. Northern Volcanic Boss Arena: Hỏa Thần Đàn (center col 98.75, row 25.6 -> x=3160, y=820)
  for (let r = 9; r <= 42; r++) {
    for (let c = 76; c <= 121; c++) {
      const dx = c - 98.75;
      const dy = r - 25.6;
      const distSq = dx * dx * 0.65 + dy * dy;
      if (distSq <= 215) {
        if (distSq <= 36 && (Math.abs(dx) <= 1.2 || Math.abs(dy) <= 1.2 || Math.abs(distSq - 28) < 3.4)) {
          setTile(c, r, TILE_LAVA_RUNE);
        } else {
          setTile(c, r, TILE_LAVA_ALTAR);
        }
      }
    }
  }

  // 7. Scorched Desert Roads & Ancient Stone Bridges over Flowing Lava!
  for (let c = 25; c <= 170; c++) {
    const roadR = 75 + Math.round(Math.sin((c - 25) * 0.08) * 1.4);
    for (let dr = -1; dr <= 1; dr++) {
      const cur = getTile(c, roadR + dr);
      setTile(c, roadR + dr, cur === TILE_LAVA ? TILE_DESERT_BRIDGE : TILE_DESERT_ROAD);
    }
  }
  // North Road to Hỏa Thần Đàn
  for (let r = 39; r <= 76; r++) {
    for (let c = 97; c <= 100; c++) setTile(c, r, TILE_DESERT_ROAD);
  }
  // Upper & Lower Ancient Stone Bridges over the main lava river
  for (let c = 123; c <= 138; c++) {
    for (let r = 52; r <= 54; r++) if (getTile(c, r) === TILE_LAVA) setTile(c, r, TILE_DESERT_BRIDGE);
    for (let r = 98; r <= 100; r++) if (getTile(c, r) === TILE_LAVA) setTile(c, r, TILE_DESERT_BRIDGE);
  }
  // Stone Bridge across southern lava tributary (col 97..100)
  for (let r = 106; r <= 118; r++) {
    for (let c = 97; c <= 100; c++) {
      if (getTile(c, r) === TILE_LAVA) setTile(c, r, TILE_DESERT_BRIDGE);
    }
  }

  // 8. Desert Cracks & Pebbles Micro-Decals
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const t = tiles[r * cols + c];
      const h = deterministicHash(c * 23.1 + 7, r * 17.7 + 3);
      if (t === TILE_DESERT_SAND || t === TILE_VOLCANIC_ROCK) {
        if (h > 0.80) decals[r * cols + c] = DECAL_DESERT_CRACK;
        else if (h < 0.08) decals[r * cols + c] = DECAL_PEBBLES;
      } else if (t === TILE_DESERT_ROAD || t === TILE_LAVA_ALTAR) {
        if (h > 0.85) decals[r * cols + c] = DECAL_STONE_CRACK;
      }
    }
  }

  // 9. Zone 3 Props: Hỏa Thần Điện, Fire Pillars, Half-Buried Desert Ruins, Qi Cacti & Scorched Trees!
  const props: WorldProp[] = [];
  let propSeq = 1;
  const addProp = (prop: Omit<WorldProp, 'id'>) => {
    props.push({ id: `xh_prop_${propSeq++}`, ...prop });
  };

  // Linh Chu docked at West Pier
  addProp({ kind: 'spirit_ship', x: cfg.dockShipPosition.x, y: cfg.dockShipPosition.y, radius: 0, glowColor: 'rgba(251, 146, 60, 0.34)', glowRadius: 96 });

  // Hỏa Thần Điện (Majestic Red-Gold Flame Temple crowning Outpost!)
  addProp({
    kind: 'fire_temple',
    x: 1580,
    y: 2232,
    radius: 0,
    colliderW: 146,
    colliderH: 40,
    colliderOffsetY: -14,
    glowColor: 'rgba(249, 115, 22, 0.42)',
    glowRadius: 124,
  });

  // Flanking Fire Pillars lighting dock, Hỏa Thần Điện & lava bridge approaches
  const firePillars: Array<[number, number]> = [
    [590, 2320], [590, 2480], [820, 2340], [820, 2460],
    [1420, 2300], [1740, 2300], [1420, 2500], [1740, 2500],
    [1920, 2320], [1920, 2480],
    [3060, 1520], [3260, 1520],
    [3980, 2320], [3980, 2480], [4340, 2320], [4340, 2480],
  ];
  for (const [fx, fy] of firePillars) {
    addProp({ kind: 'fire_pillar', x: fx, y: fy, radius: 14, glowColor: 'rgba(249, 115, 22, 0.42)', glowRadius: 72 });
  }

  // Half-buried Ancient Desert City Ruins scattered across the dunes
  const ruins: Array<[number, number]> = [
    [1360, 2560], [1820, 2200], [2280, 2140], [2440, 2660],
    [2880, 2240], [2980, 2780], [3560, 2060], [3620, 2860],
    [4740, 2220], [4920, 2840], [5320, 1980], [2380, 3260],
  ];
  for (const [rx, ry] of ruins) {
    addProp({
      kind: 'desert_ruin',
      x: rx,
      y: ry,
      radius: 0,
      colliderW: 78,
      colliderH: 26,
      colliderOffsetY: -8,
    });
  }

  // 2 Volcanic Cliff Động Phủ Abodes
  const caves: Array<[number, number]> = [[1420, 740], [5260, 820]];
  for (const [cx, cy] of caves) {
    addProp({ kind: 'cave_abode', x: cx, y: cy, radius: 0, colliderW: 110, colliderH: 36, colliderOffsetY: -12, glowColor: 'rgba(249, 115, 22, 0.40)', glowRadius: 112 });
  }

  // Ring of Blazing Fire Pillars around Hỏa Thần Đàn Boss Arena
  for (let i = 0; i < 10; i++) {
    const ang = (i / 10) * Math.PI * 2 + 0.3;
    if (ang > Math.PI * 0.34 && ang < Math.PI * 0.66) continue;
    const px = cfg.bossAltarCenter.x + Math.cos(ang) * 420;
    const py = cfg.bossAltarCenter.y + Math.sin(ang) * 300;
    addProp({ kind: 'fire_pillar', x: Math.round(px), y: Math.round(py), radius: 16, glowColor: 'rgba(251, 146, 60, 0.44)', glowRadius: 82 });
  }

  // Scattered Qi Cacti, Scorched Dead Trees & Volcanic Rocks across 6000 x 4500 desert
  for (let r = 8; r < rows - 6; r += 5) {
    for (let c = 20; c < cols - 5; c += 6) {
      const h = deterministicHash(c * 13, r * 19);
      if (h < 0.48) continue;
      const x = c * TILE_SIZE + Math.round((h - 0.5) * 52);
      const y = r * TILE_SIZE + Math.round((deterministicHash(r, c) - 0.5) * 48);
      const tile = getTile(Math.floor(x / TILE_SIZE), Math.floor(y / TILE_SIZE));
      if (tile !== TILE_DESERT_SAND && tile !== TILE_VOLCANIC_ROCK) continue;
      if (Math.hypot(x - cfg.safeCenter.x, y - cfg.safeCenter.y) < 420) continue;
      if (Math.hypot(x - cfg.bossAltarCenter.x, y - cfg.bossAltarCenter.y) < 490) continue;
      if (ruins.some(([rx, ry]) => Math.hypot(rx - x, ry - y) < 120)) continue;
      if (caves.some(([cx, cy]) => Math.hypot(cx - x, cy - y) < 170)) continue;
      if (cfg.monsterSpawns.some((m) => Math.hypot(m.x - x, m.y - y) < 96)) continue;

      if (h > 0.84) {
        addProp({ kind: 'qi_cactus', x, y, radius: 13, glowColor: 'rgba(250, 204, 21, 0.24)', glowRadius: 42 });
      } else if (h > 0.67) {
        addProp({ kind: 'scorched_tree', x, y, radius: 16 });
      } else {
        addProp({ kind: 'rock_cluster', x, y, radius: 17 });
      }
    }
  }

  // 10. Gatherable Desert Resources (Xích Hỏa Linh Thảo & Mỏ Hỏa Linh Thạch!)
  const resources: ResourceNodeConfig[] = [
    { id: 'xh_res_1', kind: 'spirit_herb_node', name: 'Xích Hỏa Linh Thảo', x: 2120, y: 2320, rewardStones: 24, rewardTuVi: 48, accentColor: '#fb923c' },
    { id: 'xh_res_2', kind: 'spirit_ore_node', name: 'Mỏ Viêm Tinh Linh Thạch', x: 2240, y: 2540, rewardStones: 36, rewardTuVi: 38, accentColor: '#f97316' },
    { id: 'xh_res_3', kind: 'spirit_herb_node', name: 'Hỏa Liên Thảo', x: 2760, y: 1880, rewardStones: 26, rewardTuVi: 52, accentColor: '#fb923c' },
    { id: 'xh_res_4', kind: 'spirit_ore_node', name: 'Mỏ Xích Hỏa Linh Khoáng', x: 2920, y: 2920, rewardStones: 38, rewardTuVi: 40, accentColor: '#f97316' },
    { id: 'xh_res_5', kind: 'spirit_herb_node', name: 'Xích Hỏa Linh Thảo', x: 3580, y: 2200, rewardStones: 26, rewardTuVi: 52, accentColor: '#fb923c' },
    { id: 'xh_res_6', kind: 'spirit_ore_node', name: 'Mỏ Dung Nham Linh Thạch', x: 3820, y: 2680, rewardStones: 40, rewardTuVi: 42, accentColor: '#f97316' },
    { id: 'xh_res_7', kind: 'spirit_herb_node', name: 'Viêm Dương Linh Thảo', x: 4480, y: 2220, rewardStones: 28, rewardTuVi: 56, accentColor: '#fb923c' },
    { id: 'xh_res_8', kind: 'spirit_ore_node', name: 'Mỏ Viêm Tinh Linh Thạch', x: 4820, y: 1740, rewardStones: 42, rewardTuVi: 44, accentColor: '#f97316' },
    { id: 'xh_res_9', kind: 'spirit_herb_node', name: 'Hỏa Liên Thảo', x: 4880, y: 2940, rewardStones: 28, rewardTuVi: 56, accentColor: '#fb923c' },
    { id: 'xh_res_10', kind: 'spirit_ore_node', name: 'Mỏ Xích Hỏa Linh Khoáng', x: 5380, y: 2480, rewardStones: 44, rewardTuVi: 46, accentColor: '#f97316' },
    { id: 'xh_res_11', kind: 'spirit_herb_node', name: 'Xích Hỏa Linh Thảo', x: 4640, y: 3640, rewardStones: 28, rewardTuVi: 54, accentColor: '#fb923c' },
    { id: 'xh_res_12', kind: 'spirit_ore_node', name: 'Mỏ Dung Nham Linh Thạch', x: 2640, y: 3440, rewardStones: 38, rewardTuVi: 42, accentColor: '#f97316' },
    { id: 'xh_res_13', kind: 'spirit_herb_node', name: 'Viêm Dương Linh Thảo', x: 2480, y: 1180, rewardStones: 30, rewardTuVi: 58, accentColor: '#fb923c' },
    { id: 'xh_res_14', kind: 'spirit_ore_node', name: 'Mỏ Viêm Tinh Linh Thạch', x: 3820, y: 1180, rewardStones: 42, rewardTuVi: 44, accentColor: '#f97316' },
    { id: 'xh_res_15', kind: 'spirit_herb_node', name: 'Hỏa Thảo Động Phủ', x: 1500, y: 900, rewardStones: 32, rewardTuVi: 60, accentColor: '#fb923c' },
    { id: 'xh_res_16', kind: 'spirit_ore_node', name: 'Mỏ Linh Thạch Động Phủ', x: 5160, y: 980, rewardStones: 46, rewardTuVi: 48, accentColor: '#f97316' },
  ];

  return { zoneId: cfg.id, cols, rows, width, height, tiles, decals, props, resources };
}

// ---------------------------------------------------------------------------
// ZONE 4: VẠN ĐỘC ĐẦM LẦY (6000 x 4500 px · Cảnh giới Nguyên Anh!)
// ---------------------------------------------------------------------------
function generateVanDocDamLay(cfg: PlayableZoneConfig): WorldMapData {
  const { cols, rows, width, height } = cfg;
  const tiles = new Uint8Array(cols * rows);
  const decals = new Uint8Array(cols * rows);

  const setTile = (c: number, r: number, t: number) => {
    if (c >= 0 && c < cols && r >= 0 && r < rows) tiles[r * cols + c] = t;
  };
  const getTile = (c: number, r: number): number => {
    if (c < 0 || c >= cols || r < 0 || r >= rows) return TILE_MARSH_MUD;
    return tiles[r * cols + c];
  };

  // 1. Dark damp marsh earth base
  tiles.fill(TILE_MARSH_MUD);

  // 2. Western Cloud-Sea along cols 0..14
  for (let r = 0; r < rows; r++) {
    const shoreCol = Math.round(14 + Math.sin(r * 0.09) * 2.0);
    for (let c = 0; c <= shoreCol; c++) setTile(c, r, TILE_CLOUD_WATER);
  }

  // 3. Bubbling Emerald-Green Poison Lakes & Winding Venom Channel across the swamp!
  for (let r = 4; r < rows - 4; r++) {
    const channelC = Math.round(129 + Math.sin(r * 0.08) * 5.0);
    for (let dc = -2; dc <= 2; dc++) setTile(channelC + dc, r, TILE_POISON_WATER);
  }
  const poisonLakes: Array<{ cx: number; cy: number; rx: number; ry: number }> = [
    { cx: 74, cy: 58, rx: 11, ry: 7 },
    { cx: 80, cy: 96, rx: 13, ry: 8 },
    { cx: 112, cy: 56, rx: 10, ry: 7 },
    { cx: 114, cy: 102, rx: 12, ry: 8 },
    { cx: 156, cy: 54, rx: 11, ry: 8 },
    { cx: 158, cy: 104, rx: 12, ry: 8 },
    { cx: 52, cy: 108, rx: 10, ry: 7 },
  ];
  for (const lake of poisonLakes) {
    for (let r = Math.max(4, lake.cy - lake.ry); r <= Math.min(rows - 5, lake.cy + lake.ry); r++) {
      for (let c = Math.max(16, lake.cx - lake.rx); c <= Math.min(cols - 5, lake.cx + lake.rx); c++) {
        const dx = (c - lake.cx) / lake.rx;
        const dy = (r - lake.cy) / lake.ry;
        const wobble = Math.sin(c * 0.4 + r * 0.35) * 0.14;
        if (dx * dx + dy * dy <= 1.0 + wobble) {
          setTile(c, r, TILE_POISON_WATER);
        }
      }
    }
  }

  // 4. Bến Linh Chu Vạn Độc (rows 72..78, y ~2400)
  for (let r = 72; r <= 78; r++) {
    for (let c = 14; c <= 25; c++) setTile(c, r, TILE_DOCK_STONE);
  }
  for (let r = 73; r <= 77; r++) {
    for (let c = 12; c <= 14; c++) setTile(c, r, TILE_DOCK_STONE);
  }

  // 5. Safe Stilt Mound Plaza for Vạn Độc Môn (center col 49.4, row 75 -> x=1580, y=2400)
  for (let r = 66; r <= 84; r++) {
    for (let c = 39; c <= 60; c++) {
      const dx = (c - 49.4) / 10.2;
      const dy = (r - 75) / 8.8;
      if (dx * dx + dy * dy <= 1.08) setTile(c, r, TILE_MARSH_PATH);
    }
  }

  // 6. Northern Boss Arena: Cửu U Độc Đàn (center col 98.75, row 25.6 -> x=3160, y=820)
  for (let r = 9; r <= 42; r++) {
    for (let c = 76; c <= 121; c++) {
      const dx = c - 98.75;
      const dy = r - 25.6;
      const distSq = dx * dx * 0.65 + dy * dy;
      if (distSq <= 215) {
        if (distSq <= 36 && (Math.abs(dx) <= 1.2 || Math.abs(dy) <= 1.2 || Math.abs(distSq - 28) < 3.4)) {
          setTile(c, r, TILE_MARSH_RUNE);
        } else {
          setTile(c, r, TILE_MARSH_ALTAR);
        }
      }
    }
  }

  // 7. Marsh Paths & Rotting Wooden Plank Bridges connecting dry mounds over poison lakes!
  for (let c = 25; c <= 170; c++) {
    const roadR = 75 + Math.round(Math.sin((c - 25) * 0.08) * 1.4);
    for (let dr = -1; dr <= 1; dr++) {
      const cur = getTile(c, roadR + dr);
      setTile(c, roadR + dr, cur === TILE_POISON_WATER ? TILE_MARSH_BRIDGE : TILE_MARSH_PATH);
    }
  }
  // North Road to Cửu U Độc Đàn
  for (let r = 39; r <= 76; r++) {
    for (let c = 97; c <= 100; c++) {
      const cur = getTile(c, r);
      setTile(c, r, cur === TILE_POISON_WATER ? TILE_MARSH_BRIDGE : TILE_MARSH_PATH);
    }
  }
  // Extra Wooden Plank Bridges across poison channels & lakes
  for (let c = 122; c <= 138; c++) {
    for (let r = 52; r <= 54; r++) if (getTile(c, r) === TILE_POISON_WATER) setTile(c, r, TILE_MARSH_BRIDGE);
    for (let r = 98; r <= 100; r++) if (getTile(c, r) === TILE_POISON_WATER) setTile(c, r, TILE_MARSH_BRIDGE);
  }
  // Cross-lake wooden bridges over western & southern poison lakes
  for (let c = 62; c <= 88; c++) {
    for (let r = 57; r <= 59; r++) if (getTile(c, r) === TILE_POISON_WATER) setTile(c, r, TILE_MARSH_BRIDGE);
    for (let r = 95; r <= 97; r++) if (getTile(c, r) === TILE_POISON_WATER) setTile(c, r, TILE_MARSH_BRIDGE);
  }

  // 8. Marsh Moss & Mud Decals
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const t = tiles[r * cols + c];
      const h = deterministicHash(c * 29.3 + 5, r * 13.7 + 11);
      if (t === TILE_MARSH_MUD) {
        if (h > 0.78) decals[r * cols + c] = DECAL_MARSH_MOSS;
        else if (h < 0.08) decals[r * cols + c] = DECAL_PEBBLES;
      } else if (t === TILE_MARSH_PATH || t === TILE_MARSH_ALTAR) {
        if (h > 0.84) decals[r * cols + c] = DECAL_MOSS_PATCH;
      }
    }
  }

  // 9. Zone 4 Props: Vạn Độc Môn Stilt Hall, Eerie Green Lanterns, Giant Glowing Mushrooms, Weeping Willows & Tangled Roots!
  const props: WorldProp[] = [];
  let propSeq = 1;
  const addProp = (prop: Omit<WorldProp, 'id'>) => {
    props.push({ id: `vd_prop_${propSeq++}`, ...prop });
  };

  addProp({ kind: 'spirit_ship', x: cfg.dockShipPosition.x, y: cfg.dockShipPosition.y, radius: 0, glowColor: 'rgba(74, 222, 128, 0.34)', glowRadius: 96 });

  // Vạn Độc Môn (Ancient Wooden Stilt Hall hung with eerie green spirit lanterns!)
  addProp({
    kind: 'venom_hall',
    x: 1580,
    y: 2232,
    radius: 0,
    colliderW: 146,
    colliderH: 40,
    colliderOffsetY: -14,
    glowColor: 'rgba(74, 222, 128, 0.38)',
    glowRadius: 122,
  });

  // Eerie Green Lanterns along dock, Vạn Độc Môn & plank bridges
  for (const [lx, ly] of [
    [590, 2320], [590, 2480], [820, 2340], [820, 2460],
    [1420, 2300], [1740, 2300], [1420, 2500], [1740, 2500],
    [1920, 2320], [1920, 2480],
    [3060, 1520], [3260, 1520],
    [3960, 2320], [3960, 2480], [4340, 2320], [4340, 2480],
  ]) {
    addProp({ kind: 'green_lantern', x: lx, y: ly, radius: 11, glowColor: 'rgba(74, 222, 128, 0.40)', glowRadius: 64 });
  }

  // 2 Mossy Cliff Động Phủ Abodes
  const caves: Array<[number, number]> = [[1420, 740], [5260, 820]];
  for (const [cx, cy] of caves) {
    addProp({ kind: 'cave_abode', x: cx, y: cy, radius: 0, colliderW: 110, colliderH: 36, colliderOffsetY: -12, glowColor: 'rgba(74, 222, 128, 0.38)', glowRadius: 112 });
  }

  // Ring of Giant Glowing Mushrooms & Green Lanterns around Cửu U Độc Đàn
  for (let i = 0; i < 10; i++) {
    const ang = (i / 10) * Math.PI * 2 + 0.3;
    if (ang > Math.PI * 0.34 && ang < Math.PI * 0.66) continue;
    const px = cfg.bossAltarCenter.x + Math.cos(ang) * 420;
    const py = cfg.bossAltarCenter.y + Math.sin(ang) * 300;
    addProp({
      kind: i % 2 === 0 ? 'glowing_mushroom' : 'green_lantern',
      x: Math.round(px),
      y: Math.round(py),
      radius: 16,
      glowColor: i % 2 === 0 ? 'rgba(192, 132, 252, 0.38)' : 'rgba(74, 222, 128, 0.40)',
      glowRadius: 72,
    });
  }

  // Scattered Giant Glowing Mushrooms, Weeping Willows & Tangled Ancient Marsh Roots
  for (let r = 8; r < rows - 6; r += 5) {
    for (let c = 20; c < cols - 5; c += 6) {
      const h = deterministicHash(c * 17, r * 13);
      if (h < 0.46) continue;
      const x = c * TILE_SIZE + Math.round((h - 0.5) * 52);
      const y = r * TILE_SIZE + Math.round((deterministicHash(r, c) - 0.5) * 48);
      if (getTile(Math.floor(x / TILE_SIZE), Math.floor(y / TILE_SIZE)) !== TILE_MARSH_MUD) continue;
      if (Math.hypot(x - cfg.safeCenter.x, y - cfg.safeCenter.y) < 380) continue;
      if (Math.hypot(x - cfg.bossAltarCenter.x, y - cfg.bossAltarCenter.y) < 480) continue;
      if (caves.some(([cx, cy]) => Math.hypot(cx - x, cy - y) < 170)) continue;
      if (cfg.monsterSpawns.some((m) => Math.hypot(m.x - x, m.y - y) < 96)) continue;

      if (h > 0.80) {
        addProp({
          kind: 'glowing_mushroom',
          x,
          y,
          radius: 14,
          glowColor: h > 0.90 ? 'rgba(192, 132, 252, 0.34)' : 'rgba(74, 222, 128, 0.34)',
          glowRadius: 56,
        });
      } else if (h > 0.62) {
        addProp({ kind: 'weeping_willow', x, y, radius: 18 });
      } else {
        addProp({ kind: 'marsh_roots', x, y, radius: 14 });
      }
    }
  }

  // 10. Gatherable Marsh Resources (U Minh Độc Thảo & Mỏ Bích Ngọc Linh Thạch)
  const resources: ResourceNodeConfig[] = [
    { id: 'vd_res_1', kind: 'spirit_herb_node', name: 'U Minh Độc Thảo', x: 2120, y: 2320, rewardStones: 30, rewardTuVi: 62, accentColor: '#4ade80' },
    { id: 'vd_res_2', kind: 'spirit_ore_node', name: 'Mỏ Bích Ngọc Linh Thạch', x: 2240, y: 2540, rewardStones: 44, rewardTuVi: 48, accentColor: '#c084fc' },
    { id: 'vd_res_3', kind: 'spirit_herb_node', name: 'Tử Độc Linh Chi', x: 2820, y: 2120, rewardStones: 32, rewardTuVi: 66, accentColor: '#c084fc' },
    { id: 'vd_res_4', kind: 'spirit_ore_node', name: 'Mỏ U Minh Linh Khoáng', x: 2920, y: 2740, rewardStones: 48, rewardTuVi: 52, accentColor: '#4ade80' },
    { id: 'vd_res_5', kind: 'spirit_herb_node', name: 'U Minh Độc Thảo', x: 3560, y: 2220, rewardStones: 32, rewardTuVi: 66, accentColor: '#4ade80' },
    { id: 'vd_res_6', kind: 'spirit_ore_node', name: 'Mỏ Bích Ngọc Linh Thạch', x: 3780, y: 2680, rewardStones: 48, rewardTuVi: 52, accentColor: '#c084fc' },
    { id: 'vd_res_7', kind: 'spirit_herb_node', name: 'Vạn Niên Độc Thảo', x: 4480, y: 2240, rewardStones: 36, rewardTuVi: 72, accentColor: '#4ade80' },
    { id: 'vd_res_8', kind: 'spirit_ore_node', name: 'Mỏ U Minh Linh Khoáng', x: 4820, y: 1740, rewardStones: 52, rewardTuVi: 56, accentColor: '#c084fc' },
    { id: 'vd_res_9', kind: 'spirit_herb_node', name: 'Tử Độc Linh Chi', x: 4860, y: 2920, rewardStones: 36, rewardTuVi: 72, accentColor: '#c084fc' },
    { id: 'vd_res_10', kind: 'spirit_ore_node', name: 'Mỏ Bích Ngọc Linh Thạch', x: 5380, y: 2480, rewardStones: 54, rewardTuVi: 58, accentColor: '#4ade80' },
    { id: 'vd_res_11', kind: 'spirit_herb_node', name: 'U Minh Độc Thảo', x: 4620, y: 3640, rewardStones: 34, rewardTuVi: 68, accentColor: '#4ade80' },
    { id: 'vd_res_12', kind: 'spirit_ore_node', name: 'Mỏ U Minh Linh Khoáng', x: 2640, y: 3560, rewardStones: 48, rewardTuVi: 52, accentColor: '#c084fc' },
    { id: 'vd_res_13', kind: 'spirit_herb_node', name: 'Vạn Niên Độc Thảo', x: 2480, y: 1180, rewardStones: 36, rewardTuVi: 74, accentColor: '#4ade80' },
    { id: 'vd_res_14', kind: 'spirit_ore_node', name: 'Mỏ Bích Ngọc Linh Thạch', x: 3820, y: 1180, rewardStones: 52, rewardTuVi: 56, accentColor: '#c084fc' },
    { id: 'vd_res_15', kind: 'spirit_herb_node', name: 'Độc Thảo Động Phủ', x: 1500, y: 900, rewardStones: 38, rewardTuVi: 76, accentColor: '#4ade80' },
    { id: 'vd_res_16', kind: 'spirit_ore_node', name: 'Mỏ Linh Thạch Động Phủ', x: 5160, y: 980, rewardStones: 56, rewardTuVi: 60, accentColor: '#c084fc' },
  ];

  return { zoneId: cfg.id, cols, rows, width, height, tiles, decals, props, resources };
}

// ---------------------------------------------------------------------------
// ZONE 5: LÔI MINH SƠN MẠCH (6000 x 4500 px · Cảnh giới Hóa Thần!)
// ---------------------------------------------------------------------------
function generateLoiMinhSonMach(cfg: PlayableZoneConfig): WorldMapData {
  const { cols, rows, width, height } = cfg;
  const tiles = new Uint8Array(cols * rows);
  const decals = new Uint8Array(cols * rows);

  const setTile = (c: number, r: number, t: number) => {
    if (c >= 0 && c < cols && r >= 0 && r < rows) tiles[r * cols + c] = t;
  };
  const getTile = (c: number, r: number): number => {
    if (c < 0 || c >= cols || r < 0 || r >= rows) return TILE_THUNDER_STONE;
    return tiles[r * cols + c];
  };

  tiles.fill(TILE_THUNDER_STONE);

  // 1. Western Stormy Cloud-Sea
  for (let r = 0; r < rows; r++) {
    const shoreCol = Math.round(14 + Math.sin(r * 0.09) * 2.0);
    for (let c = 0; c <= shoreCol; c++) setTile(c, r, TILE_CLOUD_WATER);
  }

  // 2. Glowing Blue-Violet Electric Ground Fissures (veins crisscrossing the peaks!)
  for (let r = 6; r < rows - 6; r++) {
    for (let c = 20; c < cols - 4; c++) {
      const waveA = Math.sin(c * 0.14 + Math.sin(r * 0.08) * 2.4);
      const waveB = Math.cos(r * 0.16 - c * 0.07);
      if (Math.abs(waveA + waveB) < 0.11 && deterministicHash(c * 5, r * 7) > 0.25) {
        setTile(c, r, TILE_THUNDER_CRACK);
      }
    }
  }

  // 3. Two Deep Misty Mountain Chasms separating the 3 Thunder Peaks
  //    Chasm A (col ~ 44): between Bến Linh Chu peak and Central Lôi Thần Điện peak
  //    Chasm B (col ~ 116): between Central peak and Eastern High Thunder Ridge
  for (let r = 0; r < rows; r++) {
    const chasmACenter = Math.round(44 + Math.sin(r * 0.065) * 2.5);
    for (let c = chasmACenter - 2; c <= chasmACenter + 2; c++) {
      setTile(c, r, TILE_THUNDER_CHASM);
    }
    const chasmBCenter = Math.round(116 + Math.sin(r * 0.06 + 1.2) * 3.2);
    for (let c = chasmBCenter - 3; c <= chasmBCenter + 3; c++) {
      setTile(c, r, TILE_THUNDER_CHASM);
    }
  }

  // 4. Bến Linh Chu Stone Pier (west)
  const dockRow = Math.floor(cfg.dockPosition.y / TILE_SIZE);
  for (let r = dockRow - 3; r <= dockRow + 3; r++) {
    for (let c = 11; c <= 23; c++) setTile(c, r, TILE_DOCK_STONE);
  }

  // 5. Ceremonial Slate Roads & Hanging Stone Suspension Bridges spanning both chasms
  for (let r = dockRow - 2; r <= dockRow + 2; r++) {
    for (let c = 22; c <= 170; c++) {
      const cur = getTile(c, r);
      setTile(c, r, cur === TILE_THUNDER_CHASM ? TILE_THUNDER_BRIDGE : TILE_THUNDER_ROAD);
    }
  }
  // Additional Northern & Southern Suspension Bridges across Chasm B for fluid exploration
  for (const bridgeRow of [46, 108]) {
    for (let r = bridgeRow - 2; r <= bridgeRow + 2; r++) {
      for (let c = 104; c <= 128; c++) {
        const cur = getTile(c, r);
        setTile(c, r, cur === TILE_THUNDER_CHASM ? TILE_THUNDER_BRIDGE : TILE_THUNDER_ROAD);
      }
    }
  }

  // Central Lôi Thần Điện Sanctuary Plaza
  const safeCol = Math.floor(cfg.safeCenter.x / TILE_SIZE);
  const safeRow = Math.floor(cfg.safeCenter.y / TILE_SIZE);
  for (let r = safeRow - 9; r <= safeRow + 8; r++) {
    for (let c = safeCol - 11; c <= safeCol + 11; c++) {
      setTile(c, r, TILE_THUNDER_ROAD);
    }
  }

  // Northern Ceremonial Avenue climbing to Lôi Đế Đàn
  const bossCol = Math.floor(cfg.bossAltarCenter.x / TILE_SIZE);
  const bossRow = Math.floor(cfg.bossAltarCenter.y / TILE_SIZE);
  for (let r = bossRow + 8; r <= safeRow; r++) {
    for (let c = bossCol - 2; c <= bossCol + 2; c++) {
      setTile(c, r, TILE_THUNDER_ROAD);
    }
  }
  // Connector road from central sanctuary eastward to northern avenue
  for (let r = safeRow - 2; r <= safeRow + 2; r++) {
    for (let c = safeCol; c <= bossCol + 2; c++) {
      setTile(c, r, TILE_THUNDER_ROAD);
    }
  }

  // 6. North Lôi Đế Đàn (Thunder Emperor Boss Arena)
  for (let r = bossRow - 12; r <= bossRow + 12; r++) {
    for (let c = bossCol - 16; c <= bossCol + 16; c++) {
      const dist = Math.hypot((c - bossCol) * 0.78, r - bossRow);
      if (dist <= 11.4) {
        const isRune =
          (dist >= 5.2 && dist <= 6.2) ||
          Math.abs(c - bossCol) === Math.abs(r - bossRow);
        setTile(c, r, isRune ? TILE_THUNDER_RUNE : TILE_THUNDER_ALTAR);
      }
    }
  }

  // 7. Ground micro-decals (sparks & cracks)
  for (let r = 2; r < rows - 2; r++) {
    for (let c = 2; c < cols - 2; c++) {
      const t = getTile(c, r);
      const h = deterministicHash(c * 17, r * 29);
      if (t === TILE_THUNDER_STONE && h > 0.80) decals[r * cols + c] = DECAL_THUNDER_SPARK;
      else if (t === TILE_THUNDER_ROAD && h > 0.87) decals[r * cols + c] = DECAL_STONE_CRACK;
    }
  }

  // 8. Props & Thunder Architecture (strict Y-sorting + foundation hitboxes)
  const props: WorldProp[] = [];
  let propId = 1;
  const addProp = (p: Omit<WorldProp, 'id'>) => props.push({ id: `lm_prop_${propId++}`, ...p });

  // Linh Chu docked at western cloud-sea pier
  addProp({
    kind: 'spirit_ship',
    x: cfg.dockShipPosition.x,
    y: cfg.dockShipPosition.y,
    radius: 0,
    glowColor: 'rgba(168, 85, 247, 0.34)',
    glowRadius: 96,
  });

  // Lôi Thần Điện (Majestic central Thunder God Temple with purple-gold roof!)
  addProp({
    kind: 'thunder_temple',
    x: cfg.safeCenter.x,
    y: cfg.safeCenter.y - 110,
    radius: 0,
    colliderW: 196,
    colliderH: 56,
    colliderOffsetY: -18,
    glowColor: 'rgba(168, 85, 247, 0.36)',
    glowRadius: 138,
  });

  // Paired Cột Dẫn Lôi (Tall Lightning Rods flanking paths — pairs emit live crackling arcs!)
  const rodPairs: Array<[number, number, number, number]> = [
    // Flanking Lôi Thần Điện sanctuary & western bridgehead
    [2340, 2240, 2340, 2560],
    [2780, 2240, 2780, 2560],
    [1640, 2290, 1640, 2510],
    [1200, 2290, 1200, 2510],
    // Flanking eastern suspension bridges
    [3460, 2290, 3460, 2510],
    [3960, 2290, 3960, 2510],
    [3460, 1360, 3460, 1580],
    [3960, 1360, 3960, 1580],
    // Northern approach to Lôi Đế Đàn
    [3030, 1920, 3290, 1920],
    [3030, 1640, 3290, 1640],
    [3030, 1360, 3290, 1360],
  ];
  for (const [x1, y1, x2, y2] of rodPairs) {
    addProp({
      kind: 'lightning_rod',
      x: x1,
      y: y1,
      radius: 14,
      glowColor: 'rgba(56, 189, 248, 0.42)',
      glowRadius: 68,
    });
    addProp({
      kind: 'lightning_rod',
      x: x2,
      y: y2,
      radius: 14,
      glowColor: 'rgba(168, 85, 247, 0.42)',
      glowRadius: 68,
    });
  }

  // Ring of Lightning Rods & Magnetic Boulders framing Lôi Đế Đàn
  for (let i = 0; i < 10; i++) {
    const ang = (i / 10) * Math.PI * 2 + 0.3;
    if (ang > Math.PI * 0.35 && ang < Math.PI * 0.65) continue;
    const px = cfg.bossAltarCenter.x + Math.cos(ang) * 410;
    const py = cfg.bossAltarCenter.y + Math.sin(ang) * 300;
    addProp({
      kind: i % 2 === 0 ? 'lightning_rod' : 'magnetic_boulder',
      x: Math.round(px),
      y: Math.round(py),
      radius: 16,
      glowColor: i % 2 === 0 ? 'rgba(56, 189, 248, 0.40)' : 'rgba(192, 132, 252, 0.32)',
      glowRadius: 72,
    });
  }

  // Cliff Cave Abodes (Động Phủ Lôi Sơn)
  const caves: Array<[number, number]> = [
    [1920, 780],
    [5240, 820],
    [5220, 3920],
  ];
  for (const [cx, cy] of caves) {
    addProp({
      kind: 'cave_abode',
      x: cx,
      y: cy,
      radius: 0,
      colliderW: 110,
      colliderH: 36,
      colliderOffsetY: -12,
      glowColor: 'rgba(168, 85, 247, 0.40)',
      glowRadius: 108,
    });
  }

  // Scattered Tử Lôi Mộc (Purple Thunder Trees) & Levitating Magnetic Boulders across mountain peaks
  for (let r = 8; r < rows - 6; r += 5) {
    for (let c = 19; c < cols - 5; c += 6) {
      const h = deterministicHash(c * 19, r * 11);
      if (h < 0.46) continue;
      const x = c * TILE_SIZE + Math.round((h - 0.5) * 50);
      const y = r * TILE_SIZE + Math.round((deterministicHash(r, c) - 0.5) * 46);
      const tile = getTile(Math.floor(x / TILE_SIZE), Math.floor(y / TILE_SIZE));
      if (tile !== TILE_THUNDER_STONE && tile !== TILE_THUNDER_CRACK) continue;
      if (Math.hypot(x - cfg.safeCenter.x, y - cfg.safeCenter.y) < 420) continue;
      if (Math.hypot(x - cfg.bossAltarCenter.x, y - cfg.bossAltarCenter.y) < 490) continue;
      if (caves.some(([cx, cy]) => Math.hypot(cx - x, cy - y) < 170)) continue;
      if (cfg.monsterSpawns.some((m) => Math.hypot(m.x - x, m.y - y) < 98)) continue;

      if (h > 0.72) {
        addProp({
          kind: 'purple_thunder_tree',
          x,
          y,
          radius: 17,
          glowColor: 'rgba(168, 85, 247, 0.28)',
          glowRadius: 56,
        });
      } else {
        addProp({
          kind: 'magnetic_boulder',
          x,
          y,
          radius: 15,
          glowColor: 'rgba(56, 189, 248, 0.24)',
          glowRadius: 42,
        });
      }
    }
  }

  // 9. Gatherable Thunder Mountain Resources (Mỏ Lôi Tinh Thạch & Tử Lôi Linh Thảo)
  const resources: ResourceNodeConfig[] = [
    { id: 'lm_res_1', kind: 'spirit_ore_node', name: 'Mỏ Lôi Tinh Thạch', x: 2940, y: 2320, rewardStones: 56, rewardTuVi: 68, accentColor: '#c084fc' },
    { id: 'lm_res_2', kind: 'spirit_herb_node', name: 'Tử Lôi Linh Thảo', x: 2960, y: 2540, rewardStones: 42, rewardTuVi: 82, accentColor: '#38bdf8' },
    { id: 'lm_res_3', kind: 'spirit_ore_node', name: 'Mỏ Lôi Tinh Thạch', x: 2140, y: 2120, rewardStones: 58, rewardTuVi: 70, accentColor: '#c084fc' },
    { id: 'lm_res_4', kind: 'spirit_ore_node', name: 'Mỏ Tử Điện Tinh Khoáng', x: 3320, y: 2120, rewardStones: 62, rewardTuVi: 74, accentColor: '#38bdf8' },
    { id: 'lm_res_5', kind: 'spirit_herb_node', name: 'Tử Lôi Linh Thảo', x: 3420, y: 2740, rewardStones: 44, rewardTuVi: 86, accentColor: '#c084fc' },
    { id: 'lm_res_6', kind: 'spirit_ore_node', name: 'Mỏ Lôi Tinh Thạch', x: 4240, y: 2240, rewardStones: 64, rewardTuVi: 76, accentColor: '#c084fc' },
    { id: 'lm_res_7', kind: 'spirit_herb_node', name: 'Cửu Thiên Lôi Chi', x: 4480, y: 2720, rewardStones: 48, rewardTuVi: 92, accentColor: '#38bdf8' },
    { id: 'lm_res_8', kind: 'spirit_ore_node', name: 'Mỏ Lôi Tinh Thạch', x: 4860, y: 1840, rewardStones: 66, rewardTuVi: 78, accentColor: '#c084fc' },
    { id: 'lm_res_9', kind: 'spirit_herb_node', name: 'Tử Lôi Linh Thảo', x: 4920, y: 2940, rewardStones: 48, rewardTuVi: 90, accentColor: '#38bdf8' },
    { id: 'lm_res_10', kind: 'spirit_ore_node', name: 'Mỏ Tử Điện Tinh Khoáng', x: 5440, y: 2480, rewardStones: 70, rewardTuVi: 82, accentColor: '#c084fc' },
    { id: 'lm_res_11', kind: 'spirit_herb_node', name: 'Cửu Thiên Lôi Chi', x: 4640, y: 3640, rewardStones: 46, rewardTuVi: 88, accentColor: '#38bdf8' },
    { id: 'lm_res_12', kind: 'spirit_ore_node', name: 'Mỏ Lôi Tinh Thạch', x: 2660, y: 3560, rewardStones: 62, rewardTuVi: 74, accentColor: '#c084fc' },
    { id: 'lm_res_13', kind: 'spirit_ore_node', name: 'Mỏ Lôi Tinh Thạch', x: 2480, y: 1180, rewardStones: 66, rewardTuVi: 80, accentColor: '#38bdf8' },
    { id: 'lm_res_14', kind: 'spirit_herb_node', name: 'Cửu Thiên Lôi Chi', x: 3840, y: 1180, rewardStones: 50, rewardTuVi: 94, accentColor: '#c084fc' },
    { id: 'lm_res_15', kind: 'spirit_ore_node', name: 'Lôi Tinh Động Phủ', x: 1960, y: 920, rewardStones: 68, rewardTuVi: 84, accentColor: '#c084fc' },
    { id: 'lm_res_16', kind: 'spirit_ore_node', name: 'Lôi Tinh Động Phủ', x: 5180, y: 980, rewardStones: 72, rewardTuVi: 86, accentColor: '#38bdf8' },
  ];

  return { zoneId: cfg.id, cols, rows, width, height, tiles, decals, props, resources };
}

// ---------------------------------------------------------------------------
// ZONE 6: U MINH CỔ THÀNH (6000 x 4500 px · Cảnh giới Luyện Hư!)
// ---------------------------------------------------------------------------
function generateUMinhCoThanh(cfg: PlayableZoneConfig): WorldMapData {
  const { cols, rows, width, height } = cfg;
  const tiles = new Uint8Array(cols * rows);
  const decals = new Uint8Array(cols * rows);

  const setTile = (c: number, r: number, t: number) => {
    if (c >= 0 && c < cols && r >= 0 && r < rows) tiles[r * cols + c] = t;
  };
  const getTile = (c: number, r: number): number => {
    if (c < 0 || c >= cols || r < 0 || r >= rows) return TILE_GHOST_BRICK;
    return tiles[r * cols + c];
  };

  tiles.fill(TILE_GHOST_BRICK);

  // 1. Western Eerie Cloud-Sea
  for (let r = 0; r < rows; r++) {
    const shoreCol = Math.round(14 + Math.sin(r * 0.09) * 2.0);
    for (let c = 0; c <= shoreCol; c++) setTile(c, r, TILE_CLOUD_WATER);
  }

  // 2. Sông Vong Xuyên (Luminous Emerald-Violet Underworld River cutting across the city!)
  const riverCenterCol = (r: number) => Math.round(115 + Math.sin(r * 0.065) * 4.5);
  for (let r = 0; r < rows; r++) {
    const rc = riverCenterCol(r);
    for (let c = rc - 4; c <= rc + 4; c++) {
      setTile(c, r, TILE_VONG_XUYEN);
    }
  }

  // 3. Bến Linh Chu Stone Pier
  const dockRow = Math.floor(cfg.dockPosition.y / TILE_SIZE);
  for (let r = dockRow - 3; r <= dockRow + 3; r++) {
    for (let c = 11; c <= 23; c++) setTile(c, r, TILE_DOCK_STONE);
  }

  // 4. Main Ancient Ghost Boulevard + Cầu Nại Hà (3 grand stone bridges over Sông Vong Xuyên)
  for (let r = dockRow - 2; r <= dockRow + 2; r++) {
    for (let c = 22; c <= 170; c++) {
      const cur = getTile(c, r);
      setTile(c, r, cur === TILE_VONG_XUYEN ? TILE_NAI_HA_BRIDGE : TILE_GHOST_ROAD);
    }
  }
  for (const bridgeRow of [46, 108]) {
    for (let r = bridgeRow - 2; r <= bridgeRow + 2; r++) {
      for (let c = 104; c <= 128; c++) {
        const cur = getTile(c, r);
        setTile(c, r, cur === TILE_VONG_XUYEN ? TILE_NAI_HA_BRIDGE : TILE_GHOST_ROAD);
      }
    }
  }

  // Diêm La Cổ Điện Sanctuary Courtyard
  const safeCol = Math.floor(cfg.safeCenter.x / TILE_SIZE);
  const safeRow = Math.floor(cfg.safeCenter.y / TILE_SIZE);
  for (let r = safeRow - 8; r <= safeRow + 7; r++) {
    for (let c = safeCol - 10; c <= safeCol + 10; c++) {
      setTile(c, r, TILE_GHOST_ROAD);
    }
  }

  // Northern Ghost Street leading to Diêm La Đàn
  const bossCol = Math.floor(cfg.bossAltarCenter.x / TILE_SIZE);
  const bossRow = Math.floor(cfg.bossAltarCenter.y / TILE_SIZE);
  for (let r = bossRow + 8; r <= safeRow; r++) {
    for (let c = bossCol - 2; c <= bossCol + 2; c++) {
      setTile(c, r, TILE_GHOST_ROAD);
    }
  }

  // 5. North Diêm La Đàn (U Minh Quỷ Vương Boss Arena)
  for (let r = bossRow - 12; r <= bossRow + 12; r++) {
    for (let c = bossCol - 16; c <= bossCol + 16; c++) {
      const dist = Math.hypot((c - bossCol) * 0.78, r - bossRow);
      if (dist <= 11.4) {
        const isRune =
          (dist >= 5.2 && dist <= 6.2) ||
          (dist >= 9.0 && dist <= 9.8);
        setTile(c, r, isRune ? TILE_GHOST_RUNE : TILE_GHOST_ALTAR);
      }
    }
  }

  // 6. Cracked ancient flagstone decals
  for (let r = 2; r < rows - 2; r++) {
    for (let c = 2; c < cols - 2; c++) {
      const t = getTile(c, r);
      const h = deterministicHash(c * 23, r * 19);
      if ((t === TILE_GHOST_BRICK || t === TILE_GHOST_ROAD) && h > 0.78) {
        decals[r * cols + c] = DECAL_GHOST_CRACK;
      }
    }
  }

  // 7. Props & Ghost City Architecture (Y-sorting + foundation hitboxes + walkable gates)
  const props: WorldProp[] = [];
  let propId = 1;
  const addProp = (p: Omit<WorldProp, 'id'>) => props.push({ id: `um_prop_${propId++}`, ...p });

  // Linh Chu docked at western misty pier
  addProp({
    kind: 'spirit_ship',
    x: cfg.dockShipPosition.x,
    y: cfg.dockShipPosition.y,
    radius: 0,
    glowColor: 'rgba(45, 212, 191, 0.34)',
    glowRadius: 96,
  });

  // U Minh Thành Môn (Monumental half-ruined ancient city gates — walkable center N-S archways!)
  addProp({
    kind: 'ghost_city_gate',
    x: 1840,
    y: 2620,
    radius: 0,
    archHalfGap: 52,
    archPillarRadius: 20,
    glowColor: 'rgba(45, 212, 191, 0.30)',
    glowRadius: 108,
  });
  addProp({
    kind: 'ghost_city_gate',
    x: 3160,
    y: 1980,
    radius: 0,
    archHalfGap: 52,
    archPillarRadius: 20,
    glowColor: 'rgba(45, 212, 191, 0.28)',
    glowRadius: 104,
  });

  // Diêm La Cổ Điện (Black-roofed jade-trimmed Underworld Palace!)
  addProp({
    kind: 'yama_palace',
    x: cfg.safeCenter.x,
    y: cfg.safeCenter.y - 112,
    radius: 0,
    colliderW: 200,
    colliderH: 56,
    colliderOffsetY: -18,
    glowColor: 'rgba(45, 212, 191, 0.36)',
    glowRadius: 138,
  });

  // Rows of Abandoned Ancient Houses along the old ghost city streets
  const abandonedHouses: Array<[number, number]> = [
    [1520, 2140],
    [2140, 2140],
    [1520, 2660],
    [2140, 2660],
    [2620, 2140],
    [2960, 2140],
    [2620, 2660],
    [2960, 2660],
    [4320, 2140],
    [4680, 2140],
    [4320, 2660],
    [4680, 2660],
    [2740, 1620],
    [3580, 1620],
  ];
  for (const [hx, hy] of abandonedHouses) {
    addProp({
      kind: 'abandoned_house',
      x: hx,
      y: hy,
      radius: 0,
      colliderW: 102,
      colliderH: 38,
      colliderOffsetY: -12,
    });
  }

  // Đèn Lồng U Hỏa (Eerie blue-cyan spectral street lanterns lining the old street & Cầu Nại Hà!)
  const ghostLanterns: Array<[number, number]> = [
    [1180, 2310], [1180, 2490],
    [1460, 2310], [1460, 2490],
    [1720, 2310], [1720, 2490],
    [1980, 2310], [1980, 2490],
    [2240, 2310], [2240, 2490],
    [2560, 2310], [2560, 2490],
    [2880, 2310], [2880, 2490],
    [3420, 2310], [3420, 2490],
    [3960, 2310], [3960, 2490],
    [3060, 1880], [3260, 1880],
    [3060, 1540], [3260, 1540],
  ];
  for (const [lx, ly] of ghostLanterns) {
    addProp({
      kind: 'ghost_lantern',
      x: lx,
      y: ly,
      radius: 10,
      glowColor: 'rgba(56, 189, 248, 0.44)',
      glowRadius: 68,
    });
  }

  // Chipped Ancient Stone Statues framing gates, palace & Diêm La Đàn
  const statues: Array<[number, number]> = [
    [1250, 2260], [1250, 2540],
    [1680, 2240], [2000, 2240],
    [3360, 2240], [3360, 2560],
    [4040, 2240], [4040, 2560],
    [2980, 1340], [3340, 1340],
  ];
  for (const [sx, sy] of statues) {
    addProp({
      kind: 'broken_statue',
      x: sx,
      y: sy,
      radius: 16,
    });
  }

  // Ring of Statues & Ghost Lanterns around Diêm La Đàn
  for (let i = 0; i < 10; i++) {
    const ang = (i / 10) * Math.PI * 2 + 0.3;
    if (ang > Math.PI * 0.35 && ang < Math.PI * 0.65) continue;
    const px = cfg.bossAltarCenter.x + Math.cos(ang) * 410;
    const py = cfg.bossAltarCenter.y + Math.sin(ang) * 300;
    addProp({
      kind: i % 2 === 0 ? 'broken_statue' : 'ghost_lantern',
      x: Math.round(px),
      y: Math.round(py),
      radius: 15,
      glowColor: i % 2 === 1 ? 'rgba(56, 189, 248, 0.45)' : 'rgba(45, 212, 191, 0.22)',
      glowRadius: 72,
    });
  }

  // Vivid Crimson Bỉ Ngạn Hoa (Red Spider Lily) flower carpets blanketing BOTH banks of Sông Vong Xuyên!
  for (let r = 8; r < rows - 8; r += 3) {
    const rc = riverCenterCol(r);
    for (const side of [-1, 1]) {
      const bankCol = rc + side * 6;
      const t = getTile(bankCol, r);
      if (t !== TILE_GHOST_BRICK) continue;
      const fx = bankCol * TILE_SIZE + Math.round((deterministicHash(bankCol, r) - 0.5) * 18);
      const fy = r * TILE_SIZE + 16;
      addProp({
        kind: 'spider_lily_patch',
        x: fx,
        y: fy,
        radius: 0,
        sortYOffset: -10,
      });
    }
  }

  // Cave Abodes along cliff edges
  const caves: Array<[number, number]> = [
    [1520, 780],
    [5240, 820],
    [5220, 3920],
  ];
  for (const [cx, cy] of caves) {
    addProp({
      kind: 'cave_abode',
      x: cx,
      y: cy,
      radius: 0,
      colliderW: 110,
      colliderH: 36,
      colliderOffsetY: -12,
      glowColor: 'rgba(45, 212, 191, 0.38)',
      glowRadius: 108,
    });
  }

  // Scattered ruined statues, withered willows & spider lilies across outer city wards
  for (let r = 10; r < rows - 8; r += 6) {
    for (let c = 20; c < cols - 6; c += 7) {
      const h = deterministicHash(c * 13, r * 23);
      if (h < 0.52) continue;
      const x = c * TILE_SIZE + Math.round((h - 0.5) * 48);
      const y = r * TILE_SIZE + Math.round((deterministicHash(r, c) - 0.5) * 44);
      if (getTile(Math.floor(x / TILE_SIZE), Math.floor(y / TILE_SIZE)) !== TILE_GHOST_BRICK) continue;
      if (Math.hypot(x - cfg.safeCenter.x, y - cfg.safeCenter.y) < 420) continue;
      if (Math.hypot(x - cfg.bossAltarCenter.x, y - cfg.bossAltarCenter.y) < 490) continue;
      if (abandonedHouses.some(([hx, hy]) => Math.hypot(hx - x, hy - y) < 120)) continue;
      if (cfg.monsterSpawns.some((m) => Math.hypot(m.x - x, m.y - y) < 98)) continue;

      if (h > 0.84) {
        addProp({ kind: 'abandoned_house', x, y, radius: 0, colliderW: 96, colliderH: 36, colliderOffsetY: -12 });
      } else if (h > 0.68) {
        addProp({ kind: 'broken_statue', x, y, radius: 15 });
      } else {
        addProp({ kind: 'weeping_willow', x, y, radius: 17 });
      }
    }
  }

  // 8. Gatherable Ghost City Resources (U Minh Thảo & Mỏ Hồn Tinh Thạch)
  const resources: ResourceNodeConfig[] = [
    { id: 'um_res_1', kind: 'spirit_herb_node', name: 'U Minh Thảo', x: 2460, y: 2290, rewardStones: 52, rewardTuVi: 96, accentColor: '#2dd4bf' },
    { id: 'um_res_2', kind: 'spirit_ore_node', name: 'Mỏ Hồn Tinh Thạch', x: 2520, y: 2540, rewardStones: 72, rewardTuVi: 84, accentColor: '#38bdf8' },
    { id: 'um_res_3', kind: 'spirit_herb_node', name: 'Bỉ Ngạn Linh Thảo', x: 3440, y: 2140, rewardStones: 56, rewardTuVi: 102, accentColor: '#fb7185' },
    { id: 'um_res_4', kind: 'spirit_herb_node', name: 'U Minh Thảo', x: 3440, y: 2740, rewardStones: 56, rewardTuVi: 102, accentColor: '#2dd4bf' },
    { id: 'um_res_5', kind: 'spirit_ore_node', name: 'Mỏ Hồn Tinh Thạch', x: 4040, y: 2180, rewardStones: 76, rewardTuVi: 88, accentColor: '#38bdf8' },
    { id: 'um_res_6', kind: 'spirit_herb_node', name: 'U Minh Thảo', x: 4220, y: 2740, rewardStones: 58, rewardTuVi: 106, accentColor: '#2dd4bf' },
    { id: 'um_res_7', kind: 'spirit_herb_node', name: 'Bỉ Ngạn Linh Thảo', x: 4680, y: 2240, rewardStones: 60, rewardTuVi: 110, accentColor: '#fb7185' },
    { id: 'um_res_8', kind: 'spirit_ore_node', name: 'Mỏ U Minh Tinh Khoáng', x: 4920, y: 1740, rewardStones: 80, rewardTuVi: 94, accentColor: '#38bdf8' },
    { id: 'um_res_9', kind: 'spirit_herb_node', name: 'U Minh Thảo', x: 4960, y: 2940, rewardStones: 60, rewardTuVi: 110, accentColor: '#2dd4bf' },
    { id: 'um_res_10', kind: 'spirit_ore_node', name: 'Mỏ Hồn Tinh Thạch', x: 5420, y: 2480, rewardStones: 84, rewardTuVi: 98, accentColor: '#38bdf8' },
    { id: 'um_res_11', kind: 'spirit_herb_node', name: 'U Minh Thảo', x: 4640, y: 3640, rewardStones: 58, rewardTuVi: 106, accentColor: '#2dd4bf' },
    { id: 'um_res_12', kind: 'spirit_ore_node', name: 'Mỏ U Minh Tinh Khoáng', x: 2660, y: 3560, rewardStones: 76, rewardTuVi: 90, accentColor: '#38bdf8' },
    { id: 'um_res_13', kind: 'spirit_herb_node', name: 'Bỉ Ngạn Linh Thảo', x: 2480, y: 1180, rewardStones: 62, rewardTuVi: 114, accentColor: '#fb7185' },
    { id: 'um_res_14', kind: 'spirit_ore_node', name: 'Mỏ Hồn Tinh Thạch', x: 3840, y: 1180, rewardStones: 80, rewardTuVi: 96, accentColor: '#38bdf8' },
    { id: 'um_res_15', kind: 'spirit_herb_node', name: 'U Minh Thảo Động Phủ', x: 1560, y: 920, rewardStones: 64, rewardTuVi: 118, accentColor: '#2dd4bf' },
    { id: 'um_res_16', kind: 'spirit_ore_node', name: 'Hồn Tinh Động Phủ', x: 5180, y: 980, rewardStones: 86, rewardTuVi: 100, accentColor: '#38bdf8' },
  ];

  return { zoneId: cfg.id, cols, rows, width, height, tiles, decals, props, resources };
}

export function getWorldMap(zoneId: PlayableZoneId = 'thanh_van_chau'): WorldMapData {
  const cached = mapCache.get(zoneId);
  if (cached) return cached;

  let generated: WorldMapData;
  if (zoneId === 'huyen_bang_coc') {
    generated = generateHuyenBangCoc(HUYEN_BANG_CONFIG);
  } else if (zoneId === 'xich_hoa_hoang_mac') {
    generated = generateXichHoaHoangMac(XICH_HOA_CONFIG);
  } else if (zoneId === 'van_doc_dam_lay') {
    generated = generateVanDocDamLay(VAN_DOC_CONFIG);
  } else if (zoneId === 'loi_minh_son_mach') {
    generated = generateLoiMinhSonMach(LOI_MINH_CONFIG);
  } else if (zoneId === 'u_minh_co_thanh') {
    generated = generateUMinhCoThanh(U_MINH_CONFIG);
  } else {
    generated = generateThanhVanChau(THANH_VAN_CONFIG);
  }
  mapCache.set(zoneId, generated);
  return generated;
}

export function isPointBlockedByTerrain(x: number, y: number, map: WorldMapData): boolean {
  if (x < 64 || x > map.width - 64 || y < 64 || y > map.height - 64) return true;
  const c = Math.floor(x / TILE_SIZE);
  const r = Math.floor(y / TILE_SIZE);
  const tile = map.tiles[r * map.cols + c];
  if (
    tile === TILE_WATER ||
    tile === TILE_CLOUD_WATER ||
    tile === TILE_LAVA ||
    tile === TILE_POISON_WATER ||
    tile === TILE_THUNDER_CHASM ||
    tile === TILE_VONG_XUYEN
  ) {
    return true;
  }
  return false;
}

/**
 * Flight terrain check for Ngự Kiếm Phi Hành:
 * Allows gliding smoothly over streams, lava rivers, and poison lakes while keeping
 * outer map bounds & deep cloud sea solid.
 */
export function isPointBlockedByFlightTerrain(x: number, y: number, map: WorldMapData): boolean {
  if (x < 64 || x > map.width - 64 || y < 64 || y > map.height - 64) return true;
  const c = Math.floor(x / TILE_SIZE);
  const r = Math.floor(y / TILE_SIZE);
  const tile = map.tiles[r * map.cols + c];
  if (tile === TILE_CLOUD_WATER) return true;
  return false;
}

function pushCircleOutOfCircle(
  rx: number,
  ry: number,
  entityRadius: number,
  cx: number,
  cy: number,
  cr: number
): Vec2 {
  const dx = rx - cx;
  const dy = ry - cy;
  const minDist = entityRadius + cr;
  const distSq = dx * dx + dy * dy;
  if (distSq < minDist * minDist && distSq > 0.0001) {
    const dist = Math.sqrt(distSq);
    const push = minDist - dist;
    return { x: rx + (dx / dist) * push, y: ry + (dy / dist) * push };
  }
  return { x: rx, y: ry };
}

function pushCircleOutOfBox(
  rx: number,
  ry: number,
  entityRadius: number,
  bx: number,
  by: number,
  halfW: number,
  halfH: number
): Vec2 {
  const closestX = Math.max(bx - halfW, Math.min(rx, bx + halfW));
  const closestY = Math.max(by - halfH, Math.min(ry, by + halfH));
  const dx = rx - closestX;
  const dy = ry - closestY;
  const distSq = dx * dx + dy * dy;
  if (distSq < entityRadius * entityRadius) {
    if (distSq > 0.0001) {
      const dist = Math.sqrt(distSq);
      const push = entityRadius - dist;
      return { x: rx + (dx / dist) * push, y: ry + (dy / dist) * push };
    }
    const overlapX = halfW + entityRadius - Math.abs(rx - bx);
    const overlapY = halfH + entityRadius - Math.abs(ry - by);
    if (overlapX < overlapY) {
      return { x: rx + (rx >= bx ? overlapX : -overlapX), y: ry };
    }
    return { x: rx, y: ry + (ry >= by ? overlapY : -overlapY) };
  }
  return { x: rx, y: ry };
}

export function resolvePropCollisions(
  x: number,
  y: number,
  entityRadius: number,
  props: WorldProp[]
): Vec2 {
  let rx = x;
  let ry = y;
  for (let i = 0; i < props.length; i++) {
    const p = props[i];
    // Fast spatial AABB rejection for 6000x4500 maps with hundreds of props!
    if (Math.abs(p.x - rx) > 155 || Math.abs(p.y - ry) > 155) continue;

    if (p.archHalfGap && p.archPillarRadius) {
      const left = pushCircleOutOfCircle(rx, ry, entityRadius, p.x - p.archHalfGap, p.y, p.archPillarRadius);
      rx = left.x;
      ry = left.y;
      const right = pushCircleOutOfCircle(rx, ry, entityRadius, p.x + p.archHalfGap, p.y, p.archPillarRadius);
      rx = right.x;
      ry = right.y;
    } else if (p.colliderW && p.colliderH) {
      const pushed = pushCircleOutOfBox(
        rx,
        ry,
        entityRadius,
        p.x,
        p.y + (p.colliderOffsetY ?? 0),
        p.colliderW * 0.5,
        p.colliderH * 0.5
      );
      rx = pushed.x;
      ry = pushed.y;
    } else if (p.radius > 0) {
      const pushed = pushCircleOutOfCircle(rx, ry, entityRadius, p.x, p.y, p.radius);
      rx = pushed.x;
      ry = pushed.y;
    }
  }
  return { x: rx, y: ry };
}

export function resolveFlyingPropCollisions(
  x: number,
  y: number,
  entityRadius: number,
  props: WorldProp[]
): Vec2 {
  let rx = x;
  let ry = y;
  for (let i = 0; i < props.length; i++) {
    const p = props[i];
    if (Math.abs(p.x - rx) > 155 || Math.abs(p.y - ry) > 155) continue;
    if (isLowObstacleForFlight(p.kind)) continue;
    if (p.archHalfGap && p.archPillarRadius) {
      const left = pushCircleOutOfCircle(rx, ry, entityRadius, p.x - p.archHalfGap, p.y, p.archPillarRadius);
      rx = left.x;
      ry = left.y;
      const right = pushCircleOutOfCircle(rx, ry, entityRadius, p.x + p.archHalfGap, p.y, p.archPillarRadius);
      rx = right.x;
      ry = right.y;
    } else if (p.colliderW && p.colliderH) {
      const pushed = pushCircleOutOfBox(
        rx,
        ry,
        entityRadius,
        p.x,
        p.y + (p.colliderOffsetY ?? 0),
        p.colliderW * 0.5,
        p.colliderH * 0.5
      );
      rx = pushed.x;
      ry = pushed.y;
    } else if (p.radius > 0) {
      const pushed = pushCircleOutOfCircle(rx, ry, entityRadius, p.x, p.y, p.radius);
      rx = pushed.x;
      ry = pushed.y;
    }
  }
  return { x: rx, y: ry };
}

export function findSafeLandingPoint(
  x: number,
  y: number,
  entityRadius: number,
  map: WorldMapData
): Vec2 {
  const tryPoint = (px: number, py: number): Vec2 | null => {
    const resolved = resolvePropCollisions(px, py, entityRadius, map.props);
    if (!isPointBlockedByTerrain(resolved.x, resolved.y, map)) {
      return resolved;
    }
    return null;
  };

  const direct = tryPoint(x, y);
  if (direct) return direct;

  for (let dist = 28; dist <= 260; dist += 28) {
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      const cand = tryPoint(x + Math.cos(a) * dist, y + Math.sin(a) * dist);
      if (cand) return cand;
    }
  }

  return getZoneConfig(map.zoneId).safeCenter;
}
