import type {
  AmbientParticleTheme,
  BossEnemyKind,
  EnemyKind,
  PlayableZoneId,
  RegionId,
  Vec2,
  WorldNpc,
  ZoneId,
} from './types';

export const STANDARD_MAP_WIDTH = 6000;
export const STANDARD_MAP_HEIGHT = 4500;
export const STANDARD_MAP_COLS = 188; // 188 * 32 = 6016 (>= 6000)
export const STANDARD_MAP_ROWS = 141; // 141 * 32 = 4512 (>= 4500)

export interface MonsterSpawnPoint {
  id: string;
  kind: Exclude<EnemyKind, BossEnemyKind>;
  name: string;
  x: number;
  y: number;
  patrolRadius: number;
}

export interface WorldMapZoneNode {
  id: ZoneId;
  order: number;
  name: string;
  realmTier: string;
  requirementText: string;
  description: string;
  bossName: string;
  unlocked: boolean;
  playable: boolean;
  /** Normalized 0..100 coordinates on the Hạ Giới continent canvas */
  mapX: number;
  mapY: number;
  accentColor: string;
  connections: ZoneId[];
}

export interface ImmortalIslandNode {
  id: string;
  name: string;
  subtitle: string;
  mapX: number;
  mapY: number;
  size: 'sm' | 'md' | 'lg';
  accentColor: string;
}

export interface PlayableZoneConfig {
  id: PlayableZoneId;
  name: string;
  shortName: string;
  subtitle: string;
  realmTier: string;
  cols: number;
  rows: number;
  width: number;
  height: number;
  bgColor: string;
  minimapBg: string;
  dockPosition: Vec2;
  dockShipPosition: Vec2;
  playerSpawnAtTown: Vec2;
  playerSpawnAtDock: Vec2;
  safeCenter: Vec2;
  plazaFormationCenter?: Vec2;
  plazaFormationRadius?: number;
  dpsStelePosition?: Vec2;
  farmCenter: Vec2;
  bossAltarCenter: Vec2;
  bossKind: BossEnemyKind;
  bossName: string;
  bossTitle: string;
  bossAltarColor: string;
  bossAltarAccent: string;
  npcs: WorldNpc[];
  monsterSpawns: MonsterSpawnPoint[];
  defaultAmbient: AmbientParticleTheme;
  /** Very subtle atmospheric color-grade tint overlaid lightly on the zone canvas */
  zoneTintColor?: string;
  getRegionAt: (x: number, y: number) => {
    id: RegionId;
    name: string;
    isSafeZone: boolean;
    ambient: AmbientParticleTheme;
  };
}

export const LOWER_REALM_ZONES: WorldMapZoneNode[] = [
  {
    id: 'thanh_van_chau',
    order: 1,
    name: 'Thanh Vân Châu',
    realmTier: 'Luyện Khí – Trúc Cơ',
    requirementText: 'Đã mở · Khu khởi đầu',
    description:
      'Tông môn phồn hoa với Tứ Đại Các (Luyện Đan, Luyện Khí, Tàng Kinh, Vạn Bảo Lâu), Tụ Linh Trận Quảng Trường, Thạch Bi Thí Luyện, Kiếm Trủng và Cổ Kiếm Đàn.',
    bossName: 'Huyết Ma Long · Yêu Vương',
    unlocked: true,
    playable: true,
    mapX: 16,
    mapY: 62,
    accentColor: '#34d399',
    connections: ['huyen_bang_coc', 'xich_hoa_hoang_mac'],
  },
  {
    id: 'huyen_bang_coc',
    order: 2,
    name: 'Huyền Băng Cốc',
    realmTier: 'Trúc Cơ – Kim Đan',
    requirementText: 'Đã mở · Bay Linh Chu ngay',
    description:
      'Thung lũng tuyết trắng 6000×4500 ngập tràn tinh thể linh băng, Hàn Băng Điện, Động Phủ cổ và Thần Điểu Băng Phượng ngự trị.',
    bossName: 'Băng Phượng · Tuyết Vực Thần Điểu',
    unlocked: true,
    playable: true,
    mapX: 30,
    mapY: 31,
    accentColor: '#38bdf8',
    connections: ['thanh_van_chau', 'xich_hoa_hoang_mac', 'loi_minh_son_mach'],
  },
  {
    id: 'xich_hoa_hoang_mac',
    order: 3,
    name: 'Xích Hỏa Hoang Mạc',
    realmTier: 'Kim Đan',
    requirementText: 'Đã mở · Bay Linh Chu ngay',
    description:
      'Biển cát đỏ cam rực lửa, sông dung nham chảy sáng rực, Hỏa Thần Điện uy nghi, tàn tích cổ thành và Boss Hỏa Kỳ Lân phun mưa lửa.',
    bossName: 'Hỏa Kỳ Lân · Viêm Đế Thần Thú',
    unlocked: true,
    playable: true,
    mapX: 45,
    mapY: 68,
    accentColor: '#f97316',
    connections: ['thanh_van_chau', 'huyen_bang_coc', 'van_doc_dam_lay'],
  },
  {
    id: 'van_doc_dam_lay',
    order: 4,
    name: 'Vạn Độc Đầm Lầy',
    realmTier: 'Nguyên Anh',
    requirementText: 'Đã mở · Bay Linh Chu ngay',
    description:
      'Đầm lầy chướng khí xanh lục mịt mùng, hồ độc sủi bọt, Vạn Độc Môn đèn lồng ma mị, nấm phát sáng khổng lồ và Cửu U Độc Xà Vương.',
    bossName: 'Cửu U Độc Xà Vương · Độc Tôn',
    unlocked: true,
    playable: true,
    mapX: 59,
    mapY: 43,
    accentColor: '#22c55e',
    connections: ['xich_hoa_hoang_mac', 'loi_minh_son_mach', 'u_minh_co_thanh'],
  },
  {
    id: 'loi_minh_son_mach',
    order: 5,
    name: 'Lôi Minh Sơn Mạch',
    realmTier: 'Hóa Thần',
    requirementText: 'Đã mở · Bay Linh Chu ngay',
    description:
      'Dãy núi đá tím cổ kính khe nứt phóng tia điện, cầu đá treo nối đỉnh núi, Lôi Thần Điện uy nghiêm, Cột Dẫn Lôi nối chớp và Cửu Thiên Lôi Đế Thú.',
    bossName: 'Cửu Thiên Lôi Đế Thú · Lôi Hoàng',
    unlocked: true,
    playable: true,
    mapX: 69,
    mapY: 22,
    accentColor: '#a855f7',
    connections: ['huyen_bang_coc', 'van_doc_dam_lay', 'u_minh_co_thanh'],
  },
  {
    id: 'u_minh_co_thanh',
    order: 6,
    name: 'U Minh Cổ Thành',
    realmTier: 'Luyện Hư',
    requirementText: 'Đã mở · Bay Linh Chu ngay',
    description:
      'Cổ thành sương mù ma trơi lập lòe, U Minh Thành Môn, Diêm La Cổ Điện, sông Vong Xuyên cùng Cầu Nại Hà, thảm Bỉ Ngạn Hoa đỏ rực và U Minh Quỷ Vương.',
    bossName: 'U Minh Quỷ Vương · Minh Chủ',
    unlocked: true,
    playable: true,
    mapX: 78,
    mapY: 59,
    accentColor: '#2dd4bf',
    connections: ['van_doc_dam_lay', 'loi_minh_son_mach', 'dang_tien_dai'],
  },
  {
    id: 'dang_tien_dai',
    order: 7,
    name: 'Đăng Tiên Đài',
    realmTier: 'Đại Thừa · Phi Thăng',
    requirementText: 'Khóa · Yêu cầu Đại Thừa',
    description:
      'Đỉnh cao nhất của Hạ Giới, nơi tiếp dẫn Thiên Kiếp để phá vỡ hư không Phi Thăng Tiên Giới.',
    bossName: 'Thiên Kiếp Kiếm Linh',
    unlocked: false,
    playable: false,
    mapX: 89,
    mapY: 32,
    accentColor: '#fef08a',
    connections: ['u_minh_co_thanh'],
  },
];

export const IMMORTAL_ISLANDS: ImmortalIslandNode[] = [
  {
    id: 'dao_tri',
    name: 'Dao Trì Tiên Đảo',
    subtitle: 'Bàn Đào Linh Tuyền',
    mapX: 20,
    mapY: 58,
    size: 'md',
    accentColor: '#5eead4',
  },
  {
    id: 'bong_lai',
    name: 'Bồng Lai Vân Cung',
    subtitle: 'Tiên Vụ Vạn Trượng',
    mapX: 38,
    mapY: 28,
    size: 'md',
    accentColor: '#93c5fd',
  },
  {
    id: 'cuu_tieu',
    name: 'Cửu Tiêu Kiếm Tông',
    subtitle: 'Tiên Kiếm Thánh Địa',
    mapX: 54,
    mapY: 60,
    size: 'lg',
    accentColor: '#fde047',
  },
  {
    id: 'thai_hu',
    name: 'Thái Hư Tinh Hải',
    subtitle: 'Tinh Hà Vô Lượng',
    mapX: 73,
    mapY: 30,
    size: 'md',
    accentColor: '#c084fc',
  },
  {
    id: 'lang_tieu',
    name: 'Lăng Tiêu Thiên Đỉnh',
    subtitle: 'Tiên Đế Chi Đỉnh',
    mapX: 84,
    mapY: 58,
    size: 'lg',
    accentColor: '#fca5a5',
  },
];

// ---------------------------------------------------------------------------
// ZONE 1: THANH VÂN CHÂU (6000 x 4500 px — Bustling Tứ Đại Các Sect Town!)
// ---------------------------------------------------------------------------
export const THANH_VAN_CONFIG: PlayableZoneConfig = {
  id: 'thanh_van_chau',
  name: 'Thanh Vân Châu',
  shortName: 'Thanh Vân Châu',
  subtitle: 'Thanh Vân Trấn · Tứ Đại Các · Kiếm Trủng · Rừng Trúc · Cổ Kiếm Đàn',
  realmTier: 'Luyện Khí – Trúc Cơ',
  cols: STANDARD_MAP_COLS,
  rows: STANDARD_MAP_ROWS,
  width: STANDARD_MAP_WIDTH,
  height: STANDARD_MAP_HEIGHT,
  bgColor: '#1b3528',
  minimapBg: '#1e4632',
  dockPosition: { x: 640, y: 2560 },
  dockShipPosition: { x: 448, y: 2560 },
  playerSpawnAtTown: { x: 2720, y: 2610 },
  playerSpawnAtDock: { x: 688, y: 2560 },
  safeCenter: { x: 2720, y: 2560 },
  plazaFormationCenter: { x: 2720, y: 2560 },
  plazaFormationRadius: 132,
  dpsStelePosition: { x: 2896, y: 2560 },
  farmCenter: { x: 4540, y: 2560 },
  bossAltarCenter: { x: 2720, y: 780 },
  bossKind: 'world_boss',
  bossName: 'Huyết Ma Long · Yêu Vương',
  bossTitle: 'Thái Cổ Yêu Vương · Cổ Kiếm Đàn',
  bossAltarColor: '#ef4444',
  bossAltarAccent: '#facc15',
  npcs: [
    {
      id: 'npc_sect_master',
      name: 'Chưởng Môn Truyền Công',
      title: 'Đại Điện Tông Môn · Đổi Phái',
      role: 'sect_master',
      x: 2720,
      y: 2334,
      greeting:
        'Tam Đại Tông Môn đồng nguyên nhất khí! Hãy thử chiêu trên Thạch Bi Thí Luyện phía Đông quảng trường hoặc tự do đổi giữa Kiếm Tu, Lôi Tu, Đao Tu miễn phí!',
    },
    {
      id: 'npc_elder',
      name: 'Trưởng Lão Thanh Vân',
      title: 'Tàng Kinh Các 3 Tầng · Nhiệm Vụ',
      role: 'elder',
      x: 2496,
      y: 2444,
      greeting:
        'Thanh Vân Trấn nay đã mở rộng Tứ Đại Các, Tụ Linh Trận Quảng Trường và Kiếm Trủng phía Bắc! Đạo hữu hãy ra Bến Linh Chu bay sang Huyền Băng Cốc, Xích Hỏa Hoang Mạc hay Vạn Độc Đầm Lầy!',
    },
    {
      id: 'npc_merchant',
      name: 'Linh Dược Tiên Cô',
      title: 'Luyện Đan Các · Đan Dược & Lò Đan',
      role: 'merchant',
      x: 2944,
      y: 2444,
      greeting:
        'Lò Đan đồng trước Luyện Đan Các đang khai hỏa luyện đan! Đạo hữu có thể mua Hồi Xuân Đan, nâng cấp Pháp Bảo hoặc thu thập Linh Thảo ngoài bãi quái!',
    },
    {
      id: 'npc_boatman_tv',
      name: 'Thuyền Phu Vân Hải',
      title: 'Chưởng Quản Bến Linh Chu',
      role: 'boatman',
      x: 640,
      y: 2498,
      greeting:
        'Hải trình Linh Chu đã thông suốt cả 4 Châu: Thanh Vân Châu, Huyền Băng Cốc, Xích Hỏa Hoang Mạc và Vạn Độc Đầm Lầy! Đạo hữu muốn xuất phát tới đâu?',
    },
  ],
  monsterSpawns: [
    // Western & Central Rừng Trúc (Melee + Ranged)
    { id: 'tv_m1', kind: 'wolf_fiend', name: 'Yêu Lang Rừng Trúc', x: 3680, y: 2220, patrolRadius: 130 },
    { id: 'tv_m2', kind: 'bamboo_mage', name: 'Trúc Yêu Pháp Sư', x: 3760, y: 2780, patrolRadius: 120 },
    { id: 'tv_m3', kind: 'bamboo_mage', name: 'Trúc Yêu Pháp Sư', x: 3980, y: 1840, patrolRadius: 125 },
    { id: 'tv_m4', kind: 'wolf_fiend', name: 'Yêu Lang Rừng Trúc', x: 4040, y: 3120, patrolRadius: 145 },
    { id: 'tv_m5', kind: 'fox_spirit', name: 'Trúc Lâm Hồ Yêu', x: 4080, y: 2460, patrolRadius: 130 },
    // Deep Rừng Trúc across the mountain stream
    { id: 'tv_m6', kind: 'wolf_fiend', name: 'Yêu Lang Rừng Trúc', x: 4820, y: 1860, patrolRadius: 150 },
    { id: 'tv_m7', kind: 'bamboo_mage', name: 'Trúc Yêu Pháp Sư', x: 4940, y: 2520, patrolRadius: 135 },
    { id: 'tv_m8', kind: 'fox_spirit', name: 'Trúc Lâm Hồ Yêu', x: 4860, y: 3260, patrolRadius: 145 },
    { id: 'tv_m9', kind: 'sword_golem', name: 'Kiếm Khôi Cổ Mộ', x: 5340, y: 2220, patrolRadius: 135 },
    { id: 'tv_m10', kind: 'sword_golem', name: 'Kiếm Khôi Cổ Mộ', x: 5320, y: 2940, patrolRadius: 135 },
    { id: 'tv_m11', kind: 'wolf_fiend', name: 'Yêu Lang Rừng Trúc', x: 5380, y: 1480, patrolRadius: 140 },
    { id: 'tv_m12', kind: 'blossom_demon', name: 'Độc Vụ Yêu Hoa', x: 5280, y: 3680, patrolRadius: 140 },
    { id: 'tv_m13', kind: 'fox_spirit', name: 'Trúc Lâm Hồ Yêu', x: 4320, y: 3740, patrolRadius: 140 },
    { id: 'tv_m14', kind: 'bamboo_mage', name: 'Trúc Yêu Pháp Sư', x: 4540, y: 1340, patrolRadius: 125 },
    // Kiếm Trủng & Northern Guardians approaching Cổ Kiếm Đàn
    { id: 'tv_m15', kind: 'sword_golem', name: 'Kiếm Khôi Cổ Mộ', x: 2260, y: 1460, patrolRadius: 120 },
    { id: 'tv_m16', kind: 'bamboo_mage', name: 'Trúc Yêu Pháp Sư', x: 3180, y: 1460, patrolRadius: 120 },
    { id: 'tv_m17', kind: 'sword_golem', name: 'Kiếm Khôi Cổ Mộ', x: 2040, y: 1080, patrolRadius: 120 },
    { id: 'tv_m18', kind: 'blossom_demon', name: 'Độc Vụ Yêu Hoa', x: 3420, y: 1080, patrolRadius: 120 },
  ],
  defaultAmbient: 'petals',
  getRegionAt(x, y) {
    if (x < 1120 && y >= 2100 && y <= 3020) {
      return {
        id: 'ben_linh_chu',
        name: 'Bến Linh Chu · An Toàn',
        isSafeZone: true,
        ambient: 'petals',
      };
    }
    if (y < 1520 && x >= 1780 && x <= 3660) {
      return {
        id: 'co_kiem_dan',
        name: 'Cổ Kiếm Đàn · PvP & Boss',
        isSafeZone: false,
        ambient: 'embers',
      };
    }
    if (x >= 1940 && x <= 3500 && y >= 1960 && y <= 3160) {
      return {
        id: 'thanh_van_tran',
        name: 'Thanh Vân Trấn · An Toàn',
        isSafeZone: true,
        ambient: 'petals',
      };
    }
    return {
      id: 'rung_truc',
      name: 'Rừng Trúc Yêu Thú',
      isSafeZone: false,
      ambient: 'bamboo',
    };
  },
};

// ---------------------------------------------------------------------------
// ZONE 2: HUYỀN BĂNG CỐC (Expanded 6000 x 4500 px!)
// ---------------------------------------------------------------------------
export const HUYEN_BANG_CONFIG: PlayableZoneConfig = {
  id: 'huyen_bang_coc',
  name: 'Huyền Băng Cốc',
  shortName: 'Huyền Băng Cốc',
  subtitle: 'Bến Tuyết Cảng · Hàn Băng Điện · Băng Lâm Tuyết Nguyên · Hàn Băng Tế Đàn',
  realmTier: 'Trúc Cơ – Kim Đan',
  cols: STANDARD_MAP_COLS,
  rows: STANDARD_MAP_ROWS,
  width: STANDARD_MAP_WIDTH,
  height: STANDARD_MAP_HEIGHT,
  bgColor: '#1e3448',
  minimapBg: '#2b4f6e',
  dockPosition: { x: 640, y: 2400 },
  dockShipPosition: { x: 448, y: 2400 },
  playerSpawnAtTown: { x: 1640, y: 2420 },
  playerSpawnAtDock: { x: 688, y: 2400 },
  safeCenter: { x: 1580, y: 2400 },
  farmCenter: { x: 4180, y: 2520 },
  bossAltarCenter: { x: 3120, y: 820 },
  bossKind: 'ice_phoenix_boss',
  bossName: 'Băng Phượng · Tuyết Vực Thần Điểu',
  bossTitle: 'Thượng Cổ Thần Điểu · Hàn Băng Tế Đàn',
  bossAltarColor: '#38bdf8',
  bossAltarAccent: '#e0f2fe',
  npcs: [
    {
      id: 'npc_boatman_hb',
      name: 'Thuyền Phu Băng Hà',
      title: 'Bến Linh Chu Tuyết Cảng',
      role: 'boatman',
      x: 640,
      y: 2338,
      greeting:
        'Hàn khí Huyền Băng Cốc thấu xương! Đạo hữu muốn lên Linh Chu tới Thanh Vân Châu, Xích Hỏa Hoang Mạc hay Vạn Độc Đầm Lầy?',
    },
    {
      id: 'npc_ice_merchant',
      name: 'Hàn Tuyết Tiên Cô',
      title: 'Hàn Băng Điện · Đan Dược',
      role: 'merchant',
      x: 1580,
      y: 2292,
      greeting:
        'Băng Phượng tại Hàn Băng Tế Đàn phía Bắc cực kỳ hung mãnh. Đừng quên thu thập Tuyết Linh Thảo và Mỏ Linh Thạch rải rác ngoài Băng Lâm!',
    },
  ],
  monsterSpawns: [
    { id: 'hb_m1', kind: 'ice_wolf', name: 'Băng Lang', x: 2560, y: 2040, patrolRadius: 135 },
    { id: 'hb_m2', kind: 'snow_sprite', name: 'Tuyết Tinh Linh', x: 2680, y: 2740, patrolRadius: 130 },
    { id: 'hb_m3', kind: 'ice_wolf', name: 'Băng Lang', x: 3120, y: 2380, patrolRadius: 135 },
    { id: 'hb_m4', kind: 'ice_golem', name: 'Hàn Băng Tinh Khôi', x: 3260, y: 1740, patrolRadius: 120 },
    { id: 'hb_m5', kind: 'snow_sprite', name: 'Tuyết Tinh Linh', x: 3380, y: 3120, patrolRadius: 135 },
    { id: 'hb_m6', kind: 'ice_wolf', name: 'Băng Lang', x: 4380, y: 1940, patrolRadius: 145 },
    { id: 'hb_m7', kind: 'ice_golem', name: 'Hàn Băng Tinh Khôi', x: 4620, y: 2560, patrolRadius: 130 },
    { id: 'hb_m8', kind: 'snow_sprite', name: 'Tuyết Tinh Linh', x: 4540, y: 3280, patrolRadius: 135 },
    { id: 'hb_m9', kind: 'ice_golem', name: 'Hàn Băng Tinh Khôi', x: 5180, y: 2140, patrolRadius: 130 },
    { id: 'hb_m10', kind: 'ice_wolf', name: 'Băng Lang', x: 5260, y: 2920, patrolRadius: 140 },
    { id: 'hb_m11', kind: 'snow_sprite', name: 'Tuyết Tinh Linh', x: 5120, y: 1420, patrolRadius: 130 },
    { id: 'hb_m12', kind: 'ice_golem', name: 'Hàn Băng Tinh Khôi', x: 4980, y: 3680, patrolRadius: 135 },
    { id: 'hb_m13', kind: 'ice_wolf', name: 'Băng Lang', x: 2480, y: 1380, patrolRadius: 125 },
    { id: 'hb_m14', kind: 'snow_sprite', name: 'Tuyết Tinh Linh', x: 3740, y: 1380, patrolRadius: 125 },
    { id: 'hb_m15', kind: 'ice_wolf', name: 'Băng Lang', x: 2360, y: 3560, patrolRadius: 135 },
    { id: 'hb_m16', kind: 'snow_sprite', name: 'Tuyết Tinh Linh', x: 3640, y: 3680, patrolRadius: 130 },
  ],
  defaultAmbient: 'snow',
  getRegionAt(x, y) {
    if (x < 2040 && y >= 1880 && y <= 2920) {
      return {
        id: 'tuyet_cang',
        name: 'Tuyết Cảng · Bến Linh Chu',
        isSafeZone: true,
        ambient: 'snow',
      };
    }
    if (y < 1460 && x >= 2240 && x <= 4020) {
      return {
        id: 'han_bang_dan',
        name: 'Hàn Băng Tế Đàn · Boss',
        isSafeZone: false,
        ambient: 'snow',
      };
    }
    return {
      id: 'bang_lam',
      name: 'Băng Lâm Tuyết Nguyên',
      isSafeZone: false,
      ambient: 'snow',
    };
  },
};

// ---------------------------------------------------------------------------
// ZONE 3: XÍCH HỎA HOANG MẠC (6000 x 4500 px · Cảnh giới Kim Đan!)
// ---------------------------------------------------------------------------
export const XICH_HOA_CONFIG: PlayableZoneConfig = {
  id: 'xich_hoa_hoang_mac',
  name: 'Xích Hỏa Hoang Mạc',
  shortName: 'Xích Hỏa Mạc',
  subtitle: 'Hỏa Thần Điện · Sông Dung Nham · Cổ Thành Phế Tích · Hỏa Thần Đàn',
  realmTier: 'Kim Đan',
  cols: STANDARD_MAP_COLS,
  rows: STANDARD_MAP_ROWS,
  width: STANDARD_MAP_WIDTH,
  height: STANDARD_MAP_HEIGHT,
  bgColor: '#431a0d',
  minimapBg: '#6c2d14',
  dockPosition: { x: 640, y: 2400 },
  dockShipPosition: { x: 448, y: 2400 },
  playerSpawnAtTown: { x: 1620, y: 2420 },
  playerSpawnAtDock: { x: 688, y: 2400 },
  safeCenter: { x: 1580, y: 2400 },
  farmCenter: { x: 4160, y: 2500 },
  bossAltarCenter: { x: 3160, y: 820 },
  bossKind: 'fire_qilin_boss',
  bossName: 'Hỏa Kỳ Lân · Viêm Đế Thần Thú',
  bossTitle: 'Thái Cổ Thần Thú · Hỏa Thần Đàn',
  bossAltarColor: '#f97316',
  bossAltarAccent: '#fde047',
  npcs: [
    {
      id: 'npc_boatman_xh',
      name: 'Thuyền Phu Xích Diễm',
      title: 'Bến Linh Chu Xích Hỏa',
      role: 'boatman',
      x: 640,
      y: 2338,
      greeting:
        'Cát nóng Xích Hỏa Hoang Mạc như thiêu đốt! Đạo hữu muốn lên Linh Chu sang Vạn Độc Đầm Lầy hay quay về Thanh Vân Châu?',
    },
    {
      id: 'npc_fire_merchant',
      name: 'Viêm Đan Trưởng Lão',
      title: 'Hỏa Thần Điện · Đan Dược',
      role: 'merchant',
      x: 1580,
      y: 2292,
      greeting:
        'Hỏa Kỳ Lân phía Bắc mỗi lần lao húc đều để lại vệt lửa thiêu đốt mặt đất! Hãy chuẩn bị Hồi Xuân Đan và né vòng cảnh báo đỏ thật kỹ!',
    },
  ],
  monsterSpawns: [
    // Desert ruins & volcanic approaches (Hỏa Sư melee + Dung Nham Pháp Sư ranged)
    { id: 'xh_m1', kind: 'fire_lion', name: 'Hỏa Sư Hoang Mạc', x: 2540, y: 2060, patrolRadius: 140 },
    { id: 'xh_m2', kind: 'lava_mage', name: 'Dung Nham Pháp Sư', x: 2680, y: 2740, patrolRadius: 130 },
    { id: 'xh_m3', kind: 'fire_lion', name: 'Hỏa Sư Hoang Mạc', x: 3140, y: 2380, patrolRadius: 140 },
    { id: 'xh_m4', kind: 'lava_mage', name: 'Dung Nham Pháp Sư', x: 3280, y: 1760, patrolRadius: 130 },
    { id: 'xh_m5', kind: 'fire_lion', name: 'Hỏa Sư Hoang Mạc', x: 3360, y: 3120, patrolRadius: 145 },
    // East bank across the flowing lava river
    { id: 'xh_m6', kind: 'fire_lion', name: 'Hỏa Sư Hoang Mạc', x: 4480, y: 1920, patrolRadius: 145 },
    { id: 'xh_m7', kind: 'lava_mage', name: 'Dung Nham Pháp Sư', x: 4640, y: 2520, patrolRadius: 135 },
    { id: 'xh_m8', kind: 'fire_lion', name: 'Hỏa Sư Hoang Mạc', x: 4580, y: 3260, patrolRadius: 145 },
    { id: 'xh_m9', kind: 'lava_mage', name: 'Dung Nham Pháp Sư', x: 5220, y: 2140, patrolRadius: 135 },
    { id: 'xh_m10', kind: 'fire_lion', name: 'Hỏa Sư Hoang Mạc', x: 5280, y: 2940, patrolRadius: 145 },
    { id: 'xh_m11', kind: 'lava_mage', name: 'Dung Nham Pháp Sư', x: 5140, y: 1440, patrolRadius: 130 },
    { id: 'xh_m12', kind: 'fire_lion', name: 'Hỏa Sư Hoang Mạc', x: 5040, y: 3680, patrolRadius: 140 },
    // Northern approaches to Hỏa Thần Đàn
    { id: 'xh_m13', kind: 'fire_lion', name: 'Hỏa Sư Hoang Mạc', x: 2520, y: 1380, patrolRadius: 125 },
    { id: 'xh_m14', kind: 'lava_mage', name: 'Dung Nham Pháp Sư', x: 3780, y: 1380, patrolRadius: 125 },
    { id: 'xh_m15', kind: 'fire_lion', name: 'Hỏa Sư Hoang Mạc', x: 2380, y: 3560, patrolRadius: 140 },
    { id: 'xh_m16', kind: 'lava_mage', name: 'Dung Nham Pháp Sư', x: 3680, y: 3720, patrolRadius: 130 },
  ],
  defaultAmbient: 'sandstorm',
  getRegionAt(x, y) {
    if (x < 2060 && y >= 1880 && y <= 2920) {
      return {
        id: 'xich_hoa_cang',
        name: 'Hỏa Thần Điện · An Toàn',
        isSafeZone: true,
        ambient: 'sandstorm',
      };
    }
    if (y < 1460 && x >= 2280 && x <= 4060) {
      return {
        id: 'hoa_than_dan',
        name: 'Hỏa Thần Đàn · Boss',
        isSafeZone: false,
        ambient: 'embers',
      };
    }
    return {
      id: 'hoa_mac',
      name: 'Xích Hỏa Hoang Mạc',
      isSafeZone: false,
      ambient: 'sandstorm',
    };
  },
};

// ---------------------------------------------------------------------------
// ZONE 4: VẠN ĐỘC ĐẦM LẦY (6000 x 4500 px · Cảnh giới Nguyên Anh!)
// ---------------------------------------------------------------------------
export const VAN_DOC_CONFIG: PlayableZoneConfig = {
  id: 'van_doc_dam_lay',
  name: 'Vạn Độc Đầm Lầy',
  shortName: 'Vạn Độc Đầm',
  subtitle: 'Vạn Độc Môn · Hồ Độc Sủi Bọt · Nấm Phát Sáng · Cửu U Độc Đàn',
  realmTier: 'Nguyên Anh',
  cols: STANDARD_MAP_COLS,
  rows: STANDARD_MAP_ROWS,
  width: STANDARD_MAP_WIDTH,
  height: STANDARD_MAP_HEIGHT,
  bgColor: '#10241c',
  minimapBg: '#163524',
  dockPosition: { x: 640, y: 2400 },
  dockShipPosition: { x: 448, y: 2400 },
  playerSpawnAtTown: { x: 1620, y: 2420 },
  playerSpawnAtDock: { x: 688, y: 2400 },
  safeCenter: { x: 1580, y: 2400 },
  farmCenter: { x: 4160, y: 2500 },
  bossAltarCenter: { x: 3160, y: 820 },
  bossKind: 'poison_serpent_boss',
  bossName: 'Cửu U Độc Xà Vương · Độc Tôn',
  bossTitle: 'Nguyên Anh Yêu Tôn · Cửu U Độc Đàn',
  bossAltarColor: '#22c55e',
  bossAltarAccent: '#c084fc',
  npcs: [
    {
      id: 'npc_boatman_vd',
      name: 'Thuyền Phu U Minh',
      title: 'Bến Linh Chu Vạn Độc',
      role: 'boatman',
      x: 640,
      y: 2338,
      greeting:
        'Chướng khí Vạn Độc Đầm Lầy bao phủ tứ phương! Đạo hữu muốn lên Linh Chu trở về Thanh Vân Châu hay bay sang Xích Hỏa Hoang Mạc?',
    },
    {
      id: 'npc_venom_merchant',
      name: 'Bích Độc Dược Sư',
      title: 'Vạn Độc Môn · Giải Độc & Đan Dược',
      role: 'merchant',
      x: 1580,
      y: 2292,
      greeting:
        'Cửu U Độc Xà Vương phun độc hình nón cực rộng và tạo vũng độc trên mặt đất. Hãy tận dụng cầu ván gỗ hoặc Ngự Kiếm Phi Hành vượt qua hồ độc!',
    },
  ],
  monsterSpawns: [
    // Marsh mounds & plank bridge approaches (Độc Nhện melee + Hoa Ăn Thịt Phun Độc ranged)
    { id: 'vd_m1', kind: 'venom_spider', name: 'Độc Nhện Đầm Lầy', x: 2540, y: 2040, patrolRadius: 135 },
    { id: 'vd_m2', kind: 'carnivore_flower', name: 'Hoa Ăn Thịt Phun Độc', x: 2680, y: 2740, patrolRadius: 110 },
    { id: 'vd_m3', kind: 'venom_spider', name: 'Độc Nhện Đầm Lầy', x: 3140, y: 2380, patrolRadius: 135 },
    { id: 'vd_m4', kind: 'carnivore_flower', name: 'Hoa Ăn Thịt Phun Độc', x: 3320, y: 1780, patrolRadius: 110 },
    { id: 'vd_m5', kind: 'venom_spider', name: 'Độc Nhện Đầm Lầy', x: 3360, y: 3140, patrolRadius: 140 },
    // Eastern marsh islands
    { id: 'vd_m6', kind: 'venom_spider', name: 'Độc Nhện Đầm Lầy', x: 4460, y: 1940, patrolRadius: 140 },
    { id: 'vd_m7', kind: 'carnivore_flower', name: 'Hoa Ăn Thịt Phun Độc', x: 4640, y: 2520, patrolRadius: 115 },
    { id: 'vd_m8', kind: 'venom_spider', name: 'Độc Nhện Đầm Lầy', x: 4580, y: 3260, patrolRadius: 140 },
    { id: 'vd_m9', kind: 'carnivore_flower', name: 'Hoa Ăn Thịt Phun Độc', x: 5220, y: 2140, patrolRadius: 115 },
    { id: 'vd_m10', kind: 'venom_spider', name: 'Độc Nhện Đầm Lầy', x: 5280, y: 2940, patrolRadius: 140 },
    { id: 'vd_m11', kind: 'carnivore_flower', name: 'Hoa Ăn Thịt Phun Độc', x: 5140, y: 1440, patrolRadius: 115 },
    { id: 'vd_m12', kind: 'venom_spider', name: 'Độc Nhện Đầm Lầy', x: 5040, y: 3680, patrolRadius: 135 },
    // Northern approach to Cửu U Độc Đàn
    { id: 'vd_m13', kind: 'venom_spider', name: 'Độc Nhện Đầm Lầy', x: 2520, y: 1380, patrolRadius: 125 },
    { id: 'vd_m14', kind: 'carnivore_flower', name: 'Hoa Ăn Thịt Phun Độc', x: 3780, y: 1380, patrolRadius: 115 },
    { id: 'vd_m15', kind: 'venom_spider', name: 'Độc Nhện Đầm Lầy', x: 2380, y: 3560, patrolRadius: 135 },
    { id: 'vd_m16', kind: 'carnivore_flower', name: 'Hoa Ăn Thịt Phun Độc', x: 3680, y: 3720, patrolRadius: 115 },
  ],
  defaultAmbient: 'poison_mist',
  getRegionAt(x, y) {
    if (x < 2060 && y >= 1880 && y <= 2920) {
      return {
        id: 'van_doc_cang',
        name: 'Vạn Độc Môn · An Toàn',
        isSafeZone: true,
        ambient: 'poison_mist',
      };
    }
    if (y < 1460 && x >= 2280 && x <= 4060) {
      return {
        id: 'cuu_u_dan',
        name: 'Cửu U Độc Đàn · Boss',
        isSafeZone: false,
        ambient: 'poison_mist',
      };
    }
    return {
      id: 'doc_dam',
      name: 'Vạn Độc Đầm Lầy',
      isSafeZone: false,
      ambient: 'poison_mist',
    };
  },
};

// ---------------------------------------------------------------------------
// ZONE 5: LÔI MINH SƠN MẠCH (6000 x 4500 px · Cảnh giới Hóa Thần!)
// ---------------------------------------------------------------------------
export const LOI_MINH_CONFIG: PlayableZoneConfig = {
  id: 'loi_minh_son_mach',
  name: 'Lôi Minh Sơn Mạch',
  shortName: 'Lôi Minh Sơn',
  subtitle: 'Lôi Thần Điện · Cột Dẫn Lôi · Cầu Đá Treo · Lôi Đế Đàn',
  realmTier: 'Hóa Thần',
  cols: STANDARD_MAP_COLS,
  rows: STANDARD_MAP_ROWS,
  width: STANDARD_MAP_WIDTH,
  height: STANDARD_MAP_HEIGHT,
  bgColor: '#191326',
  minimapBg: '#271e3d',
  zoneTintColor: 'rgba(88, 28, 135, 0.09)',
  dockPosition: { x: 640, y: 2400 },
  dockShipPosition: { x: 448, y: 2400 },
  playerSpawnAtTown: { x: 2560, y: 2430 },
  playerSpawnAtDock: { x: 688, y: 2400 },
  safeCenter: { x: 2560, y: 2400 },
  farmCenter: { x: 4480, y: 2480 },
  bossAltarCenter: { x: 3160, y: 820 },
  bossKind: 'thunder_emperor_boss',
  bossName: 'Cửu Thiên Lôi Đế Thú · Lôi Hoàng',
  bossTitle: 'Hóa Thần Thần Thú · Lôi Đế Đàn',
  bossAltarColor: '#a855f7',
  bossAltarAccent: '#38bdf8',
  npcs: [
    {
      id: 'npc_boatman_lm',
      name: 'Thuyền Phu Lôi Cảng',
      title: 'Bến Linh Chu Lôi Minh',
      role: 'boatman',
      x: 640,
      y: 2338,
      greeting:
        'Linh Chu Lôi Minh Sơn Mạch đã sẵn sàng! Đạo hữu muốn vượt tầng mây sang U Minh Cổ Thành hay trở về các châu trước?',
    },
    {
      id: 'npc_thunder_elder',
      name: 'Lôi Minh Trưởng Lão',
      title: 'Lôi Thần Điện · Độ Kiếp & Lôi Tinh',
      role: 'merchant',
      x: 2560,
      y: 2296,
      greeting:
        'Cửu Thiên Lôi Đế Thú ở Lôi Đế Đàn phía Bắc có thể phóng Lôi Quang hình chữ thập cực nguy hiểm và tạo bão điện khi dưới 50% HP. Nhớ dùng Thuấn Bộ né kịp thời!',
    },
  ],
  monsterSpawns: [
    // Western & Central Thunder Peaks (Lôi Viên melee + Lôi Pháp Khôi Lỗi ranged)
    { id: 'lm_m1', kind: 'thunder_ape', name: 'Lôi Viên', x: 3560, y: 2040, patrolRadius: 135 },
    { id: 'lm_m2', kind: 'thunder_golem', name: 'Lôi Pháp Khôi Lỗi', x: 3680, y: 2760, patrolRadius: 115 },
    { id: 'lm_m3', kind: 'thunder_ape', name: 'Lôi Viên', x: 3980, y: 2360, patrolRadius: 135 },
    { id: 'lm_m4', kind: 'thunder_golem', name: 'Lôi Pháp Khôi Lỗi', x: 4180, y: 1760, patrolRadius: 120 },
    { id: 'lm_m5', kind: 'thunder_ape', name: 'Lôi Viên', x: 4220, y: 3120, patrolRadius: 140 },
    // Eastern High Thunder Ridge across the suspension bridges
    { id: 'lm_m6', kind: 'thunder_ape', name: 'Lôi Viên', x: 4720, y: 1960, patrolRadius: 140 },
    { id: 'lm_m7', kind: 'thunder_golem', name: 'Lôi Pháp Khôi Lỗi', x: 4860, y: 2520, patrolRadius: 120 },
    { id: 'lm_m8', kind: 'thunder_ape', name: 'Lôi Viên', x: 4780, y: 3260, patrolRadius: 140 },
    { id: 'lm_m9', kind: 'thunder_golem', name: 'Lôi Pháp Khôi Lỗi', x: 5280, y: 2140, patrolRadius: 125 },
    { id: 'lm_m10', kind: 'thunder_ape', name: 'Lôi Viên', x: 5320, y: 2940, patrolRadius: 140 },
    { id: 'lm_m11', kind: 'thunder_golem', name: 'Lôi Pháp Khôi Lỗi', x: 5160, y: 1440, patrolRadius: 120 },
    { id: 'lm_m12', kind: 'thunder_ape', name: 'Lôi Viên', x: 5080, y: 3680, patrolRadius: 135 },
    // Northern & Southern Ridges
    { id: 'lm_m13', kind: 'thunder_ape', name: 'Lôi Viên', x: 2520, y: 1420, patrolRadius: 130 },
    { id: 'lm_m14', kind: 'thunder_golem', name: 'Lôi Pháp Khôi Lỗi', x: 3820, y: 1420, patrolRadius: 125 },
    { id: 'lm_m15', kind: 'thunder_ape', name: 'Lôi Viên', x: 2240, y: 3560, patrolRadius: 140 },
    { id: 'lm_m16', kind: 'thunder_golem', name: 'Lôi Pháp Khôi Lỗi', x: 3580, y: 3680, patrolRadius: 125 },
  ],
  defaultAmbient: 'thunder_clouds',
  getRegionAt(x, y) {
    if (
      (x < 1180 && y >= 2040 && y <= 2780) ||
      (x >= 2040 && x <= 3100 && y >= 1980 && y <= 2860)
    ) {
      return {
        id: 'loi_minh_cang',
        name: 'Lôi Thần Điện · An Toàn',
        isSafeZone: true,
        ambient: 'thunder_clouds',
      };
    }
    if (y < 1460 && x >= 2280 && x <= 4060) {
      return {
        id: 'loi_de_dan',
        name: 'Lôi Đế Đàn · Boss',
        isSafeZone: false,
        ambient: 'thunder_clouds',
      };
    }
    return {
      id: 'loi_son',
      name: 'Lôi Minh Sơn Mạch',
      isSafeZone: false,
      ambient: 'thunder_clouds',
    };
  },
};

// ---------------------------------------------------------------------------
// ZONE 6: U MINH CỔ THÀNH (6000 x 4500 px · Cảnh giới Luyện Hư!)
// ---------------------------------------------------------------------------
export const U_MINH_CONFIG: PlayableZoneConfig = {
  id: 'u_minh_co_thanh',
  name: 'U Minh Cổ Thành',
  shortName: 'U Minh Thành',
  subtitle: 'U Minh Thành Môn · Diêm La Cổ Điện · Sông Vong Xuyên · Cầu Nại Hà',
  realmTier: 'Luyện Hư',
  cols: STANDARD_MAP_COLS,
  rows: STANDARD_MAP_ROWS,
  width: STANDARD_MAP_WIDTH,
  height: STANDARD_MAP_HEIGHT,
  bgColor: '#0c161e',
  minimapBg: '#162431',
  zoneTintColor: 'rgba(13, 45, 58, 0.11)',
  dockPosition: { x: 640, y: 2400 },
  dockShipPosition: { x: 448, y: 2400 },
  playerSpawnAtTown: { x: 1840, y: 2420 },
  playerSpawnAtDock: { x: 688, y: 2400 },
  safeCenter: { x: 1840, y: 2400 },
  farmCenter: { x: 4420, y: 2480 },
  bossAltarCenter: { x: 3160, y: 820 },
  bossKind: 'ghost_king_boss',
  bossName: 'U Minh Quỷ Vương · Minh Chủ',
  bossTitle: 'Luyện Hư Minh Chủ · Diêm La Đàn',
  bossAltarColor: '#2dd4bf',
  bossAltarAccent: '#f43f5e',
  npcs: [
    {
      id: 'npc_boatman_um',
      name: 'Đò Phu Vong Xuyên',
      title: 'Bến Linh Chu U Minh',
      role: 'boatman',
      x: 640,
      y: 2338,
      greeting:
        'Sương mù U Minh Cổ Thành lạnh thấu xương! Đạo hữu muốn lên Linh Chu trở về Lôi Minh Sơn Mạch hay các châu khác?',
    },
    {
      id: 'npc_ghost_keeper',
      name: 'Thủ Mộ Đạo Quân',
      title: 'Diêm La Cổ Điện · Đan Dược & Dẫn Lộ',
      role: 'merchant',
      x: 1840,
      y: 2292,
      greeting:
        'Qua Cầu Nại Hà vượt Sông Vong Xuyên là khu Bỉ Ngạn Hoa và Diêm La Đàn. Cẩn thận xích sắt U Minh trói chân và loạt nổ xoắn ốc của U Minh Quỷ Vương!',
    },
  ],
  monsterSpawns: [
    // Western ruined street & Vong Xuyên riverside (Âm Binh Kiếm Sĩ melee + U Hồn Pháp Sư ranged)
    { id: 'um_m1', kind: 'ghost_swordsman', name: 'Âm Binh Kiếm Sĩ', x: 2660, y: 2040, patrolRadius: 135 },
    { id: 'um_m2', kind: 'ghost_mage', name: 'U Hồn Pháp Sư', x: 2740, y: 2760, patrolRadius: 120 },
    { id: 'um_m3', kind: 'ghost_swordsman', name: 'Âm Binh Kiếm Sĩ', x: 3220, y: 2380, patrolRadius: 135 },
    { id: 'um_m4', kind: 'ghost_mage', name: 'U Hồn Pháp Sư', x: 3340, y: 1780, patrolRadius: 120 },
    { id: 'um_m5', kind: 'ghost_swordsman', name: 'Âm Binh Kiếm Sĩ', x: 3280, y: 3120, patrolRadius: 140 },
    // Eastern Ghost Quarter across Cầu Nại Hà & Sông Vong Xuyên
    { id: 'um_m6', kind: 'ghost_swordsman', name: 'Âm Binh Kiếm Sĩ', x: 4540, y: 1940, patrolRadius: 140 },
    { id: 'um_m7', kind: 'ghost_mage', name: 'U Hồn Pháp Sư', x: 4680, y: 2520, patrolRadius: 125 },
    { id: 'um_m8', kind: 'ghost_swordsman', name: 'Âm Binh Kiếm Sĩ', x: 4620, y: 3260, patrolRadius: 140 },
    { id: 'um_m9', kind: 'ghost_mage', name: 'U Hồn Pháp Sư', x: 5220, y: 2140, patrolRadius: 125 },
    { id: 'um_m10', kind: 'ghost_swordsman', name: 'Âm Binh Kiếm Sĩ', x: 5280, y: 2940, patrolRadius: 140 },
    { id: 'um_m11', kind: 'ghost_mage', name: 'U Hồn Pháp Sư', x: 5140, y: 1440, patrolRadius: 125 },
    { id: 'um_m12', kind: 'ghost_swordsman', name: 'Âm Binh Kiếm Sĩ', x: 5040, y: 3680, patrolRadius: 135 },
    // Northern & Southern Ruined Wards
    { id: 'um_m13', kind: 'ghost_swordsman', name: 'Âm Binh Kiếm Sĩ', x: 2480, y: 1400, patrolRadius: 125 },
    { id: 'um_m14', kind: 'ghost_mage', name: 'U Hồn Pháp Sư', x: 3820, y: 1400, patrolRadius: 125 },
    { id: 'um_m15', kind: 'ghost_swordsman', name: 'Âm Binh Kiếm Sĩ', x: 2380, y: 3560, patrolRadius: 135 },
    { id: 'um_m16', kind: 'ghost_mage', name: 'U Hồn Pháp Sư', x: 3680, y: 3720, patrolRadius: 125 },
  ],
  defaultAmbient: 'ghost_mist',
  getRegionAt(x, y) {
    if (x < 2320 && y >= 1920 && y <= 2880) {
      return {
        id: 'u_minh_cang',
        name: 'Diêm La Cổ Điện · An Toàn',
        isSafeZone: true,
        ambient: 'ghost_mist',
      };
    }
    if (y < 1460 && x >= 2280 && x <= 4060) {
      return {
        id: 'diem_la_dan',
        name: 'Diêm La Đàn · Boss',
        isSafeZone: false,
        ambient: 'ghost_mist',
      };
    }
    return {
      id: 'u_minh_thanh',
      name: 'U Minh Cổ Thành',
      isSafeZone: false,
      ambient: 'ghost_mist',
    };
  },
};

export const PLAYABLE_ZONES: Record<PlayableZoneId, PlayableZoneConfig> = {
  thanh_van_chau: THANH_VAN_CONFIG,
  huyen_bang_coc: HUYEN_BANG_CONFIG,
  xich_hoa_hoang_mac: XICH_HOA_CONFIG,
  van_doc_dam_lay: VAN_DOC_CONFIG,
  loi_minh_son_mach: LOI_MINH_CONFIG,
  u_minh_co_thanh: U_MINH_CONFIG,
};

export function getZoneConfig(zoneId: PlayableZoneId): PlayableZoneConfig {
  return PLAYABLE_ZONES[zoneId] ?? THANH_VAN_CONFIG;
}

export function isZonePlayable(zoneId: ZoneId): zoneId is PlayableZoneId {
  return (
    zoneId === 'thanh_van_chau' ||
    zoneId === 'huyen_bang_coc' ||
    zoneId === 'xich_hoa_hoang_mac' ||
    zoneId === 'van_doc_dam_lay' ||
    zoneId === 'loi_minh_son_mach' ||
    zoneId === 'u_minh_co_thanh'
  );
}
