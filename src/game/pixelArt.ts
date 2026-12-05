import type { Direction4, EnemyKind, NpcRole, RemotePlayerState, WorldProp } from './types';

export interface BakedSprite {
  normal: HTMLCanvasElement;
  flash: HTMLCanvasElement;
  w: number;
  h: number;
}

export interface CharacterSpriteSet {
  down: { idle: [BakedSprite, BakedSprite]; run: [BakedSprite, BakedSprite]; attack: BakedSprite };
  up: { idle: [BakedSprite, BakedSprite]; run: [BakedSprite, BakedSprite]; attack: BakedSprite };
  side: { idle: [BakedSprite, BakedSprite]; run: [BakedSprite, BakedSprite]; attack: BakedSprite };
  meditate: BakedSprite;
}

export type RobeTheme = RemotePlayerState['robeTheme'];

export interface TopDownSpriteBank {
  tiles: Record<number, HTMLCanvasElement>;
  waterAlt: HTMLCanvasElement;
  cloudWaterAlt: HTMLCanvasElement;
  lavaAlt: HTMLCanvasElement;
  poisonWaterAlt: HTMLCanvasElement;
  thunderCrackAlt: HTMLCanvasElement;
  vongXuyenAlt: HTMLCanvasElement;
  decals: Record<number, HTMLCanvasElement>;
  props: Record<WorldProp['kind'], HTMLCanvasElement>;
  cultivators: Record<RobeTheme, CharacterSpriteSet>;
  npcs: Record<NpcRole, [BakedSprite, BakedSprite]>;
  enemies: Record<EnemyKind, [BakedSprite, BakedSprite]>;
  flyingSword: HTMLCanvasElement;
  giantSword: HTMLCanvasElement;
}

function makeCanvas(w: number, h: number): HTMLCanvasElement {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return c;
}

function bakeGrid(
  grid: string[],
  palette: Record<string, string>,
  scale = 2
): BakedSprite {
  const rows = grid.length;
  const cols = grid[0].length;
  const w = cols * scale;
  const h = rows * scale;
  const normal = makeCanvas(w, h);
  const flash = makeCanvas(w, h);
  const nCtx = normal.getContext('2d')!;
  const fCtx = flash.getContext('2d')!;

  for (let r = 0; r < rows; r++) {
    const line = grid[r];
    for (let c = 0; c < cols; c++) {
      const ch = line[c];
      if (ch === '.' || ch === ' ') continue;
      const color = palette[ch];
      if (!color) continue;
      nCtx.fillStyle = color;
      nCtx.fillRect(c * scale, r * scale, scale, scale);
      fCtx.fillStyle = '#ffffff';
      fCtx.fillRect(c * scale, r * scale, scale, scale);
    }
  }
  return { normal, flash, w, h };
}

const ROBE_PALETTES: Record<
  RobeTheme,
  { main: string; shade: string; trim: string; sash: string; hair: string }
> = {
  jade: { main: '#e6f7f2', shade: '#8ec7bd', trim: '#facc15', sash: '#0d9488', hair: '#171c2b' },
  crimson: { main: '#fee2e2', shade: '#dc2626', trim: '#fde047', sash: '#7f1d1d', hair: '#1c1218' },
  azure: { main: '#dbeafe', shade: '#3b82f6', trim: '#93c5fd', sash: '#1e3a8a', hair: '#141c2f' },
  violet: { main: '#f3e8ff', shade: '#9333ea', trim: '#fde047', sash: '#4c1d95', hair: '#1d142b' },
  emerald: { main: '#d1fae5', shade: '#059669', trim: '#fef08a', sash: '#064e3b', hair: '#12201b' },
  amber: { main: '#fef3c7', shade: '#d97706', trim: '#fef9c3', sash: '#78350f', hair: '#23170d' },
};

function buildCultivatorPalette(theme: RobeTheme): Record<string, string> {
  const t = ROBE_PALETTES[theme];
  return {
    K: '#0b0f1a', // crisp dark pixel outline
    H: t.hair,
    C: '#facc15', // topknot crown
    S: '#fde1c6', // warm skin
    E: '#111827', // eyes
    R: t.main, // primary robe
    D: t.shade, // shaded robe fold
    G: t.trim, // gold trim
    B: t.sash, // Daoist waist sash / ribbon
    W: '#ffffff', // highlight
    P: '#2b3042', // boots
    J: '#5eead4', // jade sword blade
  };
}

// 18x18 Top-Down Chibi-Wuxia Cultivator Grids (36x36 at 2x scale!)
const CULTIVATOR_DOWN_IDLE_0 = [
  '.......KCCK.......',
  '......KHHHHK......',
  '.....KHHHHHHK.....',
  '.....KHSSSSHKK....',
  '.....KSEssESHK....'.replace(/s/g, 'S'),
  '.....KSSSSSSK.....',
  '....KKRRRRRRKK....',
  '...KDRRGRRGDRRK...',
  '...KDRBBBBBBDRK...',
  '...KSRBGGGGBRSK...',
  '....KRRRRRRRRK....',
  '....KDRRRRRRDK....',
  '....KDRRGRRRDK....',
  '....KDRRRRRRDK....',
  '.....KDRRRRDK.....',
  '.....KKPKKPKK.....',
  '......KKKKKK......',
  '..................',
];

const CULTIVATOR_DOWN_IDLE_1 = [
  '..................',
  '.......KCCK.......',
  '......KHHHHK......',
  '.....KHHHHHHK.....',
  '....KKHSSSSHK.....',
  '.....KSESSSSK.....',
  '....KKRRRRRRKK....',
  '...KDRRGRRGDRRK...',
  '...KDRBBBBBBDRK...',
  '...KSRBGGGGBRSK...',
  '...KKRRRRRRRRKK...',
  '....KDRRRRRRDK....',
  '....KDRRGRRRDK....',
  '....KDRRRRRRDK....',
  '.....KDRRRRDK.....',
  '.....KKPKKPKK.....',
  '......KKKKKK......',
  '..................',
];

const CULTIVATOR_DOWN_RUN_0 = [
  '.......KCCK.......',
  '......KHHHHK......',
  '.....KHHHHHHK.....',
  '.....KHSSSSHK.....',
  '.....KSESSSSK.....',
  '....KKRRRRRRKK....',
  '...KDRRGRRGDRRK...',
  '..KSRDBBBBBBDK....',
  '....KRRBGGGGRSK...',
  '....KRRRRRRRRK....',
  '...KDRRRRRRRDK....',
  '...KDRRGRRRRDK....',
  '....KDRRRRRDK.....',
  '....KKPPKKRRK.....',
  '.....KKKK.KPPK....',
  '...........KK.....',
  '..................',
  '..................',
];

const CULTIVATOR_DOWN_RUN_1 = [
  '.......KCCK.......',
  '......KHHHHK......',
  '.....KHHHHHHK.....',
  '.....KHSSSSHK.....',
  '.....KSESSSSK.....',
  '....KKRRRRRRKK....',
  '...KDRRGRRGDRRK...',
  '....KDBBBBBBDKSK..',
  '...KSRGGGGBRRK....',
  '....KRRRRRRRRK....',
  '....KDRRRRRRRDK...',
  '....KDRRRRGRRDK...',
  '.....KDRRRRRDK....',
  '....KRRKKPPKK.....',
  '...KPPK.KKKK......',
  '....KK............',
  '..................',
  '..................',
];

const CULTIVATOR_DOWN_ATTACK = [
  '.......KCCK.......',
  '......KHHHHK......',
  '.....KHHHHHHK.....',
  '.....KHSSSSHK.....',
  '.....KSESSSSK.....',
  '....KKRRRRRRKK....',
  '...KDRRGRRGDRRKK..',
  '...KDRBBBBBBDRSK..',
  '....KRRBGGGGRRGJJK',
  '....KRRRRRRRRKJWJK',
  '...KDRRRRRRRDKJJK.',
  '...KDRRGRRRRDK.K..',
  '....KDRRRRRDK.....',
  '....KKPP.KPPK.....',
  '.....KK...KK......',
  '..................',
  '..................',
  '..................',
];

const CULTIVATOR_UP_IDLE_0 = [
  '.......KCCK.......',
  '......KHHHHK......',
  '.....KHHHHHHK.....',
  '.....KHHHHHHK.....',
  '.....KHHBBHHK.....',
  '.....KHHHHHHK.....',
  '....KKRRRRRRKK....',
  '...KDRRRRRRRDRK...',
  '...KDRBBBBBBDRK...',
  '...KDRBGGGGBDRK...',
  '....KRRRRRRRRK....',
  '....KDRRBBBRDK....',
  '....KDRRBBBRDK....',
  '....KDRRRRRRDK....',
  '.....KDRRRRDK.....',
  '.....KKPKKPKK.....',
  '......KKKKKK......',
  '..................',
];

const CULTIVATOR_UP_IDLE_1 = [
  '..................',
  '.......KCCK.......',
  '......KHHHHK......',
  '.....KHHHHHHK.....',
  '.....KHHHHHHK.....',
  '....KKHHBBHHKK....',
  '....KKRRRRRRKK....',
  '...KDRRRRRRRDRK...',
  '...KDRBBBBBBDRK...',
  '...KDRBGGGGBDRK...',
  '...KKRRRRRRRRKK...',
  '....KDRRBBBRDK....',
  '....KDRRBBBRDK....',
  '....KDRRRRRRDK....',
  '.....KDRRRRDK.....',
  '.....KKPKKPKK.....',
  '......KKKKKK......',
  '..................',
];

const CULTIVATOR_UP_RUN_0 = [
  '.......KCCK.......',
  '......KHHHHK......',
  '.....KHHHHHHK.....',
  '.....KHHHHHHK.....',
  '.....KHHBBHHK.....',
  '....KKRRRRRRKK....',
  '...KDRRRRRRRDRK...',
  '...KDRBBBBBBDRK...',
  '....KRRBGGGGRK....',
  '....KRRRRRRRRK....',
  '...KDRRBBBRRDK....',
  '...KDRRRRRRRDK....',
  '....KDRRRRRDK.....',
  '....KKPPKKRRK.....',
  '.....KKKK.KPPK....',
  '...........KK.....',
  '..................',
  '..................',
];

const CULTIVATOR_UP_RUN_1 = [
  '.......KCCK.......',
  '......KHHHHK......',
  '.....KHHHHHHK.....',
  '.....KHHHHHHK.....',
  '.....KHHBBHHK.....',
  '....KKRRRRRRKK....',
  '...KDRRRRRRRDRK...',
  '...KDRBBBBBBDRK...',
  '....KRRBGGGGRK....',
  '....KRRRRRRRRK....',
  '....KDRRBBBRRDK...',
  '....KDRRRRRRRDK...',
  '.....KDRRRRRDK....',
  '....KRRKKPPKK.....',
  '...KPPK.KKKK......',
  '....KK............',
  '..................',
  '..................',
];

const CULTIVATOR_SIDE_IDLE_0 = [
  '.......KCCK.......',
  '......KHHHHK......',
  '.....KHHHHHHK.....',
  '....KHHHSSSSK.....',
  '....KHHHSSESK.....',
  '.....KHHSSSSK.....',
  '.....KRRRRRKK.....',
  '....KDRRRGRRK.....',
  '....KDRBBBBBK.....',
  '....KDRBGGGSK.....',
  '....KRRRRRRRK.....',
  '....KDRRRRRDK.....',
  '....KDRRGRRDK.....',
  '.....KDRRRDK......',
  '.....KDRRRDK......',
  '.....KKPKKPK......',
  '......KKKKKK......',
  '..................',
];

const CULTIVATOR_SIDE_IDLE_1 = [
  '..................',
  '.......KCCK.......',
  '......KHHHHK......',
  '....KKHHHHHHK.....',
  '...KHHHHSSSSK.....',
  '....KHHHSSESK.....',
  '.....KRRRRRKK.....',
  '....KDRRRGRRK.....',
  '....KDRBBBBBK.....',
  '....KDRBGGGSK.....',
  '...KKRRRRRRRK.....',
  '....KDRRRRRDK.....',
  '....KDRRGRRDK.....',
  '.....KDRRRDK......',
  '.....KDRRRDK......',
  '.....KKPKKPK......',
  '......KKKKKK......',
  '..................',
];

const CULTIVATOR_SIDE_RUN_0 = [
  '........KCCK......',
  '.......KHHHHK.....',
  '.....KKHHHHHHK....',
  '....KHHHHSSSSK....',
  '.....KHHHSSESK....',
  '......KRRRRRKK....',
  '.....KDRRRGRRK....',
  '....KDRBBBBBSK....',
  '....KDRBGGGRK.....',
  '...KDRRRRRRRK.....',
  '...KDRRRGRRDK.....',
  '....KDRRRRRK......',
  '...KKPPKKRRK......',
  '..KPPKK..KPPK.....',
  '...KK.....KK......',
  '..................',
  '..................',
  '..................',
];

const CULTIVATOR_SIDE_RUN_1 = [
  '........KCCK......',
  '.......KHHHHK.....',
  '.....KKHHHHHHK....',
  '....KHHHHSSSSK....',
  '.....KHHHSSESK....',
  '......KRRRRRKK....',
  '.....KDRRRGRRK....',
  '....KDRBBBBBK.....',
  '....KDRBGGGRSK....',
  '....KDRRRRRRK.....',
  '....KDRRGRRDK.....',
  '.....KDRRRRK......',
  '.....KKPPPKK......',
  '......KPPPK.......',
  '.......KKK........',
  '..................',
  '..................',
  '..................',
];

const CULTIVATOR_SIDE_ATTACK = [
  '........KCCK......',
  '.......KHHHHK.....',
  '.....KKHHHHHHK....',
  '....KHHHHSSSSK....',
  '.....KHHHSSESK....',
  '......KRRRRRKK....',
  '.....KDRRRGRRKK...',
  '....KDRBBBBBRSGJJK',
  '....KDRBGGGGRKJWJK',
  '...KDRRRRRRRK.KJJK',
  '...KDRRRGRRDK.....',
  '....KDRRRRRK......',
  '...KKPP..KPPK.....',
  '...KK.....KK......',
  '..................',
  '..................',
  '..................',
  '..................',
];

const CULTIVATOR_MEDITATE = [
  '..................',
  '.......KCCK.......',
  '......KHHHHK......',
  '.....KHHHHHHK.....',
  '.....KHSSSSHK.....',
  '.....KSSSSSSK.....',
  '....KKRRRRRRKK....',
  '...KDRRGRRGDRRK...',
  '...KDRBBSSBBDRK...',
  '...KDRBGWWGBDRK...',
  '...KRRRRRRRRRRK...',
  '..KDRRRRRRRRRRDK..',
  '..KDRRGRRRRGRRDK..',
  '..KKDDDDDDDDDDKK..',
  '...KKKKKKKKKKKK...',
  '..................',
  '..................',
  '..................',
];

function buildCharacterSet(theme: RobeTheme): CharacterSpriteSet {
  const pal = buildCultivatorPalette(theme);
  return {
    down: {
      idle: [bakeGrid(CULTIVATOR_DOWN_IDLE_0, pal), bakeGrid(CULTIVATOR_DOWN_IDLE_1, pal)],
      run: [bakeGrid(CULTIVATOR_DOWN_RUN_0, pal), bakeGrid(CULTIVATOR_DOWN_RUN_1, pal)],
      attack: bakeGrid(CULTIVATOR_DOWN_ATTACK, pal),
    },
    up: {
      idle: [bakeGrid(CULTIVATOR_UP_IDLE_0, pal), bakeGrid(CULTIVATOR_UP_IDLE_1, pal)],
      run: [bakeGrid(CULTIVATOR_UP_RUN_0, pal), bakeGrid(CULTIVATOR_UP_RUN_1, pal)],
      attack: bakeGrid(CULTIVATOR_UP_RUN_0, pal),
    },
    side: {
      idle: [bakeGrid(CULTIVATOR_SIDE_IDLE_0, pal), bakeGrid(CULTIVATOR_SIDE_IDLE_1, pal)],
      run: [bakeGrid(CULTIVATOR_SIDE_RUN_0, pal), bakeGrid(CULTIVATOR_SIDE_RUN_1, pal)],
      attack: bakeGrid(CULTIVATOR_SIDE_ATTACK, pal),
    },
    meditate: bakeGrid(CULTIVATOR_MEDITATE, pal),
  };
}

// NPC Sprites (Grand Elder & Elixir Merchant)
const ELDER_GRID_0 = [
  '.......KGGK.......',
  '......KWWWWK......',
  '.....KWWWWWWK.....',
  '.....KWSSSSWK.....',
  '.....KSEssESK.....'.replace(/s/g, 'S'),
  '.....KSWWWWWK.....',
  '....KKWWWWWWRK....',
  '...KDRRWWWWDRRK...',
  '...KDRBWWWWBDRK...',
  '...KSRBGGGGBRSK...',
  '....KRRRRRRRRK....',
  '....KDRRGRRRDK....',
  '....KDRRRRRRDK....',
  '....KDRRRRRRDK....',
  '.....KDRRRRDK.....',
  '.....KKPKKPKK.....',
  '......KKKKKK......',
  '..................',
];

const ELDER_GRID_1 = [
  '..................',
  '.......KGGK.......',
  '......KWWWWK......',
  '.....KWWWWWWK.....',
  '.....KWSSSSWK.....',
  '.....KSESSSSK.....',
  '.....KSWWWWWK.....',
  '....KKWWWWWWRK....',
  '...KDRRWWWWDRRK...',
  '...KDRBWWWWBDRK...',
  '...KSRBGGGGBRSK...',
  '....KRRRRRRRRK....',
  '....KDRRGRRRDK....',
  '....KDRRRRRRDK....',
  '.....KDRRRRDK.....',
  '.....KKPKKPKK.....',
  '......KKKKKK......',
  '..................',
];

// Monsters (18x18 at 2x = 36x36)
const FOX_SPIRIT_0 = [
  '....KK......KK....',
  '...KFFK....KFFK...',
  '...KFPK....KFPK...',
  '...KFFKKKKKKFFK...',
  '...KFFFFFFFFFFK...',
  '...KFFWFFFFWFFK...',
  '...KFFKFFFFKFFK...',
  '....KFFWWWWFFK....',
  '....KKFFFFFFKK....',
  '...KFFFWWWWFFFK...',
  '..KFFFFWWWWFFFFK..',
  '..KWWFFFFFFFFFKK..',
  '.KWWWWKFFFFFK.....',
  '..KWWK.KFK.KFK....',
  '........K...K.....',
  '..................',
  '..................',
  '..................',
];

const FOX_SPIRIT_1 = [
  '..................',
  '....KK......KK....',
  '...KFFK....KFFK...',
  '...KFPK....KFPK...',
  '...KFFKKKKKKFFK...',
  '...KFFFFFFFFFFK...',
  '...KFFWFFFFWFFK...',
  '...KFFKFFFFKFFK...',
  '....KFFWWWWFFK....',
  '...KKFFFFFFFFKK...',
  '..KFFFFWWWWFFFFK..',
  '.KWWFFFFFFFFFFKK..',
  '.KWWWWKFFFFFK.....',
  '..KWWK.KFK.KFK....',
  '........K...K.....',
  '..................',
  '..................',
  '..................',
];

const WOLF_FIEND_0 = [
  '...KK........KK...',
  '..KDDK......KDDK..',
  '..KDDKKKKKKKKDDK..',
  '..KDDDDDDDDDDDDK..',
  '..KDDKDDDDDDKDDK..',
  '..KDRKDDDDDDKRDK..',
  '...KDDDDWWDDDDK...',
  '...KDDWWWWWWDDK...',
  '..KKDDKDDDDKDDKK..',
  '.KDDDDDGGGGDDDDDK.',
  '.KDDKDDDDDDDDKDDK.',
  '.KDDKDDDDDDDDKDDK.',
  '..KK.KDDDDDDK.KK..',
  '.....KDDKKDDK.....',
  '.....KWWKKWWK.....',
  '......KKKKKK......',
  '..................',
  '..................',
];

const WOLF_FIEND_1 = [
  '..................',
  '...KK........KK...',
  '..KDDK......KDDK..',
  '..KDDKKKKKKKKDDK..',
  '..KDDDDDDDDDDDDK..',
  '..KDRKDDDDDDKRDK..',
  '...KDDDDWWDDDDK...',
  '...KDDWWWWWWDDK...',
  '..KKDDKDDDDKDDKK..',
  '.KDDDDDGGGGDDDDDK.',
  '.KDDKDDDDDDDDKDDK.',
  '..KK.KDDDDDDK.KK..',
  '....KDDK..KDDK....',
  '....KWWK..KWWK....',
  '.....KK....KK.....',
  '..................',
  '..................',
  '..................',
];

const BLOSSOM_DEMON_0 = [
  '......KKKKKK......',
  '....KKPPPPPPKK....',
  '...KPPWPPPPWPPK...',
  '..KPPPPPPPPPPPPK..',
  '..KPPKYYYYYYKPPK..',
  '..KPPKYKYYKYKPPK..',
  '...KPPYYYYYYPPK...',
  '....KKPPPPPPKK....',
  '.....KKGGGGKK.....',
  '...KKGGGGGGGGKK...',
  '..KGGKGGGGGGKGGK..',
  '...KK.KGGGGK.KK...',
  '......KGGGGK......',
  '.....KGGKKGGK.....',
  '.....KK....KK.....',
  '..................',
  '..................',
  '..................',
];

const BLOSSOM_DEMON_1 = [
  '..................',
  '......KKKKKK......',
  '....KKPPPPPPKK....',
  '...KPPWPPPPWPPK...',
  '..KPPPPPPPPPPPPK..',
  '..KPPKYYYYYYKPPK..',
  '..KPPKYKYYKYKPPK..',
  '...KPPYYYYYYPPK...',
  '....KKPPPPPPKK....',
  '....KKGGGGGGKK....',
  '..KGGKGGGGGGKGGK..',
  '...KK.KGGGGK.KK...',
  '......KGGGGK......',
  '....KGGK..KGGK....',
  '....KK......KK....',
  '..................',
  '..................',
  '..................',
];

// Ranged Mob Zone 1: Trúc Yêu Pháp Sư (Bamboo Spirit Mage with glowing emerald orb & staff!)
const BAMBOO_MAGE_0 = [
  '......KKKKKK......',
  '....KKGGGGGGKK....',
  '...KGGDDDDDDGGK...',
  '..KGGDKKKKKKDGGK..',
  '..KGDKKEKKEKKDGK..',
  '...KDKWKKKKWKDK...',
  '....KKGYYYYGKK.KCK',
  '...KGGGGGGGGGGKWCW',
  '..KGGDGGGGGGDGGKCK',
  '..KGDKGGGGGGKDGKDK',
  '...KK.KGGGGK.KK.KD',
  '.....KGGYYGGK...KD',
  '.....KGGDDGGK...KD',
  '....KGGDDDDGGK..KK',
  '....KKDDDDDDKK....',
  '......KKKKKK......',
  '..................',
  '..................',
];

const BAMBOO_MAGE_1 = [
  '..................',
  '......KKKKKK......',
  '....KKGGGGGGKK....',
  '...KGGDDDDDDGGK...',
  '..KGGDKKKKKKDGGK..',
  '..KGDKKEKKEKKDGK..',
  '...KDKWKKKKWKDKCK.',
  '....KKGYYYYGKKWCW.',
  '...KGGGGGGGGGGKCK.',
  '..KGGDGGGGGGDGGKDK',
  '..KGDKGGGGGGKDGKD.',
  '...KK.KGGGGK.KKKD.',
  '.....KGGYYGGK..KD.',
  '....KGGDDDDGGK.KK.',
  '....KKDDDDDDKK....',
  '......KKKKKK......',
  '..................',
  '..................',
];

// Ranged Mob Zone 2: Tuyết Tinh Linh (Floating Ice Crystal Sprite with frost halo & crystal wings!)
const SNOW_SPRITE_0 = [
  '.......KKKK.......',
  '......KWWWWK......',
  '....KKWCCCCWKK....',
  '...KCCWWWWWWCCK...',
  '..KCCWKWWWWKWCCK..',
  '.KBBKWKBBBBKWKBBK.',
  'KBBWKCCWWWWCCKWBBK',
  'KBBWKKCCCCCCKKWBBK',
  '.KKBBKCCWWCCKBBKK.',
  '...KK.KCCCCK.KK...',
  '.....KCCWWCCK.....',
  '....KBBCCCCBBK....',
  '.....KBBCCBBK.....',
  '......KBBBBK......',
  '.......KCCK.......',
  '........KK........',
  '..................',
  '..................',
];

const SNOW_SPRITE_1 = [
  '..................',
  '.......KKKK.......',
  '......KWWWWK......',
  '....KKWCCCCWKK....',
  '...KCCWWWWWWCCK...',
  '..KCCWKWWWWKWCCK..',
  '.KBBKWKBBBBKWKBBK.',
  '.KBBKCCWWWWCCKBBK.',
  'KBBWKKCCCCCCKKWBBK',
  '.KKBBKCCWWCCKBBKK.',
  '....KKKCCCCKKK....',
  '.....KCCWWCCK.....',
  '....KBBCCCCBBK....',
  '.....KBBCCBBK.....',
  '......KBBBBK......',
  '.......KCCK.......',
  '........KK........',
  '..................',
];

const SWORD_GOLEM_0 = [
  '......KKKKKK......',
  '.....KAAAAAAK.....',
  '....KAAKAAKAAK....',
  '....KACAAAAKAK....',
  '....KAAAAAAAAK....',
  '...KKAAAGGAAAKK...',
  '..KAAAAGGGGAAAAK..',
  '..KAAKAAAAAAKAAK..',
  '..KAAKAGGGGAKAAK..',
  '..KCCKAAAAAAKCCK..',
  '...KK.KAAAAK.KK...',
  '......KAAAAK......',
  '.....KAAKKAAK.....',
  '.....KAAKKAAK.....',
  '.....KKK..KKK.....',
  '..................',
  '..................',
  '..................',
];

const SWORD_GOLEM_1 = [
  '..................',
  '......KKKKKK......',
  '.....KAAAAAAK.....',
  '....KAAKAAKAAK....',
  '....KACAAAAKAK....',
  '....KAAAAAAAAK....',
  '...KKAAAGGAAAKK...',
  '..KAAAAGGGGAAAAK..',
  '..KAAKAAAAAAKAAK..',
  '..KAAKAGGGGAKAAK..',
  '..KCCKAAAAAAKCCK..',
  '...KK.KAAAAK.KK...',
  '.....KAAKKAAK.....',
  '....KAAK..KAAK....',
  '....KKK....KKK....',
  '..................',
  '..................',
  '..................',
];

// World Boss: Huyết Ma Long · Yêu Vương (24x24 at 2.6x -> ~62x62!)
const WORLD_BOSS_0 = [
  '..KK................KK..',
  '.KGGK..............KGGK.',
  '..KGGK....KKKK....KGGK..',
  '...KGGKKKRRRRRRKKKGGK...',
  '....KRRRRRRRRRRRRRRK....',
  '....KRRKGGGGGGGGKRRK....',
  '....KRRKRRGKKGRRKRRK....',
  '.....KRRRRRRRRRRRRK.....',
  '...KKKRRDDWWWWDDDRKKK...',
  '..KDRRRRRRGGGGGRRRRRDK..',
  '.KDRRKRRRRRRRRRRRRKRRDK.',
  '.KDRRKRRDGGGGGGDRRKRRDK.',
  'KDRRKKRRDDDDDDDDRRKKRRDK',
  'KGGK..KRRRRRRRRRRK..KGGK',
  '.KK...KDRRRRRRRRDK...KK.',
  '.....KDRRRGGGGRRRDK.....',
  '.....KDRRRRRRRRRRDK.....',
  '....KDRRRKRRRRKRRRDK....',
  '....KDRRK.KRRK.KRRDK....',
  '....KGGK..KDDK..KGGK....',
  '.....KK....KK....KK.....',
  '........................',
  '........................',
  '........................',
];

const WORLD_BOSS_1 = [
  '........................',
  '..KK................KK..',
  '.KGGK..............KGGK.',
  '..KGGK....KKKK....KGGK..',
  '...KGGKKKRRRRRRKKKGGK...',
  '....KRRRRRRRRRRRRRRK....',
  '....KRRKGGGGGGGGKRRK....',
  '....KRRKRRWKKWRRKRRK....',
  '.....KRRRRRRRRRRRRK.....',
  '..KKKKRRDDWWWWDDDRKKKK..',
  '.KDRRRRRRRGGGGGRRRRRRDK.',
  'KDRRRKRRRRRRRRRRRRKRRRDK',
  'KGGKKKRRDGGGGGGDRRKKKGGK',
  '.KK...KRRRRRRRRRRK...KK.',
  '.....KDRRRRRRRRRRDK.....',
  '.....KDRRRGGGGRRRDK.....',
  '....KDRRRRRRRRRRRRDK....',
  '....KDRRK.KRRK.KRRDK....',
  '....KGGK..KDDK..KGGK....',
  '.....KK....KK....KK.....',
  '........................',
  '........................',
  '........................',
  '........................',
];

// Boatman NPC (Thuyền Phu with conical bamboo hat & cloak)
const BOATMAN_GRID_0 = [
  '......KKKKKK......',
  '....KKYYYYYYKK....',
  '..KKYYDDDDDYYKK...',
  '.KYYYYYYYYYYYYYK..',
  '..KKKSSSSSSSKKK...',
  '....KSESSSESK.....',
  '....KKBBBBBBKK....',
  '...KDBBGGGGBBDK...',
  '...KDBBBBBBBBDK...',
  '...KSBGGGGGGSBK...',
  '....KBBBBBBBBK....',
  '....KDBBBBBBDK....',
  '....KDBBGBBBDK....',
  '.....KDBBBBDK.....',
  '.....KKPKKPKK.....',
  '......KKKKKK......',
  '..................',
  '..................',
];

const BOATMAN_GRID_1 = [
  '..................',
  '......KKKKKK......',
  '....KKYYYYYYKK....',
  '..KKYYDDDDDYYKK...',
  '.KYYYYYYYYYYYYYK..',
  '..KKKSSSSSSSKKK...',
  '....KSESSSESK.....',
  '....KKBBBBBBKK....',
  '...KDBBGGGGBBDK...',
  '...KDBBBBBBBBDK...',
  '...KSBGGGGGGSBK...',
  '....KBBBBBBBBK....',
  '....KDBBBBBBDK....',
  '.....KDBBBBDK.....',
  '.....KKPKKPKK.....',
  '......KKKKKK......',
  '..................',
  '..................',
];

// Boss Băng Phượng · Tuyết Vực Thần Điểu (26x24 at 3x = 78x72)
const ICE_PHOENIX_0 = [
  '...........KKKK...........',
  '.........KKCCCCKK.........',
  '........KCCWWWWCCK........',
  '..KK....KCWWKKWWCK....KK..',
  '.KBBKK...KCWWWWCK...KKBBK.',
  'KBBCCKK..KCCGGCCK..KKCCBBK',
  'KBBWWCCKKKCCCCCCKKKCCWWBBK',
  'KBBWWWCCCCCCCCCCCCCCWWWBBK',
  '.KBBWWCCCWWWWWWWWCCCWWBBK.',
  '..KBBCCCCWWBBBBWWCCCCBBK..',
  '...KKBCCCWBBBBBBWCCCBKK...',
  '.....KCCCWWWWWWWWCCCK.....',
  '......KCCBBBBBBBBCCK......',
  '.......KCCWWWWWWCCK.......',
  '......KBBCCCCCCCCBBK......',
  '.....KBBCCWWCCWWCCBBK.....',
  '....KBBK.KCCWWCCK.KBBK....',
  '...KCCK..KBBCCBBK..KCCK...',
  '...KWWK..KCCWWCCK..KWWK...',
  '....KK....KCCCK.....KK....',
  '..........KWWWK...........',
  '...........KKK............',
  '..........................',
  '..........................',
];

const ICE_PHOENIX_1 = [
  '..........................',
  '...........KKKK...........',
  '.........KKCCCCKK.........',
  '........KCCWWWWCCK........',
  '...KK...KCWWKKWWCK...KK...',
  '..KBBKK..KCWWWWCK..KKBBK..',
  '.KBBCCKK.KCCGGCCK.KKCCBBK.',
  'KBBWWCCKKKCCCCCCKKKCCWWBBK',
  'KBBWWWCCCCCCCCCCCCCCWWWBBK',
  'KBBWWCCCCWWWWWWWWCCCCWWBBK',
  '.KBBCCCCCWWBBBBWWCCCCCBBK.',
  '..KKBCCCCWBBBBBBWCCCCBKK..',
  '....KKCCCWWWWWWWWCCCKK....',
  '......KCCBBBBBBBBCCK......',
  '.....KBBCCWWWWWWCCBBK.....',
  '....KBBK.KCCCCCCK.KBBK....',
  '...KCCK..KBBWWBBK..KCCK...',
  '..KWWK...KCCWWCCK...KWWK..',
  '...KK.....KCCCK......KK...',
  '..........KWWWK...........',
  '...........KKK............',
  '..........................',
  '..........................',
  '..........................',
];

// Zone 3 Melee: Hỏa Sư (Fiery Mane Desert Lion)
const FIRE_LION_0 = [
  '....KKK....KKK....',
  '...KFFFK..KFFFK...',
  '..KFOOOFFFFOOOFK..',
  '.KFOOYFFFFFFYOOFK.',
  '.KFOYFFKKKKFFYOFK.',
  '.KFOFFKWWWWKFFOFK.',
  '..KFFKWRFFRWKFFK..',
  '..KFFKKWWWWKKFFK..',
  '...KFOOYYYYOOFK...',
  '..KFFOOFFFFOOFFK..',
  '.KFOOFFYYYYFFOOFK.',
  '..KFFKFFFFFFKFFK..',
  '...KK.KFFFFK.KK...',
  '.....KFFKKFFK.....',
  '.....KYYKKYYK.....',
  '......KKKKKK......',
  '..................',
  '..................',
];

const FIRE_LION_1 = [
  '..................',
  '....KKK....KKK....',
  '...KFFFK..KFFFK...',
  '..KFOOOFFFFOOOFK..',
  '.KFOOYFFFFFFYOOFK.',
  '.KFOYFFKKKKFFYOFK.',
  '.KFOFFKWWWWKFFOFK.',
  '..KFFKWRFFRWKFFK..',
  '..KFFKKWWWWKKFFK..',
  '...KFOOYYYYOOFK...',
  '..KFFOOFFFFOOFFK..',
  '..KFFKFFFFFFKFFK..',
  '....KFFK..KFFK....',
  '....KYYK..KYYK....',
  '.....KK....KK.....',
  '..................',
  '..................',
  '..................',
];

// Zone 3 Ranged: Dung Nham Pháp Sư (Hooded Magma Cultist with glowing Fireball Staff)
const LAVA_MAGE_0 = [
  '......KKKKKK......',
  '....KKRRRRRRKK....',
  '...KRRDDDDDDRRK...',
  '..KRRDKKKKKKDRRK..',
  '..KRDKKYKKYKKDRK..',
  '...KDKWKKKKWKDK...',
  '....KKROOOORKK.KFK',
  '...KRRRRRRRRRRKWFK',
  '..KRRDRRRRRRDRRKFK',
  '..KRDKRRRRRRKDRKDK',
  '...KK.KRRRRK.KK.KD',
  '.....KRROORRK...KD',
  '.....KRRDDRRK...KD',
  '....KRRDDDDRRK..KK',
  '....KKDDDDDDKK....',
  '......KKKKKK......',
  '..................',
  '..................',
];

const LAVA_MAGE_1 = [
  '..................',
  '......KKKKKK......',
  '....KKRRRRRRKK....',
  '...KRRDDDDDDRRK...',
  '..KRRDKKKKKKDRRK..',
  '..KRDKKYKKYKKDRK..',
  '...KDKWKKKKWKDKFK.',
  '....KKROOOORKKWFK.',
  '...KRRRRRRRRRRKFK.',
  '..KRRDRRRRRRDRRKDK',
  '..KRDKRRRRRRKDRKD.',
  '...KK.KRRRRK.KKKD.',
  '.....KRROORRK..KD.',
  '....KRRDDDDRRK.KK.',
  '....KKDDDDDDKK....',
  '......KKKKKK......',
  '..................',
  '..................',
];

// Zone 3 Boss: Hỏa Kỳ Lân · Phần Thiên Thần Thú (26x24 at 3x = 78x72)
const FIRE_QILIN_0 = [
  '....KK..............KK....',
  '...KYYK............KYYK...',
  '....KYYK...KKKK...KYYK....',
  '....KOOYKKRRRRRRKKYOOK....',
  '...KFOOORRRRRRRRRROOOFK...',
  '..KFOOYRRKYYYYYYKRRYOOFK..',
  '..KFOYRRKRWKKKKWRKRRYOFK..',
  '...KFFRRRRRRRRRRRRRRFFK...',
  '..KKFOORRDDWWWWDDDRROFKK..',
  '.KFOOORRRRRYYYYRRRRROOOFK.',
  'KFOYRKRRRRRRRRRRRRRRKRYOFK',
  'KFFK.KRRDRRYYYYRRDRRK.KFFK',
  '.KK..KRRDDYYYYYYDDRRK..KK.',
  '....KRRRRRRRRRRRRRRRRK....',
  '....KDRRRROOOOOORRRRDK....',
  '...KDRRRRRRRRRRRRRRRRDK...',
  '...KDRRRKRRRRRRRRKRRRDK...',
  '...KDRRK.KRRRRRRK.KRRDK...',
  '...KYYK..KDRRRRDK..KYYK...',
  '....KK...KYYKKYYK...KK....',
  '..........KK..KK..........',
  '..........................',
  '..........................',
  '..........................',
];

const FIRE_QILIN_1 = [
  '..........................',
  '....KK..............KK....',
  '...KYYK............KYYK...',
  '....KYYK...KKKK...KYYK....',
  '....KOOYKKRRRRRRKKYOOK....',
  '...KFOOORRRRRRRRRROOOFK...',
  '..KFOOYRRKYYYYYYKRRYOOFK..',
  '..KFOYRRKRWKKKKWRKRRYOFK..',
  '...KFFRRRRRRRRRRRRRRFFK...',
  '.KKKFOORRDDWWWWDDDRROFKKK.',
  'KFOOORRRRRRYYYYRRRRRROOOFK',
  'KFFKKKRRDRRYYYYRRDRRKKKFFK',
  '.KK..KRRRRRRRRRRRRRRK..KK.',
  '....KDRRRROOOOOORRRRDK....',
  '...KDRRRRRRRRRRRRRRRRDK...',
  '...KDRRRKRRRRRRRRKRRRDK...',
  '...KDRRK.KDRRRRDK.KRRDK...',
  '...KYYK..KYYKKYYK..KYYK...',
  '....KK....KK..KK....KK....',
  '..........................',
  '..........................',
  '..........................',
  '..........................',
  '..........................',
];

// Zone 4 Melee: Độc Nhện (Venomous Purple-Green Marsh Spider)
const VENOM_SPIDER_0 = [
  '..................',
  '..KK..........KK..',
  '.KDK..KKKKKK..KDK.',
  '.KDK.KPPPPPPK.KDK.',
  '..KDKPPGGGGPPKDK..',
  'KK.KPPPGPPGPPPK.KK',
  'KDKPPPPPPPPPPPPKDK',
  '.KDKPPKGGGGKPPKDK.',
  '..KKPPKPKKPKPPKK..',
  '..KDKPPLLLLPPKDK..',
  '.KDK.KPPPPPPK.KDK.',
  'KDK..KPPGGPPK..KDK',
  'KK...KKPPPPKK...KK',
  '....KDK.KK.KDK....',
  '...KDK......KDK...',
  '....K........K....',
  '..................',
  '..................',
];

const VENOM_SPIDER_1 = [
  '..................',
  '..................',
  '..KK..KKKKKK..KK..',
  '.KDK.KPPPPPPK.KDK.',
  '..KDKPPGGGGPPKDK..',
  '.KKKPPPGPPGPPPKKK.',
  'KDKPPPPPPPPPPPPKDK',
  '.KDKPPKGGGGKPPKDK.',
  '..KKPPKPKKPKPPKK..',
  '.KDK.PPLLLLPP.KDK.',
  'KDK..KPPPPPPK..KDK',
  '.KK..KPPGGPPK..KK.',
  '.....KKPPPPKK.....',
  '...KDK..KK..KDK...',
  '..KDK........KDK..',
  '...K..........K...',
  '..................',
  '..................',
];

// Zone 4 Ranged: Hoa Ăn Thịt Phun Độc (Giant Glowing Carnivorous Venom Flower)
const CARNIVORE_FLOWER_0 = [
  '.....KKKKKKKK.....',
  '...KKPPPPPPPPKK...',
  '..KPPGGGGGGGGPPK..',
  '.KPPGKWWWWWWKGPPK.',
  '.KPGKWWKKKKWWKGPK.',
  '.KPGKWKLLLLKWKGPK.',
  '.KPPGKWWWWWWKGPPK.',
  '..KPPGGGGGGGGPPK..',
  '...KKPPGGGGPPKK...',
  '.....KKGGGGKK.....',
  '...KKGGDDDDGGKK...',
  '..KGGKGGGGGGKGGK..',
  '...KK.KGGGGK.KK...',
  '......KDDDDK......',
  '.....KGGKKGGK.....',
  '.....KK....KK.....',
  '..................',
  '..................',
];

const CARNIVORE_FLOWER_1 = [
  '..................',
  '.....KKKKKKKK.....',
  '...KKPPPPPPPPKK...',
  '..KPPGGGGGGGGPPK..',
  '.KPPGKWWWWWWKGPPK.',
  '.KPGKWKLLLLKWKGPK.',
  '.KPGKWWLLLLWWKGPK.',
  '..KPPGKWWWWKGPPK..',
  '...KKPPGGGGPPKK...',
  '....KKGGGGGGKK....',
  '..KGGKGGGGGGKGGK..',
  '...KK.KGGGGK.KK...',
  '......KDDDDK......',
  '....KGGK..KGGK....',
  '....KK......KK....',
  '..................',
  '..................',
  '..................',
];

// Zone 4 Boss: Cửu U Độc Xà Vương · Vạn Độc Yêu Hoàng (26x24 at 3x = 78x72)
const POISON_SERPENT_0 = [
  '.........KKKKKKKK.........',
  '.......KKGGGGGGGGKK.......',
  '......KGGPPPPPPPPGGK......',
  '.....KGGPPLLLLLLPPGGK.....',
  '....KGGPPKYYKKYYKPPGGK....',
  '....KGGPPKKKKKKKKPPGGK....',
  '.....KGGPPWKKKKWPPGGK.....',
  '......KKGGPPWWPPGGKK......',
  '....KKGGGGPPGGPPGGGGKK....',
  '...KGGPPPPGGGGGGPPPPGGK...',
  '..KGGPPGGGGLLLLGGGGPPGGK..',
  '..KGGPGGDDDDDDDDDDGGPGGK..',
  '...KGGGDDGGGGGGGGDDGGGK...',
  '....KKGDDGLLLLLLGDDGKK....',
  '...KGGPGGDDDDDDDDGGPGGK...',
  '..KGGPPGGGGLLLLGGGGPPGGK..',
  '..KGGPGGGGGGGGGGGGGGPGGK..',
  '...KGGPPGGGGGGGGGGPPGGK...',
  '....KKGGGPPPPPPPPGGGKK....',
  '......KKGGGGGGGGGGKK......',
  '........KKKGGGGKKK........',
  '...........KKKK...........',
  '..........................',
  '..........................',
];

const POISON_SERPENT_1 = [
  '..........................',
  '.........KKKKKKKK.........',
  '.......KKGGGGGGGGKK.......',
  '......KGGPPPPPPPPGGK......',
  '.....KGGPPLLLLLLPPGGK.....',
  '....KGGPPKYYKKYYKPPGGK....',
  '....KGGPPKKKKKKKKPPGGK....',
  '.....KGGPPWKKKKWPPGGK.....',
  '.....KKGGPPWWWWPPGGKK.....',
  '...KKGGGGPPGGGGPPGGGGKK...',
  '..KGGPPPPGGGGGGGGPPPPGGK..',
  '..KGGPPGGGGLLLLGGGGPPGGK..',
  '...KGGPGGDDDDDDDDGGPGGK...',
  '....KGGDDGLLLLLLGDDGGK....',
  '...KGGPGGDDDDDDDDGGPGGK...',
  '..KGGPPGGGGLLLLGGGGPPGGK..',
  '...KGGPPGGGGGGGGGGPPGGK...',
  '....KKGGGPPPPPPPPGGGKK....',
  '......KKGGGGGGGGGGKK......',
  '........KKKGGGGKKK........',
  '...........KKKK...........',
  '..........................',
  '..........................',
  '..........................',
];

// Zone 5 Mobs & Boss: Lôi Viên (18x18), Lôi Pháp Khôi Lỗi (18x18), Cửu Thiên Lôi Đế Thú (26x24)
const THUNDER_APE_0 = [
  '......KKKKKK......',
  '....KKPPCCPPKK....',
  '...KPPPPPPPPPPK...',
  '...KPKYYKKYYKPK...',
  '...KPPPPWWPPPPK...',
  '..KKDDPPPPPPDDKK..',
  '.KCCDDPPCCPPDDCCK.',
  'KCCDDPPPPPPPPDDCCK',
  'KCYDDPPDDDDPPDDYCK',
  '.KKDDPPPPPPPPDDKK.',
  '...KDDPPCCPPDDK...',
  '...KDDDDDDDDDDK...',
  '...KDDKK..KKDDK...',
  '..KDDKK....KKDDK..',
  '..KCCK......KCCK..',
  '..KKKK......KKKK..',
  '..................',
  '..................',
];

const THUNDER_APE_1 = [
  '..................',
  '......KKKKKK......',
  '....KKPPCCPPKK....',
  '...KPPPPPPPPPPK...',
  '...KPKYYKKYYKPK...',
  '..KKDDPPWWPPDDKK..',
  '.KCYDDPPCCPPDDYCK.',
  'KCCDDPPPPPPPPDDCCK',
  'KCCDDPPDDDDPPDDCCK',
  '.KKDDPPPPPPPPDDKK.',
  '...KDDPPCCPPDDK...',
  '...KDDDDDDDDDDK...',
  '..KDDKK....KKDDK..',
  '..KCCK......KCCK..',
  '..KKKK......KKKK..',
  '..................',
  '..................',
  '..................',
];

const THUNDER_GOLEM_0 = [
  '.......KCCK.......',
  '......KCWWCK......',
  '....KKBBBBBBKK....',
  '...KBBPPCCPPBBK...',
  '...KBPKYYYYKPBK...',
  '..KBBPPPPPPPPBBK..',
  '.KC.KBBCCCCBBK.CK.',
  'KC..KBBPWWPBBK..CK',
  '.K..KBBCCCCBBK..K.',
  '....KBBBBBBBBK....',
  '....KBBPGGPBBK....',
  '.....KBBBBBBK.....',
  '.....KBBKKBBK.....',
  '.....KPPKKPPK.....',
  '......KKKKKK......',
  '.......KCCK.......',
  '..................',
  '..................',
];

const THUNDER_GOLEM_1 = [
  '......KCWWCK......',
  '.......KCCK.......',
  '....KKBBBBBBKK....',
  '...KBBPPCCPPBBK...',
  '...KBPKYYYYKPBK...',
  '.KC.KBBPPPPBBK.CK.',
  'KC..KBBCCCCBBK..CK',
  '.KC.KBBPWWPBBK.CK.',
  '....KBBCCCCBBK....',
  '....KBBBBBBBBK....',
  '.....KBBGGPBBK....',
  '.....KBBBBBBK.....',
  '.....KBBKKBBK.....',
  '......KKCCKK......',
  '.......KCCK.......',
  '..................',
  '..................',
  '..................',
];

const THUNDER_EMPEROR_0 = [
  '....KGGK..........KGGK....',
  '...KGGGGK..KCCK..KGGGGK...',
  '....KKGGKKCWWWWCKKGGKK....',
  '.....KPPPCYYYYYYCPPPK.....',
  '....KPPPPPPPPPPPPPPPPK....',
  '...KPPPKYYKKKKYYKPPPPPK...',
  '...KPPPPWWKKKKWWPPPPPPK...',
  '..KKCCPPPPPPPPPPPPPPCCKK..',
  '.KCCPPPPGGCCCCGGPPPPPPCCK.',
  'KCCPPPGGPPWWWWPPGGPPPPCCCK',
  'KCPPPPGPPPCCCCPPPGPPPPPCK.',
  '.KCPPPDDDDPPPPDDDDPPPPCK..',
  '..KKPPDDPPGGGGPPDDPPPKK...',
  '...KPPDDPPPPPPPPDDPPPK....',
  '..KCCPPPPDDCCDDPPPPCCK....',
  '.KCCPPPPPDDDDDDPPPPPCCK...',
  '..KKPPKKPPGGGGPPKKPPKK....',
  '...KPPK.KPPPPPPK.KPPK.....',
  '...KCCK.KKP..PKK.KCCK.....',
  '...KKKK..KK..KK..KKKK.....',
  '..........................',
  '..........................',
  '..........................',
  '..........................',
];

const THUNDER_EMPEROR_1 = [
  '...KGGK............KGGK...',
  '..KGGGGK...KCCK...KGGGGK..',
  '...KKGGKKKCWWWWCKKKGGKK...',
  '....KPPPMCYYYYYYCPPPPK....'.replace(/M/g, 'P'),
  '....KPPPPPPPPPPPPPPPPK....',
  '...KPPPKYYKKKKYYKPPPPPK...',
  '...KPPPPWWKKKKWWPPPPPPK...',
  '.KKCCPPPPPPPPPPPPPPPPCCKK.',
  'KCCPPPPGGCCCCCCGGPPPPPPCCK',
  'KCCPPPGGPPWWWWPPGGPPPPPCCK',
  '.KCPPPGPPPCCCCPPPGPPPPPCK.',
  '..KCPPDDDDPPPPDDDDPPPPCK..',
  '...KPPDDPPGGGGPPDDPPPK....',
  '..KCCPPDDPPPPPPDDPPPCCK...',
  '.KCCPPPPPDDCCDDPPPPPCCK...',
  '..KKPPPPPDDDDDDPPPPPKK....',
  '...KPPKKPPGGGGPPKKPPK.....',
  '...KCCK.KPPPPPPK.KCCK.....',
  '...KKKK..KK..KK..KKKK.....',
  '..........................',
  '..........................',
  '..........................',
  '..........................',
  '..........................',
];

// Zone 6 Mobs & Boss: Âm Binh Kiếm Sĩ (18x18), U Hồn Pháp Sư (18x18), U Minh Quỷ Vương (26x24)
const GHOST_SWORDSMAN_0 = [
  '......KKKKKK......',
  '.....KDDDDDDK.....',
  '....KDDTTTTDDK....',
  '....KDKCCKKCCK....',
  '....KDDDDDDDDK....',
  '...KKDTTTTTTDKK...',
  '..KDDTTGGGGTTDDK..',
  '..KDDTTTTTTTTDDKKC',
  '..KDDTTDDDDTTDKCWC',
  '...KDDTTTTTTDDKCK.',
  '...KDDDDTTDDDDKK..',
  '...KDDTTDDTTDDK...',
  '....KDDKKKKDDK....',
  '....KDDK..KDDK....',
  '....KTTK..KTTK....',
  '....KKKK..KKKK....',
  '..................',
  '..................',
];

const GHOST_SWORDSMAN_1 = [
  '..................',
  '......KKKKKK......',
  '.....KDDDDDDK.....',
  '....KDDTTTTDDK....',
  '....KDKCCKKCCK....',
  '...KKDDDDDDDDKK...',
  '..KDDTTTTTTTTDDK.C',
  '..KDDTTGGGGTTDDKCW',
  '..KDDTTTTTTTTDDKCC',
  '...KDDTTDDDDDDKKC.',
  '...KDDDDTTDDDDK...',
  '...KDDTTDDTTDDK...',
  '....KDDKKKKDDK....',
  '...KDDK....KDDK...',
  '...KTTK....KTTK...',
  '...KKKK....KKKK...',
  '..................',
  '..................',
];

const GHOST_MAGE_0 = [
  '.......KKKK.......',
  '.....KKDDDDKK.....',
  '....KDDTTTTDDK....',
  '....KDKCCKKCCK....',
  '....KDKWKKKKWK....',
  '...KKDDTTTTDDKK...',
  '.KC.KDDTTTTDDK.CK.',
  'KCW.KDDGGGGDDK.WCK',
  '.KC.KDDTTTTDDK.CK.',
  '....KDDTTTTDDK....',
  '....KDDDDDDDDK....',
  '.....KDDTTDDK.....',
  '.....KDDKKDDK.....',
  '......KDK.KDK.....',
  '.......K...K......',
  '..................',
  '..................',
  '..................',
];

const GHOST_MAGE_1 = [
  '......KKKKKK......',
  '....KKDDDDDDKK....',
  '....KDDTTTTDDK....',
  '....KDKCCKKCCK....',
  '....KDKWKKKKWK....',
  '.KC.KDDTTTTDDK.CK.',
  'KCW.KDDTTTTDDK.WCK',
  '.KC.KDDGGGGDDK.CK.',
  '....KDDTTTTDDK....',
  '....KDDTTTTDDK....',
  '.....KDDDDDDK.....',
  '.....KDDTTDDK.....',
  '......KDK.KDK.....',
  '......K.....K.....',
  '..................',
  '..................',
  '..................',
  '..................',
];

const GHOST_KING_0 = [
  '....KGGK....KGGK..........',
  '...KGGGGK..KGGGGK.........',
  '....KDDGKKKKGDDK......KCCK',
  '....KDDDDGGDDDDK.....KCWWK',
  '...KDDTTGGGGTTDDK...KCCWK.',
  '...KDDKCCKKCCKDDK..KCCK...',
  '...KDDKWKKKKWKDDK..KCK....',
  '..KKDDTTTTTTTTDDKKKDK.....',
  '.KDDTTGGGGGGGGTTDDDK......',
  'KDDTTTDDDDDDDDTTTDDK......',
  'KDDTTDDGGGGGGDDTTDDK......',
  'KDDTTDDDDCCDDDDTTDDK......',
  '.KDDTTDDDDDDDDTTDDK.......',
  '..KDDTTGGGGGGTTDDK........',
  '..KDDTTDDDDDDTTDDK........',
  '...KDDTTTTTTTTDDK.........',
  '...KDDDDTTTTDDDDK.........',
  '....KDDTTKKTTDDK..........',
  '....KDDK.KK.KDDK..........',
  '.....KK......KK...........',
  '..........................',
  '..........................',
  '..........................',
  '..........................',
];

const GHOST_KING_1 = [
  '...KGGK......KGGK.........',
  '..KGGGGK....KGGGGK....KCCK',
  '...KDDGKKKKKKGDDK....KCWWK',
  '....KDDDDGGDDDDK....KCCWK.',
  '...KDDTTGGGGTTDDK..KCCK...',
  '...KDDKCCKKCCKDDK..KCK....',
  '...KDDKWKKKKWKDDK.KDK.....',
  '.KKDDDTTTTTTTTDDDKDK......',
  'KDDTTTGGGGGGGGTTTDDK......',
  'KDDTTTDDDDDDDDTTTDDK......',
  'KDDTTDDGGGGGGDDTTDDK......',
  '.KDDTTDDDCCCDDDTTDDK......',
  '..KDDTTDDDDDDTTDDK........',
  '..KDDTTGGGGGGTTDDK........',
  '...KDDTTDDDDTTDDK.........',
  '...KDDTTTTTTTTDDK.........',
  '....KDDDDTTDDDDK..........',
  '....KDDK.KK.KDDK..........',
  '.....KK......KK...........',
  '..........................',
  '..........................',
  '..........................',
  '..........................',
  '..........................',
];

function createPixelTiles(): {
  tiles: Record<number, HTMLCanvasElement>;
  waterAlt: HTMLCanvasElement;
  cloudWaterAlt: HTMLCanvasElement;
  lavaAlt: HTMLCanvasElement;
  poisonWaterAlt: HTMLCanvasElement;
  thunderCrackAlt: HTMLCanvasElement;
  vongXuyenAlt: HTMLCanvasElement;
  decals: Record<number, HTMLCanvasElement>;
} {
  const S = 32;
  const tiles: Record<number, HTMLCanvasElement> = {};

  // 0: Verdant Bamboo-Mountain Grass (warm emerald-jade Xianxia palette!)
  {
    const c = makeCanvas(S, S);
    const ctx = c.getContext('2d')!;
    ctx.fillStyle = '#2d5a43';
    ctx.fillRect(0, 0, S, S);
    ctx.fillStyle = '#34684d';
    ctx.fillRect(2, 4, 4, 2);
    ctx.fillRect(16, 12, 6, 2);
    ctx.fillRect(22, 26, 4, 2);
    ctx.fillRect(6, 22, 4, 2);
    ctx.fillStyle = '#254c38';
    ctx.fillRect(10, 8, 2, 4);
    ctx.fillRect(26, 16, 2, 4);
    ctx.fillRect(14, 24, 2, 4);
    ctx.fillStyle = '#488862';
    ctx.fillRect(10, 6, 2, 2);
    ctx.fillRect(26, 14, 2, 2);
    tiles[0] = c;
  }

  // 1: Grass with Wild Spirit Flowers
  {
    const c = makeCanvas(S, S);
    const ctx = c.getContext('2d')!;
    ctx.drawImage(tiles[0], 0, 0);
    ctx.fillStyle = '#fef08a';
    ctx.fillRect(8, 10, 4, 4);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(9, 11, 2, 2);
    ctx.fillStyle = '#fda4af';
    ctx.fillRect(20, 20, 4, 4);
    ctx.fillStyle = '#fef9c3';
    ctx.fillRect(21, 21, 2, 2);
    tiles[1] = c;
  }

  // 2: Thanh Vân Trấn Ancient Carved Plaza Stone
  {
    const c = makeCanvas(S, S);
    const ctx = c.getContext('2d')!;
    ctx.fillStyle = '#64748b';
    ctx.fillRect(0, 0, S, S);
    ctx.fillStyle = '#7c8ea6';
    ctx.fillRect(1, 1, 14, 14);
    ctx.fillRect(17, 1, 14, 14);
    ctx.fillRect(1, 17, 14, 14);
    ctx.fillRect(17, 17, 14, 14);
    ctx.fillStyle = '#94a6bd';
    ctx.fillRect(2, 2, 12, 2);
    ctx.fillRect(18, 2, 12, 2);
    ctx.fillRect(2, 18, 12, 2);
    ctx.fillRect(18, 18, 12, 2);
    // Subtle jade moss flecks in grout
    ctx.fillStyle = '#475569';
    ctx.fillRect(0, 15, S, 2);
    ctx.fillRect(15, 0, 2, S);
    ctx.fillStyle = '#2dd4bf';
    ctx.globalAlpha = 0.22;
    ctx.fillRect(14, 14, 4, 4);
    ctx.globalAlpha = 1;
    tiles[2] = c;
  }

  // 3: Paved Flagstone Road connecting regions
  {
    const c = makeCanvas(S, S);
    const ctx = c.getContext('2d')!;
    ctx.fillStyle = '#5c5548';
    ctx.fillRect(0, 0, S, S);
    ctx.fillStyle = '#8b8170';
    ctx.fillRect(2, 2, 12, 12);
    ctx.fillRect(16, 2, 14, 12);
    ctx.fillRect(2, 16, 16, 14);
    ctx.fillRect(20, 16, 10, 14);
    ctx.fillStyle = '#a39987';
    ctx.fillRect(3, 3, 10, 2);
    ctx.fillRect(17, 3, 12, 2);
    ctx.fillRect(3, 17, 14, 2);
    tiles[3] = c;
  }

  // 4: Bamboo Grove Mossy Soil
  {
    const c = makeCanvas(S, S);
    const ctx = c.getContext('2d')!;
    ctx.fillStyle = '#254a36';
    ctx.fillRect(0, 0, S, S);
    ctx.fillStyle = '#335c43';
    ctx.fillRect(4, 4, 6, 4);
    ctx.fillRect(18, 16, 8, 4);
    ctx.fillStyle = '#4d7c58';
    ctx.fillRect(8, 22, 4, 2);
    ctx.fillRect(22, 8, 4, 2);
    tiles[4] = c;
  }

  // 5: Sparkling Mountain Stream Water (2 frames!)
  const makeWater = (shift: number) => {
    const c = makeCanvas(S, S);
    const ctx = c.getContext('2d')!;
    ctx.fillStyle = '#1e5b78';
    ctx.fillRect(0, 0, S, S);
    ctx.fillStyle = '#2b7a9e';
    ctx.fillRect(0, (4 + shift) % S, S, 4);
    ctx.fillRect(0, (20 + shift) % S, S, 4);
    ctx.fillStyle = '#7dd3fc';
    ctx.fillRect((4 + shift) % 24, (6 + shift) % S, 8, 2);
    ctx.fillRect((16 - shift + 24) % 24, (22 + shift) % S, 6, 2);
    ctx.fillStyle = '#e0f2fe';
    ctx.fillRect((8 + shift) % 26, (6 + shift) % S, 3, 2);
    return c;
  };
  tiles[5] = makeWater(0);
  const waterAlt = makeWater(8);

  // 6: Wooden Bridge Planks over Stream
  {
    const c = makeCanvas(S, S);
    const ctx = c.getContext('2d')!;
    ctx.fillStyle = '#5c3a21';
    ctx.fillRect(0, 0, S, S);
    for (let x = 1; x < S; x += 8) {
      ctx.fillStyle = '#8b5a2b';
      ctx.fillRect(x, 2, 6, S - 4);
      ctx.fillStyle = '#a6723e';
      ctx.fillRect(x + 1, 3, 4, 2);
    }
    ctx.fillStyle = '#3f2412';
    ctx.fillRect(0, 0, S, 2);
    ctx.fillRect(0, S - 2, S, 2);
    tiles[6] = c;
  }

  // 7: Cổ Kiếm Đàn Dark Ancient Obsidian Stone
  {
    const c = makeCanvas(S, S);
    const ctx = c.getContext('2d')!;
    ctx.fillStyle = '#1e1b29';
    ctx.fillRect(0, 0, S, S);
    ctx.fillStyle = '#2b273b';
    ctx.fillRect(1, 1, 14, 14);
    ctx.fillRect(17, 1, 14, 14);
    ctx.fillRect(1, 17, 14, 14);
    ctx.fillRect(17, 17, 14, 14);
    ctx.fillStyle = '#38334d';
    ctx.fillRect(2, 2, 12, 2);
    ctx.fillRect(18, 18, 12, 2);
    tiles[7] = c;
  }

  // 8: Cổ Kiếm Đàn Cracked Altar Stone
  {
    const c = makeCanvas(S, S);
    const ctx = c.getContext('2d')!;
    ctx.drawImage(tiles[7], 0, 0);
    ctx.fillStyle = '#0f0c18';
    ctx.fillRect(6, 4, 2, 10);
    ctx.fillRect(8, 12, 6, 2);
    ctx.fillRect(14, 14, 2, 8);
    ctx.fillStyle = '#7f1d1d';
    ctx.fillRect(8, 13, 4, 1);
    tiles[8] = c;
  }

  // 9: Cổ Kiếm Đàn Glowing Blood-Gold Rune Tile
  {
    const c = makeCanvas(S, S);
    const ctx = c.getContext('2d')!;
    ctx.drawImage(tiles[7], 0, 0);
    ctx.fillStyle = '#b91c1c';
    ctx.fillRect(4, 14, 24, 4);
    ctx.fillRect(14, 4, 4, 24);
    ctx.fillStyle = '#facc15';
    ctx.fillRect(12, 12, 8, 8);
    ctx.fillStyle = '#fef08a';
    ctx.fillRect(14, 14, 4, 4);
    tiles[9] = c;
  }

  // 10: Western Luminous Cloud-Sea / Mist Lake (2 animated frames!)
  const makeCloudWater = (shift: number) => {
    const c = makeCanvas(S, S);
    const ctx = c.getContext('2d')!;
    ctx.fillStyle = '#265c7e';
    ctx.fillRect(0, 0, S, S);
    ctx.fillStyle = '#387ea8';
    ctx.fillRect(0, (2 + shift) % S, S, 6);
    ctx.fillRect(0, (18 + shift) % S, S, 6);
    // Drifting pearl-white cloud wisps
    ctx.fillStyle = '#bae6fd';
    ctx.fillRect((2 + shift) % 24, (4 + shift) % S, 12, 4);
    ctx.fillRect((14 + shift) % 22, (20 + shift) % S, 14, 4);
    ctx.fillStyle = '#f0f9ff';
    ctx.fillRect((5 + shift) % 24, (5 + shift) % S, 6, 2);
    ctx.fillRect((18 + shift) % 24, (21 + shift) % S, 7, 2);
    return c;
  };
  tiles[10] = makeCloudWater(0);
  const cloudWaterAlt = makeCloudWater(6);

  // 11: Bến Linh Chu White-Jade Dock Stonework
  {
    const c = makeCanvas(S, S);
    const ctx = c.getContext('2d')!;
    ctx.fillStyle = '#64748b';
    ctx.fillRect(0, 0, S, S);
    ctx.fillStyle = '#cbd5e1';
    ctx.fillRect(1, 1, 14, 14);
    ctx.fillRect(17, 1, 14, 14);
    ctx.fillRect(1, 17, 14, 14);
    ctx.fillRect(17, 17, 14, 14);
    ctx.fillStyle = '#e2e8f0';
    ctx.fillRect(2, 2, 12, 3);
    ctx.fillRect(18, 2, 12, 3);
    ctx.fillRect(2, 18, 12, 3);
    ctx.fillRect(18, 18, 12, 3);
    ctx.fillStyle = '#5eead4';
    ctx.globalAlpha = 0.28;
    ctx.fillRect(14, 14, 4, 4);
    ctx.globalAlpha = 1;
    tiles[11] = c;
  }

  // 12: Huyền Băng Cốc Crisp Blue-White Snowfield
  {
    const c = makeCanvas(S, S);
    const ctx = c.getContext('2d')!;
    ctx.fillStyle = '#dbeafe';
    ctx.fillRect(0, 0, S, S);
    ctx.fillStyle = '#eff6ff';
    ctx.fillRect(2, 3, 12, 6);
    ctx.fillRect(16, 17, 14, 6);
    ctx.fillStyle = '#bfdbfe';
    ctx.fillRect(4, 14, 8, 3);
    ctx.fillRect(20, 6, 8, 3);
    ctx.fillRect(10, 26, 10, 3);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(6, 5, 4, 2);
    ctx.fillRect(22, 19, 4, 2);
    tiles[12] = c;
  }

  // 13: Huyền Băng Cốc Frosted Slate Path
  {
    const c = makeCanvas(S, S);
    const ctx = c.getContext('2d')!;
    ctx.fillStyle = '#64748b';
    ctx.fillRect(0, 0, S, S);
    ctx.fillStyle = '#94a3b8';
    ctx.fillRect(2, 2, 12, 12);
    ctx.fillRect(16, 2, 14, 12);
    ctx.fillRect(2, 16, 15, 14);
    ctx.fillRect(19, 16, 11, 14);
    // Snow dusted on top edge of path flagstones
    ctx.fillStyle = '#e0f2fe';
    ctx.fillRect(3, 2, 10, 3);
    ctx.fillRect(18, 2, 10, 3);
    ctx.fillRect(3, 16, 12, 3);
    tiles[13] = c;
  }

  // 14: Hàn Băng Tế Đàn Sapphire Glacial Altar Stone
  {
    const c = makeCanvas(S, S);
    const ctx = c.getContext('2d')!;
    ctx.fillStyle = '#1e3a5f';
    ctx.fillRect(0, 0, S, S);
    ctx.fillStyle = '#254e7a';
    ctx.fillRect(1, 1, 14, 14);
    ctx.fillRect(17, 1, 14, 14);
    ctx.fillRect(1, 17, 14, 14);
    ctx.fillRect(17, 17, 14, 14);
    ctx.fillStyle = '#3b82b6';
    ctx.fillRect(2, 2, 12, 2);
    ctx.fillRect(18, 18, 12, 2);
    ctx.fillStyle = '#bae6fd';
    ctx.globalAlpha = 0.35;
    ctx.fillRect(6, 8, 2, 6);
    ctx.fillRect(22, 20, 4, 2);
    ctx.globalAlpha = 1;
    tiles[14] = c;
  }

  // 15: Hàn Băng Tế Đàn Glowing Frost Rune Tile
  {
    const c = makeCanvas(S, S);
    const ctx = c.getContext('2d')!;
    ctx.drawImage(tiles[14], 0, 0);
    ctx.fillStyle = '#38bdf8';
    ctx.fillRect(4, 14, 24, 4);
    ctx.fillRect(14, 4, 4, 24);
    ctx.fillStyle = '#e0f2fe';
    ctx.fillRect(12, 12, 8, 8);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(14, 14, 4, 4);
    tiles[15] = c;
  }

  // 16: Xích Hỏa Hoang Mạc Red-Orange Desert Sand
  {
    const c = makeCanvas(S, S);
    const ctx = c.getContext('2d')!;
    ctx.fillStyle = '#b45329';
    ctx.fillRect(0, 0, S, S);
    ctx.fillStyle = '#c96434';
    ctx.fillRect(2, 4, 12, 4);
    ctx.fillRect(16, 16, 14, 4);
    ctx.fillRect(4, 24, 10, 3);
    ctx.fillStyle = '#9a3f1e';
    ctx.fillRect(14, 10, 10, 2);
    ctx.fillRect(0, 20, 10, 2);
    ctx.fillStyle = '#e07a44';
    ctx.fillRect(4, 5, 6, 2);
    ctx.fillRect(20, 17, 6, 2);
    tiles[16] = c;
  }

  // 17: Volcanic Black Basalt Rock Ground
  {
    const c = makeCanvas(S, S);
    const ctx = c.getContext('2d')!;
    ctx.fillStyle = '#292224';
    ctx.fillRect(0, 0, S, S);
    ctx.fillStyle = '#3b3033';
    ctx.fillRect(2, 2, 12, 12);
    ctx.fillRect(16, 4, 14, 10);
    ctx.fillRect(3, 17, 15, 13);
    ctx.fillRect(20, 16, 10, 14);
    ctx.fillStyle = '#524247';
    ctx.fillRect(4, 3, 8, 2);
    ctx.fillRect(18, 5, 10, 2);
    ctx.fillStyle = '#ea580c';
    ctx.globalAlpha = 0.25;
    ctx.fillRect(14, 14, 4, 2);
    ctx.globalAlpha = 1;
    tiles[17] = c;
  }

  // 18: Flowing Glowing Lava River (2 animated frames!)
  const makeLava = (shift: number) => {
    const c = makeCanvas(S, S);
    const ctx = c.getContext('2d')!;
    ctx.fillStyle = '#b91c1c';
    ctx.fillRect(0, 0, S, S);
    ctx.fillStyle = '#ea580c';
    ctx.fillRect(0, (3 + shift) % S, S, 7);
    ctx.fillRect(0, (19 + shift) % S, S, 7);
    ctx.fillStyle = '#f97316';
    ctx.fillRect((3 + shift) % 24, (5 + shift) % S, 12, 4);
    ctx.fillRect((15 + shift) % 24, (21 + shift) % S, 10, 4);
    ctx.fillStyle = '#fde047';
    ctx.fillRect((6 + shift) % 24, (6 + shift) % S, 6, 2);
    ctx.fillRect((18 + shift) % 24, (22 + shift) % S, 5, 2);
    ctx.fillStyle = '#fef9c3';
    ctx.fillRect((8 + shift) % 26, (6 + shift) % S, 2, 2);
    return c;
  };
  tiles[18] = makeLava(0);
  const lavaAlt = makeLava(7);

  // 19: Ancient Desert Stone Bridge over Lava
  {
    const c = makeCanvas(S, S);
    const ctx = c.getContext('2d')!;
    ctx.fillStyle = '#3f302a';
    ctx.fillRect(0, 0, S, S);
    for (let x = 1; x < S; x += 8) {
      ctx.fillStyle = '#786257';
      ctx.fillRect(x, 3, 6, S - 6);
      ctx.fillStyle = '#9c8376';
      ctx.fillRect(x + 1, 4, 4, 3);
    }
    ctx.fillStyle = '#291d19';
    ctx.fillRect(0, 0, S, 3);
    ctx.fillRect(0, S - 3, S, 3);
    ctx.fillStyle = '#f59e0b';
    ctx.fillRect(4, 1, 4, 1);
    ctx.fillRect(20, S - 2, 4, 1);
    tiles[19] = c;
  }

  // 20: Scorched Desert Sandstone Flagstone Road
  {
    const c = makeCanvas(S, S);
    const ctx = c.getContext('2d')!;
    ctx.fillStyle = '#6c3b22';
    ctx.fillRect(0, 0, S, S);
    ctx.fillStyle = '#9a5e3b';
    ctx.fillRect(2, 2, 12, 12);
    ctx.fillRect(16, 2, 14, 12);
    ctx.fillRect(2, 16, 15, 14);
    ctx.fillRect(19, 16, 11, 14);
    ctx.fillStyle = '#bd7b52';
    ctx.fillRect(3, 3, 10, 2);
    ctx.fillRect(17, 3, 12, 2);
    ctx.fillRect(3, 17, 13, 2);
    tiles[20] = c;
  }

  // 21: Hỏa Kỳ Lân Volcanic Altar Stone
  {
    const c = makeCanvas(S, S);
    const ctx = c.getContext('2d')!;
    ctx.fillStyle = '#1f1215';
    ctx.fillRect(0, 0, S, S);
    ctx.fillStyle = '#361d22';
    ctx.fillRect(1, 1, 14, 14);
    ctx.fillRect(17, 1, 14, 14);
    ctx.fillRect(1, 17, 14, 14);
    ctx.fillRect(17, 17, 14, 14);
    ctx.fillStyle = '#4f2930';
    ctx.fillRect(2, 2, 12, 2);
    ctx.fillRect(18, 18, 12, 2);
    tiles[21] = c;
  }

  // 22: Glowing Magma Altar Rune Tile
  {
    const c = makeCanvas(S, S);
    const ctx = c.getContext('2d')!;
    ctx.drawImage(tiles[21], 0, 0);
    ctx.fillStyle = '#ea580c';
    ctx.fillRect(4, 14, 24, 4);
    ctx.fillRect(14, 4, 4, 24);
    ctx.fillStyle = '#facc15';
    ctx.fillRect(12, 12, 8, 8);
    ctx.fillStyle = '#fef9c3';
    ctx.fillRect(14, 14, 4, 4);
    tiles[22] = c;
  }

  // 23: Vạn Độc Đầm Lầy Dark Marsh Mud
  {
    const c = makeCanvas(S, S);
    const ctx = c.getContext('2d')!;
    ctx.fillStyle = '#1e2c24';
    ctx.fillRect(0, 0, S, S);
    ctx.fillStyle = '#273b2f';
    ctx.fillRect(2, 5, 10, 4);
    ctx.fillRect(16, 14, 12, 5);
    ctx.fillRect(6, 23, 8, 4);
    ctx.fillStyle = '#15211a';
    ctx.fillRect(14, 6, 8, 3);
    ctx.fillRect(22, 24, 6, 3);
    ctx.fillStyle = '#36553e';
    ctx.fillRect(4, 6, 4, 2);
    ctx.fillRect(20, 15, 5, 2);
    tiles[23] = c;
  }

  // 24: Bubbling Emerald Poison Water Lake (2 animated frames!)
  const makePoisonWater = (shift: number) => {
    const c = makeCanvas(S, S);
    const ctx = c.getContext('2d')!;
    ctx.fillStyle = '#0e422e';
    ctx.fillRect(0, 0, S, S);
    ctx.fillStyle = '#166534';
    ctx.fillRect(0, (4 + shift) % S, S, 6);
    ctx.fillRect(0, (20 + shift) % S, S, 6);
    ctx.fillStyle = '#22c55e';
    ctx.fillRect((4 + shift) % 24, (6 + shift) % S, 9, 3);
    ctx.fillRect((16 + shift) % 24, (22 + shift) % S, 8, 3);
    // Glowing toxic bubbles
    ctx.fillStyle = '#a3e635';
    ctx.fillRect((7 + shift) % 25, (6 + shift) % S, 3, 3);
    ctx.fillRect((20 - shift + 24) % 25, (21 + shift) % S, 4, 3);
    ctx.fillStyle = '#ecfccb';
    ctx.fillRect((8 + shift) % 25, (6 + shift) % S, 1, 1);
    return c;
  };
  tiles[24] = makePoisonWater(0);
  const poisonWaterAlt = makePoisonWater(6);

  // 25: Rotting Marsh Wooden Plank Bridge
  {
    const c = makeCanvas(S, S);
    const ctx = c.getContext('2d')!;
    ctx.fillStyle = '#2b2219';
    ctx.fillRect(0, 0, S, S);
    for (let x = 1; x < S; x += 8) {
      ctx.fillStyle = '#524130';
      ctx.fillRect(x, 2, 6, S - 4);
      ctx.fillStyle = '#6b553f';
      ctx.fillRect(x + 1, 3, 4, 2);
    }
    // Mossy green edges on rotting boards
    ctx.fillStyle = '#22c55e';
    ctx.globalAlpha = 0.45;
    ctx.fillRect(2, 2, 6, 3);
    ctx.fillRect(20, S - 5, 7, 3);
    ctx.globalAlpha = 1;
    ctx.fillStyle = '#1c1610';
    ctx.fillRect(0, 0, S, 2);
    ctx.fillRect(0, S - 2, S, 2);
    tiles[25] = c;
  }

  // 26: Mossy Marsh Dirt & Cobble Path
  {
    const c = makeCanvas(S, S);
    const ctx = c.getContext('2d')!;
    ctx.fillStyle = '#253328';
    ctx.fillRect(0, 0, S, S);
    ctx.fillStyle = '#3c4f41';
    ctx.fillRect(2, 2, 12, 12);
    ctx.fillRect(16, 2, 14, 12);
    ctx.fillRect(2, 16, 15, 14);
    ctx.fillRect(19, 16, 11, 14);
    ctx.fillStyle = '#4d6653';
    ctx.fillRect(3, 3, 10, 2);
    ctx.fillRect(18, 17, 9, 2);
    ctx.fillStyle = '#4ade80';
    ctx.globalAlpha = 0.28;
    ctx.fillRect(14, 14, 4, 3);
    ctx.globalAlpha = 1;
    tiles[26] = c;
  }

  // 27: Cửu U Độc Đàn Dark Marsh Altar Stone
  {
    const c = makeCanvas(S, S);
    const ctx = c.getContext('2d')!;
    ctx.fillStyle = '#151024';
    ctx.fillRect(0, 0, S, S);
    ctx.fillStyle = '#231b38';
    ctx.fillRect(1, 1, 14, 14);
    ctx.fillRect(17, 1, 14, 14);
    ctx.fillRect(1, 17, 14, 14);
    ctx.fillRect(17, 17, 14, 14);
    ctx.fillStyle = '#32284d';
    ctx.fillRect(2, 2, 12, 2);
    ctx.fillRect(18, 18, 12, 2);
    tiles[27] = c;
  }

  // 28: Glowing Poison Altar Rune Tile
  {
    const c = makeCanvas(S, S);
    const ctx = c.getContext('2d')!;
    ctx.drawImage(tiles[27], 0, 0);
    ctx.fillStyle = '#22c55e';
    ctx.fillRect(4, 14, 24, 4);
    ctx.fillRect(14, 4, 4, 24);
    ctx.fillStyle = '#a3e635';
    ctx.fillRect(12, 12, 8, 8);
    ctx.fillStyle = '#ecfccb';
    ctx.fillRect(14, 14, 4, 4);
    tiles[28] = c;
  }

  // ===== ZONE 5: LÔI MINH SƠN MẠCH (29..35) =====
  // 29: Ancient Violet-Gray Mountain Stone
  {
    const c = makeCanvas(S, S);
    const ctx = c.getContext('2d')!;
    ctx.fillStyle = '#2d2842';
    ctx.fillRect(0, 0, S, S);
    ctx.fillStyle = '#383252';
    ctx.fillRect(1, 1, 14, 14);
    ctx.fillRect(17, 1, 14, 14);
    ctx.fillRect(1, 17, 14, 14);
    ctx.fillRect(17, 17, 14, 14);
    ctx.fillStyle = '#474066';
    ctx.fillRect(2, 2, 11, 2);
    ctx.fillRect(18, 18, 11, 2);
    ctx.fillStyle = '#221e33';
    ctx.fillRect(5, 10, 4, 2);
    ctx.fillRect(21, 7, 5, 2);
    tiles[29] = c;
  }

  // 30: Glowing Electric Fissure in Mountain Stone (2 animated frames!)
  const makeThunderCrack = (phase: number) => {
    const c = makeCanvas(S, S);
    const ctx = c.getContext('2d')!;
    ctx.drawImage(tiles[29], 0, 0);
    ctx.fillStyle = '#141024';
    ctx.fillRect(6, 4, 3, 10);
    ctx.fillRect(8, 12, 12, 3);
    ctx.fillRect(18, 14, 3, 12);
    ctx.fillStyle = phase === 0 ? '#8b5cf6' : '#38bdf8';
    ctx.fillRect(7, 5, 2, 8);
    ctx.fillRect(9, 13, 10, 2);
    ctx.fillRect(19, 15, 2, 10);
    ctx.fillStyle = phase === 0 ? '#67e8f9' : '#f5d0fe';
    ctx.fillRect(9 + phase * 3, 13, 4, 1);
    ctx.fillRect(19, 17 + phase * 2, 1, 4);
    return c;
  };
  tiles[30] = makeThunderCrack(0);
  const thunderCrackAlt = makeThunderCrack(1);

  // 31: Deep Misty Mountain Chasm (walk-blocked, flyable!)
  {
    const c = makeCanvas(S, S);
    const ctx = c.getContext('2d')!;
    ctx.fillStyle = '#120e24';
    ctx.fillRect(0, 0, S, S);
    ctx.fillStyle = '#1b1536';
    ctx.fillRect(0, 6, S, 7);
    ctx.fillRect(0, 22, S, 6);
    ctx.fillStyle = '#4c1d95';
    ctx.globalAlpha = 0.32;
    ctx.fillRect(3, 8, 12, 3);
    ctx.fillRect(16, 23, 13, 3);
    ctx.fillStyle = '#38bdf8';
    ctx.globalAlpha = 0.18;
    ctx.fillRect(10, 15, 8, 2);
    ctx.globalAlpha = 1;
    tiles[31] = c;
  }

  // 32: Stone Suspension Bridge over Chasm (outer bronze rails rendered dynamically on bridge edges)
  {
    const c = makeCanvas(S, S);
    const ctx = c.getContext('2d')!;
    ctx.fillStyle = '#241e38';
    ctx.fillRect(0, 0, S, S);
    for (let x = 1; x < S; x += 8) {
      ctx.fillStyle = '#4f476e';
      ctx.fillRect(x, 1, 6, S - 2);
      ctx.fillStyle = '#685f91';
      ctx.fillRect(x + 1, 2, 4, 3);
      ctx.fillStyle = '#383052';
      ctx.fillRect(x, 15, 6, 2);
    }
    // Subtle bronze deck rivets
    ctx.fillStyle = '#ca8a04';
    ctx.fillRect(3, 6, 2, 2);
    ctx.fillRect(19, 22, 2, 2);
    tiles[32] = c;
  }

  // 33: Ancient Mountain Carved Stone Road
  {
    const c = makeCanvas(S, S);
    const ctx = c.getContext('2d')!;
    ctx.fillStyle = '#312b4a';
    ctx.fillRect(0, 0, S, S);
    ctx.fillStyle = '#4b436e';
    ctx.fillRect(2, 2, 13, 12);
    ctx.fillRect(17, 2, 13, 12);
    ctx.fillRect(2, 16, 15, 14);
    ctx.fillRect(19, 16, 11, 14);
    ctx.fillStyle = '#685e91';
    ctx.fillRect(3, 3, 11, 2);
    ctx.fillRect(18, 3, 11, 2);
    ctx.fillStyle = '#a78bfa';
    ctx.globalAlpha = 0.25;
    ctx.fillRect(15, 14, 3, 3);
    ctx.globalAlpha = 1;
    tiles[33] = c;
  }

  // 34: Lôi Đế Đàn Dark Thunder Altar Stone
  {
    const c = makeCanvas(S, S);
    const ctx = c.getContext('2d')!;
    ctx.fillStyle = '#18122b';
    ctx.fillRect(0, 0, S, S);
    ctx.fillStyle = '#281f47';
    ctx.fillRect(1, 1, 14, 14);
    ctx.fillRect(17, 1, 14, 14);
    ctx.fillRect(1, 17, 14, 14);
    ctx.fillRect(17, 17, 14, 14);
    ctx.fillStyle = '#3b2e66';
    ctx.fillRect(2, 2, 12, 2);
    ctx.fillRect(18, 18, 12, 2);
    tiles[34] = c;
  }

  // 35: Glowing Thunder Altar Rune Tile
  {
    const c = makeCanvas(S, S);
    const ctx = c.getContext('2d')!;
    ctx.drawImage(tiles[34], 0, 0);
    ctx.fillStyle = '#8b5cf6';
    ctx.fillRect(4, 14, 24, 4);
    ctx.fillRect(14, 4, 4, 24);
    ctx.fillStyle = '#38bdf8';
    ctx.fillRect(12, 12, 8, 8);
    ctx.fillStyle = '#fef08a';
    ctx.fillRect(14, 14, 4, 4);
    tiles[35] = c;
  }

  // ===== ZONE 6: U MINH CỔ THÀNH (36..41) =====
  // 36: Cold Cracked Blue-Gray Ancient Ghost City Brick
  {
    const c = makeCanvas(S, S);
    const ctx = c.getContext('2d')!;
    ctx.fillStyle = '#1a232e';
    ctx.fillRect(0, 0, S, S);
    ctx.fillStyle = '#243140';
    ctx.fillRect(1, 1, 14, 14);
    ctx.fillRect(17, 1, 14, 14);
    ctx.fillRect(1, 17, 14, 14);
    ctx.fillRect(17, 17, 14, 14);
    ctx.fillStyle = '#2f4052';
    ctx.fillRect(2, 2, 12, 2);
    ctx.fillRect(18, 18, 12, 2);
    ctx.fillStyle = '#131b24';
    ctx.fillRect(10, 6, 2, 6);
    ctx.fillRect(22, 20, 5, 2);
    tiles[36] = c;
  }

  // 37: Cracked Ancient City Main Avenue Flagstone
  {
    const c = makeCanvas(S, S);
    const ctx = c.getContext('2d')!;
    ctx.fillStyle = '#202c38';
    ctx.fillRect(0, 0, S, S);
    ctx.fillStyle = '#334556';
    ctx.fillRect(2, 2, 12, 12);
    ctx.fillRect(16, 2, 14, 12);
    ctx.fillRect(2, 16, 15, 14);
    ctx.fillRect(19, 16, 11, 14);
    ctx.fillStyle = '#445c70';
    ctx.fillRect(3, 3, 10, 2);
    ctx.fillRect(17, 3, 12, 2);
    ctx.fillStyle = '#2dd4bf';
    ctx.globalAlpha = 0.18;
    ctx.fillRect(14, 14, 4, 3);
    ctx.globalAlpha = 1;
    tiles[37] = c;
  }

  // 38: Luminous Emerald-Violet Sông Vong Xuyên (2 animated frames!)
  const makeVongXuyen = (shift: number) => {
    const c = makeCanvas(S, S);
    const ctx = c.getContext('2d')!;
    ctx.fillStyle = '#0d2633';
    ctx.fillRect(0, 0, S, S);
    ctx.fillStyle = '#134e4a';
    ctx.fillRect(0, (4 + shift) % S, S, 6);
    ctx.fillRect(0, (20 + shift) % S, S, 5);
    ctx.fillStyle = '#2dd4bf';
    ctx.fillRect((3 + shift) % 24, (6 + shift) % S, 9, 2);
    ctx.fillRect((17 - shift + 24) % 24, (21 + shift) % S, 8, 2);
    ctx.fillStyle = '#8b5cf6';
    ctx.globalAlpha = 0.45;
    ctx.fillRect((10 + shift) % 24, (14 + shift) % S, 8, 3);
    ctx.globalAlpha = 1;
    ctx.fillStyle = '#ccfbf1';
    ctx.fillRect((6 + shift) % 26, (6 + shift) % S, 2, 1);
    return c;
  };
  tiles[38] = makeVongXuyen(0);
  const vongXuyenAlt = makeVongXuyen(6);

  // 39: Cầu Nại Hà Ancient Jade-Trimmed Stone Arch Bridge (outer jade balustrades rendered dynamically on bridge edges)
  {
    const c = makeCanvas(S, S);
    const ctx = c.getContext('2d')!;
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(0, 0, S, S);
    for (let x = 1; x < S; x += 8) {
      ctx.fillStyle = '#475569';
      ctx.fillRect(x, 1, 6, S - 2);
      ctx.fillStyle = '#64748b';
      ctx.fillRect(x + 1, 2, 4, 3);
      ctx.fillStyle = '#334155';
      ctx.fillRect(x, 15, 6, 2);
    }
    // Subtle carved jade seam accents
    ctx.fillStyle = '#14b8a6';
    ctx.globalAlpha = 0.45;
    ctx.fillRect(3, 7, 2, 2);
    ctx.fillRect(19, 23, 2, 2);
    ctx.globalAlpha = 1;
    tiles[39] = c;
  }

  // 40: Diêm La Đàn Dark Underworld Altar Stone
  {
    const c = makeCanvas(S, S);
    const ctx = c.getContext('2d')!;
    ctx.fillStyle = '#0f1722';
    ctx.fillRect(0, 0, S, S);
    ctx.fillStyle = '#1b2836';
    ctx.fillRect(1, 1, 14, 14);
    ctx.fillRect(17, 1, 14, 14);
    ctx.fillRect(1, 17, 14, 14);
    ctx.fillRect(17, 17, 14, 14);
    ctx.fillStyle = '#293c4f';
    ctx.fillRect(2, 2, 12, 2);
    ctx.fillRect(18, 18, 12, 2);
    tiles[40] = c;
  }

  // 41: Glowing Underworld Jade Altar Rune Tile
  {
    const c = makeCanvas(S, S);
    const ctx = c.getContext('2d')!;
    ctx.drawImage(tiles[40], 0, 0);
    ctx.fillStyle = '#14b8a6';
    ctx.fillRect(4, 14, 24, 4);
    ctx.fillRect(14, 4, 4, 24);
    ctx.fillStyle = '#5eead4';
    ctx.fillRect(12, 12, 8, 8);
    ctx.fillStyle = '#f0fdfa';
    ctx.fillRect(14, 14, 4, 4);
    tiles[41] = c;
  }

  // Micro-decals (1..8) drawn sparsely on top of tiles to break grid repetition!
  const decals: Record<number, HTMLCanvasElement> = {};
  // 1: Pebbles
  {
    const c = makeCanvas(S, S);
    const ctx = c.getContext('2d')!;
    ctx.fillStyle = 'rgba(15, 23, 42, 0.35)';
    ctx.fillRect(6, 12, 5, 3);
    ctx.fillRect(20, 22, 4, 3);
    ctx.fillStyle = '#94a3b8';
    ctx.fillRect(6, 11, 4, 2);
    ctx.fillRect(20, 21, 3, 2);
    ctx.fillStyle = '#cbd5e1';
    ctx.fillRect(7, 11, 2, 1);
    decals[1] = c;
  }
  // 2: Grass tuft
  {
    const c = makeCanvas(S, S);
    const ctx = c.getContext('2d')!;
    ctx.fillStyle = '#1b4332';
    ctx.fillRect(10, 14, 2, 6);
    ctx.fillRect(14, 12, 2, 8);
    ctx.fillRect(18, 15, 2, 5);
    ctx.fillStyle = '#52b788';
    ctx.fillRect(10, 12, 2, 3);
    ctx.fillRect(14, 10, 2, 3);
    ctx.fillRect(18, 13, 2, 3);
    decals[2] = c;
  }
  // 3: Tiny spirit blossom
  {
    const c = makeCanvas(S, S);
    const ctx = c.getContext('2d')!;
    ctx.fillStyle = '#f472b6';
    ctx.fillRect(12, 8, 4, 4);
    ctx.fillStyle = '#fef08a';
    ctx.fillRect(13, 9, 2, 2);
    ctx.fillStyle = '#67e8f9';
    ctx.fillRect(22, 20, 3, 3);
    decals[3] = c;
  }
  // 4: Stone crack
  {
    const c = makeCanvas(S, S);
    const ctx = c.getContext('2d')!;
    ctx.fillStyle = 'rgba(15, 23, 42, 0.55)';
    ctx.fillRect(8, 6, 2, 7);
    ctx.fillRect(10, 12, 6, 2);
    ctx.fillRect(16, 14, 2, 7);
    ctx.fillRect(18, 20, 5, 2);
    decals[4] = c;
  }
  // 5: Moss patch on carved stone
  {
    const c = makeCanvas(S, S);
    const ctx = c.getContext('2d')!;
    ctx.fillStyle = 'rgba(34, 197, 94, 0.45)';
    ctx.fillRect(3, 22, 8, 4);
    ctx.fillRect(5, 20, 5, 2);
    ctx.fillStyle = 'rgba(74, 222, 128, 0.55)';
    ctx.fillRect(4, 22, 4, 2);
    decals[5] = c;
  }
  // 6: Snow wind-drift & ice sparkle
  {
    const c = makeCanvas(S, S);
    const ctx = c.getContext('2d')!;
    ctx.fillStyle = 'rgba(147, 197, 253, 0.48)';
    ctx.fillRect(4, 10, 14, 2);
    ctx.fillRect(8, 12, 16, 2);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(22, 6, 3, 3);
    ctx.fillRect(23, 5, 1, 5);
    ctx.fillRect(21, 7, 5, 1);
    decals[6] = c;
  }
  // 7: Desert dry crack & volcanic cinder
  {
    const c = makeCanvas(S, S);
    const ctx = c.getContext('2d')!;
    ctx.fillStyle = 'rgba(67, 20, 7, 0.55)';
    ctx.fillRect(6, 8, 2, 8);
    ctx.fillRect(8, 14, 7, 2);
    ctx.fillRect(15, 16, 2, 6);
    ctx.fillStyle = '#fb923c';
    ctx.globalAlpha = 0.5;
    ctx.fillRect(22, 10, 3, 2);
    ctx.globalAlpha = 1;
    decals[7] = c;
  }
  // 8: Marsh moss puddle & toxic spore speck
  {
    const c = makeCanvas(S, S);
    const ctx = c.getContext('2d')!;
    ctx.fillStyle = 'rgba(22, 101, 52, 0.55)';
    ctx.fillRect(6, 12, 12, 6);
    ctx.fillStyle = 'rgba(74, 222, 128, 0.48)';
    ctx.fillRect(9, 14, 6, 2);
    ctx.fillStyle = '#c084fc';
    ctx.fillRect(22, 22, 3, 2);
    decals[8] = c;
  }
  // 9: Thunder mountain static spark & stone shard
  {
    const c = makeCanvas(S, S);
    const ctx = c.getContext('2d')!;
    ctx.fillStyle = 'rgba(139, 92, 246, 0.45)';
    ctx.fillRect(7, 10, 6, 2);
    ctx.fillRect(12, 12, 5, 2);
    ctx.fillStyle = '#67e8f9';
    ctx.fillRect(9, 10, 2, 2);
    ctx.fillRect(21, 22, 3, 2);
    decals[9] = c;
  }
  // 10: Ghost city mossy crack & pale ember speck
  {
    const c = makeCanvas(S, S);
    const ctx = c.getContext('2d')!;
    ctx.fillStyle = 'rgba(15, 23, 42, 0.6)';
    ctx.fillRect(6, 8, 2, 9);
    ctx.fillRect(8, 15, 8, 2);
    ctx.fillStyle = 'rgba(45, 212, 191, 0.38)';
    ctx.fillRect(18, 20, 6, 3);
    decals[10] = c;
  }

  return {
    tiles,
    waterAlt,
    cloudWaterAlt,
    lavaAlt,
    poisonWaterAlt,
    thunderCrackAlt,
    vongXuyenAlt,
    decals,
  };
}

function createWorldProps(): Record<WorldProp['kind'], HTMLCanvasElement> {
  // 1. Bamboo Cluster (44x68 — lush tall emerald stalks for Y-sorting!)
  const bamboo = makeCanvas(44, 68);
  {
    const ctx = bamboo.getContext('2d')!;
    // Ground shadow
    ctx.fillStyle = 'rgba(0,0,0,0.28)';
    ctx.beginPath();
    ctx.ellipse(22, 62, 16, 6, 0, 0, Math.PI * 2);
    ctx.fill();
    // 3 Bamboo stalks
    const stalks = [
      { x: 12, top: 14, w: 5 },
      { x: 21, top: 6, w: 6 },
      { x: 30, top: 18, w: 5 },
    ];
    for (const s of stalks) {
      ctx.fillStyle = '#155e3b';
      ctx.fillRect(s.x, s.top, s.w, 60 - s.top);
      ctx.fillStyle = '#22c55e';
      ctx.fillRect(s.x + 1, s.top, s.w - 2, 60 - s.top);
      ctx.fillStyle = '#86efac';
      ctx.fillRect(s.x + 1, s.top, 1, 60 - s.top);
      // Bamboo segment joints
      ctx.fillStyle = '#0f3d26';
      for (let y = s.top + 8; y < 58; y += 10) {
        ctx.fillRect(s.x - 1, y, s.w + 2, 2);
      }
    }
    // Leaf clusters at top
    ctx.fillStyle = '#16a34a';
    ctx.fillRect(4, 12, 14, 6);
    ctx.fillRect(14, 4, 18, 8);
    ctx.fillRect(24, 14, 16, 6);
    ctx.fillStyle = '#4ade80';
    ctx.fillRect(8, 10, 10, 4);
    ctx.fillRect(18, 2, 12, 4);
    ctx.fillRect(28, 12, 10, 4);
  }

  // 2. Spirit Pine Tree (48x68)
  const pine = makeCanvas(48, 68);
  {
    const ctx = pine.getContext('2d')!;
    ctx.fillStyle = 'rgba(0,0,0,0.3)';
    ctx.beginPath();
    ctx.ellipse(24, 62, 18, 7, 0, 0, Math.PI * 2);
    ctx.fill();
    // Trunk
    ctx.fillStyle = '#452716';
    ctx.fillRect(20, 42, 8, 20);
    ctx.fillStyle = '#6b3e24';
    ctx.fillRect(22, 42, 3, 20);
    // Layered pine canopy
    const layers = [
      { y: 30, w: 40, h: 16, c: '#114232', hi: '#1e6b52' },
      { y: 18, w: 32, h: 15, c: '#15543e', hi: '#278263' },
      { y: 7, w: 22, h: 14, c: '#1b6b4f', hi: '#34a37d' },
    ];
    for (const l of layers) {
      ctx.fillStyle = l.c;
      ctx.fillRect(24 - l.w / 2, l.y, l.w, l.h);
      ctx.fillStyle = l.hi;
      ctx.fillRect(24 - l.w / 2 + 4, l.y + 2, l.w - 8, 5);
    }
  }

  // 3. Stone Daoist Lantern (24x44)
  const lantern = makeCanvas(24, 44);
  {
    const ctx = lantern.getContext('2d')!;
    ctx.fillStyle = 'rgba(0,0,0,0.28)';
    ctx.beginPath();
    ctx.ellipse(12, 40, 9, 4, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#475569';
    ctx.fillRect(6, 34, 12, 6);
    ctx.fillRect(9, 20, 6, 15);
    ctx.fillStyle = '#64748b';
    ctx.fillRect(4, 8, 16, 4);
    ctx.fillRect(7, 5, 10, 3);
    // Warm glowing lantern core
    ctx.fillStyle = '#f59e0b';
    ctx.fillRect(7, 12, 10, 8);
    ctx.fillStyle = '#fef08a';
    ctx.fillRect(9, 14, 6, 4);
  }

  // 4. Ancient Dragon Pillar (32x68 — Cổ Kiếm Đàn)
  const pillar = makeCanvas(32, 68);
  {
    const ctx = pillar.getContext('2d')!;
    ctx.fillStyle = 'rgba(0,0,0,0.34)';
    ctx.beginPath();
    ctx.ellipse(16, 62, 14, 6, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#2d293e';
    ctx.fillRect(4, 52, 24, 10);
    ctx.fillRect(7, 10, 18, 44);
    ctx.fillStyle = '#46405e';
    ctx.fillRect(9, 12, 6, 40);
    // Cracked crimson rune glow on pillar
    ctx.fillStyle = '#ef4444';
    ctx.fillRect(14, 18, 4, 24);
    ctx.fillStyle = '#fde047';
    ctx.fillRect(15, 24, 2, 12);
    ctx.fillStyle = '#5c5478';
    ctx.fillRect(5, 6, 22, 6);
  }

  // 5. Giant Ancient Broken Sword planted in ground (32x64)
  const brokenSword = makeCanvas(32, 64);
  {
    const ctx = brokenSword.getContext('2d')!;
    ctx.fillStyle = 'rgba(0,0,0,0.34)';
    ctx.beginPath();
    ctx.ellipse(16, 58, 13, 5, 0, 0, Math.PI * 2);
    ctx.fill();
    // Blade plunged into stone
    ctx.fillStyle = '#64748b';
    ctx.fillRect(12, 22, 8, 36);
    ctx.fillStyle = '#cbd5e1';
    ctx.fillRect(14, 22, 3, 34);
    // Crossguard
    ctx.fillStyle = '#b45309';
    ctx.fillRect(5, 18, 22, 5);
    ctx.fillStyle = '#facc15';
    ctx.fillRect(13, 18, 6, 5);
    // Hilt
    ctx.fillStyle = '#7f1d1d';
    ctx.fillRect(14, 6, 4, 12);
    ctx.fillStyle = '#facc15';
    ctx.fillRect(13, 4, 6, 3);
  }

  // 6. Spirit Qi Fountain (76x64 — center of Thanh Vân Trấn!)
  const fountain = makeCanvas(76, 64);
  {
    const ctx = fountain.getContext('2d')!;
    ctx.fillStyle = 'rgba(0,0,0,0.32)';
    ctx.beginPath();
    ctx.ellipse(38, 52, 34, 12, 0, 0, Math.PI * 2);
    ctx.fill();
    // Outer stone basin
    ctx.fillStyle = '#475569';
    ctx.beginPath();
    ctx.ellipse(38, 46, 32, 14, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#94a3b8';
    ctx.beginPath();
    ctx.ellipse(38, 42, 30, 12, 0, 0, Math.PI * 2);
    ctx.fill();
    // Glowing Spirit Water pool
    ctx.fillStyle = '#0d9488';
    ctx.beginPath();
    ctx.ellipse(38, 42, 24, 9, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#5eead4';
    ctx.beginPath();
    ctx.ellipse(38, 41, 18, 6, 0, 0, Math.PI * 2);
    ctx.fill();
    // Central Jade Lotus Spire
    ctx.fillStyle = '#cbd5e1';
    ctx.fillRect(33, 16, 10, 26);
    ctx.fillStyle = '#2dd4bf';
    ctx.fillRect(35, 10, 6, 8);
    ctx.fillStyle = '#fef9c3';
    ctx.fillRect(36, 6, 4, 6);
  }

  // 7. Mossy Rock Cluster (36x28)
  const rock = makeCanvas(36, 28);
  {
    const ctx = rock.getContext('2d')!;
    ctx.fillStyle = 'rgba(0,0,0,0.28)';
    ctx.beginPath();
    ctx.ellipse(18, 22, 15, 5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#475569';
    ctx.fillRect(6, 10, 22, 12);
    ctx.fillRect(10, 6, 14, 8);
    ctx.fillStyle = '#64748b';
    ctx.fillRect(10, 7, 10, 5);
    ctx.fillStyle = '#22c55e';
    ctx.fillRect(8, 10, 6, 3);
  }

  // 8. Grand Cổng Sơn Môn (Mountain Gate, 156x112 — wide walkable archway!)
  const mountainGate = makeCanvas(156, 112);
  {
    const ctx = mountainGate.getContext('2d')!;
    // Shadows under the two side pillars
    ctx.fillStyle = 'rgba(0,0,0,0.34)';
    ctx.beginPath();
    ctx.ellipse(26, 104, 18, 6, 0, 0, Math.PI * 2);
    ctx.ellipse(130, 104, 18, 6, 0, 0, Math.PI * 2);
    ctx.fill();

    // Stone pillar bases
    const pillars = [16, 120];
    for (const px of pillars) {
      ctx.fillStyle = '#475569';
      ctx.fillRect(px - 2, 92, 24, 12);
      ctx.fillStyle = '#94a3b8';
      ctx.fillRect(px, 90, 20, 5);
      // Tall vermilion lacquer pillars
      ctx.fillStyle = '#7f1d1d';
      ctx.fillRect(px + 2, 38, 16, 54);
      ctx.fillStyle = '#b91c1c';
      ctx.fillRect(px + 4, 38, 10, 52);
      ctx.fillStyle = '#f87171';
      ctx.fillRect(px + 5, 40, 3, 48);
      // Gold pillar rings
      ctx.fillStyle = '#facc15';
      ctx.fillRect(px + 1, 44, 18, 3);
      ctx.fillRect(px + 1, 84, 18, 3);
    }

    // Horizontal crossbeam lintel
    ctx.fillStyle = '#451a03';
    ctx.fillRect(14, 32, 128, 14);
    ctx.fillStyle = '#991b1b';
    ctx.fillRect(18, 34, 120, 10);
    ctx.fillStyle = '#facc15';
    ctx.fillRect(18, 34, 120, 2);
    ctx.fillRect(18, 43, 120, 2);

    // Lower curved jade-teal eaves
    ctx.fillStyle = '#0f3d3e';
    ctx.fillRect(6, 22, 144, 12);
    ctx.fillStyle = '#115e59';
    ctx.fillRect(10, 20, 136, 10);
    ctx.fillStyle = '#2dd4bf';
    for (let x = 14; x < 140; x += 8) {
      ctx.fillRect(x, 22, 4, 6);
    }
    // Upturned roof corner tips
    ctx.fillStyle = '#facc15';
    ctx.fillRect(2, 18, 8, 5);
    ctx.fillRect(146, 18, 8, 5);

    // Upper pagoda roof tier
    ctx.fillStyle = '#0f3d3e';
    ctx.fillRect(28, 8, 100, 14);
    ctx.fillStyle = '#14b8a6';
    ctx.fillRect(34, 10, 88, 8);
    ctx.fillStyle = '#facc15';
    ctx.fillRect(24, 6, 8, 4);
    ctx.fillRect(124, 6, 8, 4);
    ctx.fillRect(34, 6, 88, 3);
    ctx.fillRect(74, 2, 8, 6);

    // Golden Name Plaque centered on lintel
    ctx.fillStyle = '#1c1917';
    ctx.fillRect(52, 27, 52, 16);
    ctx.strokeStyle = '#facc15';
    ctx.lineWidth = 2;
    ctx.strokeRect(53, 28, 50, 14);
    ctx.fillStyle = '#fef08a';
    ctx.fillRect(59, 34, 8, 3);
    ctx.fillRect(71, 34, 14, 3);
    ctx.fillRect(89, 34, 8, 3);

    // Hanging Warm Red Lanterns under both eaves
    for (const lx of [38, 110]) {
      ctx.fillStyle = '#facc15';
      ctx.fillRect(lx + 3, 45, 2, 5);
      ctx.fillStyle = '#dc2626';
      ctx.fillRect(lx, 50, 8, 10);
      ctx.fillStyle = '#fef08a';
      ctx.fillRect(lx + 2, 52, 4, 6);
      ctx.fillStyle = '#facc15';
      ctx.fillRect(lx + 1, 49, 6, 2);
      ctx.fillRect(lx + 1, 60, 6, 2);
      ctx.fillStyle = '#ef4444';
      ctx.fillRect(lx + 3, 62, 2, 4);
    }
  }

  // 9 & 10. Traditional Curved-Roof Pavilions (Linh Dược Tiên Các & Tàng Kinh Các, 144x124)
  const makePavilion = (roofDark: string, roofMid: string, roofHi: string, accentGold: string) => {
    const c = makeCanvas(144, 124);
    const ctx = c.getContext('2d')!;
    // Ground drop shadow
    ctx.fillStyle = 'rgba(0,0,0,0.34)';
    ctx.fillRect(10, 110, 124, 12);

    // Carved Stone Foundation Terrace & Central Steps
    ctx.fillStyle = '#475569';
    ctx.fillRect(12, 98, 120, 16);
    ctx.fillStyle = '#94a3b8';
    ctx.fillRect(14, 96, 116, 6);
    ctx.fillStyle = '#cbd5e1';
    ctx.fillRect(54, 102, 36, 12);
    ctx.fillStyle = '#64748b';
    ctx.fillRect(54, 106, 36, 2);
    ctx.fillRect(54, 110, 36, 2);

    // Warm Timber Walls + Vermilion Pillars
    ctx.fillStyle = '#f1e5cd';
    ctx.fillRect(20, 56, 104, 42);
    ctx.fillStyle = '#d6c5a3';
    ctx.fillRect(20, 88, 104, 10);
    // Lattice Windows
    for (const wx of [28, 94]) {
      ctx.fillStyle = '#451a03';
      ctx.fillRect(wx, 66, 22, 18);
      ctx.fillStyle = '#fde68a';
      ctx.fillRect(wx + 2, 68, 18, 14);
      ctx.fillStyle = '#78350f';
      ctx.fillRect(wx + 10, 68, 2, 14);
      ctx.fillRect(wx + 2, 74, 18, 2);
    }
    // Open Wooden Entryway with warm inner glow
    ctx.fillStyle = '#451a03';
    ctx.fillRect(56, 62, 32, 36);
    ctx.fillStyle = '#f59e0b';
    ctx.fillRect(60, 66, 24, 32);
    ctx.fillStyle = '#fef3c7';
    ctx.fillRect(64, 70, 16, 28);
    // Four Vermilion Columns
    for (const px of [18, 52, 86, 120]) {
      ctx.fillStyle = '#991b1b';
      ctx.fillRect(px, 54, 6, 44);
      ctx.fillStyle = '#ef4444';
      ctx.fillRect(px + 1, 56, 2, 40);
    }

    // Lower Curved Eaves Roof
    ctx.fillStyle = roofDark;
    ctx.fillRect(6, 40, 132, 16);
    ctx.fillStyle = roofMid;
    ctx.fillRect(10, 38, 124, 12);
    ctx.fillStyle = roofHi;
    for (let x = 14; x < 128; x += 8) {
      ctx.fillRect(x, 40, 4, 8);
    }
    ctx.fillStyle = accentGold;
    ctx.fillRect(2, 36, 10, 5);
    ctx.fillRect(132, 36, 10, 5);

    // Second-Floor Mini Gallery & Plaque
    ctx.fillStyle = '#7f1d1d';
    ctx.fillRect(32, 26, 80, 14);
    ctx.fillStyle = '#1c1917';
    ctx.fillRect(52, 45, 40, 12);
    ctx.strokeStyle = accentGold;
    ctx.lineWidth = 1.5;
    ctx.strokeRect(53, 46, 38, 10);
    ctx.fillStyle = '#fef08a';
    ctx.fillRect(58, 50, 28, 3);

    // Upper Curved Pagoda Roof
    ctx.fillStyle = roofDark;
    ctx.fillRect(20, 12, 104, 16);
    ctx.fillStyle = roofMid;
    ctx.fillRect(26, 10, 92, 12);
    ctx.fillStyle = roofHi;
    for (let x = 30; x < 112; x += 8) {
      ctx.fillRect(x, 12, 4, 8);
    }
    ctx.fillStyle = accentGold;
    ctx.fillRect(16, 10, 8, 4);
    ctx.fillRect(120, 10, 8, 4);
    ctx.fillRect(28, 8, 88, 3);
    ctx.fillRect(68, 2, 8, 7);

    // Hanging Red Palace Lanterns on front eaves (left & right of doorway)
    for (const lx of [38, 98]) {
      ctx.fillStyle = accentGold;
      ctx.fillRect(lx + 3, 55, 2, 5);
      ctx.fillStyle = '#dc2626';
      ctx.fillRect(lx, 60, 8, 10);
      ctx.fillStyle = '#fef08a';
      ctx.fillRect(lx + 2, 62, 4, 6);
      ctx.fillStyle = accentGold;
      ctx.fillRect(lx + 1, 59, 6, 2);
      ctx.fillRect(lx + 1, 70, 6, 2);
      ctx.fillStyle = '#ef4444';
      ctx.fillRect(lx + 3, 72, 2, 4);
    }
    return c;
  };
  const pavilionAlchemy = makePavilion('#064e3b', '#0f766e', '#2dd4bf', '#facc15');
  // Add visible Alchemy herb jars & hanging wooden signboard onto Linh Dược Tiên Các
  {
    const actx = pavilionAlchemy.getContext('2d')!;
    // Ceramic jade herb jars flanking front stairs
    for (const jx of [36, 98]) {
      actx.fillStyle = '#0f172a';
      actx.fillRect(jx, 94, 10, 12);
      actx.fillStyle = '#0d9488';
      actx.fillRect(jx + 1, 95, 8, 10);
      actx.fillStyle = '#5eead4';
      actx.fillRect(jx + 2, 96, 3, 6);
      actx.fillStyle = '#facc15';
      actx.fillRect(jx + 2, 93, 6, 2);
      // Leaf sprigs peeking from jar
      actx.fillStyle = '#4ade80';
      actx.fillRect(jx + 3, 90, 4, 3);
    }
    // Hanging vertical signboard on right pillar
    actx.fillStyle = '#451a03';
    actx.fillRect(122, 62, 10, 22);
    actx.fillStyle = '#fef3c7';
    actx.fillRect(124, 64, 6, 18);
    actx.fillStyle = '#0f766e';
    actx.fillRect(126, 66, 2, 5);
    actx.fillRect(126, 73, 2, 6);
  }
  const pavilionLibrary = makePavilion('#1e293b', '#1d4ed8', '#60a5fa', '#facc15');

  // 10b. Đại Điện Tông Môn (Grand 2-tier Curved Blue-Roof Sect Main Hall, 184x138)
  const grandHall = makeCanvas(184, 138);
  {
    const ctx = grandHall.getContext('2d')!;
    // Ground drop shadow
    ctx.fillStyle = 'rgba(0,0,0,0.36)';
    ctx.fillRect(10, 122, 164, 14);

    // Wide tiered marble foundation & ceremonial stairs
    ctx.fillStyle = '#475569';
    ctx.fillRect(12, 108, 160, 18);
    ctx.fillStyle = '#cbd5e1';
    ctx.fillRect(16, 104, 152, 8);
    ctx.fillStyle = '#e2e8f0';
    ctx.fillRect(66, 110, 52, 16);
    ctx.fillStyle = '#64748b';
    ctx.fillRect(66, 115, 52, 2);
    ctx.fillRect(66, 120, 52, 2);

    // White plaster walls & crimson sanctuary columns
    ctx.fillStyle = '#f5efe0';
    ctx.fillRect(20, 60, 144, 46);
    ctx.fillStyle = '#d6cab0';
    ctx.fillRect(20, 94, 144, 12);

    // Ornate lattice windows
    for (const wx of [30, 130]) {
      ctx.fillStyle = '#451a03';
      ctx.fillRect(wx, 70, 24, 18);
      ctx.fillStyle = '#fde68a';
      ctx.fillRect(wx + 2, 72, 20, 14);
      ctx.fillStyle = '#78350f';
      ctx.fillRect(wx + 11, 72, 2, 14);
      ctx.fillRect(wx + 2, 78, 20, 2);
    }

    // Grand Double Sanctuary Doors with Golden Radiant Interior
    ctx.fillStyle = '#451a03';
    ctx.fillRect(72, 64, 40, 42);
    ctx.fillStyle = '#f59e0b';
    ctx.fillRect(76, 68, 32, 38);
    ctx.fillStyle = '#fef3c7';
    ctx.fillRect(80, 72, 24, 34);
    ctx.fillStyle = '#b91c1c';
    ctx.fillRect(76, 68, 5, 38);
    ctx.fillRect(103, 68, 5, 38);

    // Six Vermilion Columns
    for (const px of [18, 56, 68, 110, 122, 160]) {
      ctx.fillStyle = '#991b1b';
      ctx.fillRect(px, 58, 6, 48);
      ctx.fillStyle = '#ef4444';
      ctx.fillRect(px + 1, 60, 2, 44);
    }

    // First-Tier Curved Royal Blue Roof
    ctx.fillStyle = '#0c2d48';
    ctx.fillRect(6, 44, 172, 16);
    ctx.fillStyle = '#1e40af';
    ctx.fillRect(10, 42, 164, 12);
    ctx.fillStyle = '#38bdf8';
    for (let x = 14; x < 168; x += 8) {
      ctx.fillRect(x, 44, 4, 8);
    }
    ctx.fillStyle = '#facc15';
    ctx.fillRect(2, 40, 10, 5);
    ctx.fillRect(172, 40, 10, 5);

    // Second-Story Timber Clerestory + Golden Sect Plaque
    ctx.fillStyle = '#7f1d1d';
    ctx.fillRect(38, 28, 108, 16);
    ctx.fillStyle = '#fde68a';
    ctx.fillRect(50, 32, 14, 8);
    ctx.fillRect(120, 32, 14, 8);
    ctx.fillStyle = '#1c1917';
    ctx.fillRect(70, 47, 44, 13);
    ctx.strokeStyle = '#facc15';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(71, 48, 42, 11);
    ctx.fillStyle = '#fef08a';
    ctx.fillRect(76, 52, 32, 3);

    // Second-Tier Upper Curved Blue Pagoda Roof
    ctx.fillStyle = '#0c2d48';
    ctx.fillRect(24, 12, 136, 18);
    ctx.fillStyle = '#1d4ed8';
    ctx.fillRect(30, 10, 124, 14);
    ctx.fillStyle = '#60a5fa';
    for (let x = 34; x < 150; x += 8) {
      ctx.fillRect(x, 12, 4, 9);
    }
    ctx.fillStyle = '#facc15';
    ctx.fillRect(20, 9, 8, 5);
    ctx.fillRect(156, 9, 8, 5);
    ctx.fillRect(32, 8, 120, 3);
    // Golden Dragon Finial Spire
    ctx.fillRect(86, 2, 12, 7);
    ctx.fillStyle = '#fef08a';
    ctx.fillRect(90, 0, 4, 5);

    // Hanging Red Palace Lanterns
    for (const lx of [46, 130]) {
      ctx.fillStyle = '#facc15';
      ctx.fillRect(lx + 3, 59, 2, 5);
      ctx.fillStyle = '#dc2626';
      ctx.fillRect(lx, 64, 8, 10);
      ctx.fillStyle = '#fef08a';
      ctx.fillRect(lx + 2, 66, 4, 6);
      ctx.fillStyle = '#facc15';
      ctx.fillRect(lx + 1, 63, 6, 2);
      ctx.fillRect(lx + 1, 74, 6, 2);
    }
  }

  // 10c. Ancient White-Walled Cottages (Tiểu Viện A & B, 104x92)
  const makeCottage = (roofDark: string, roofMid: string, roofHi: string) => {
    const c = makeCanvas(104, 92);
    const ctx = c.getContext('2d')!;
    ctx.fillStyle = 'rgba(0,0,0,0.30)';
    ctx.fillRect(8, 80, 88, 10);
    // Stone base
    ctx.fillStyle = '#64748b';
    ctx.fillRect(12, 72, 80, 10);
    ctx.fillStyle = '#94a3b8';
    ctx.fillRect(14, 70, 76, 4);
    // Whitewashed walls & timber frame
    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(16, 42, 72, 30);
    ctx.fillStyle = '#e2e8f0';
    ctx.fillRect(16, 64, 72, 8);
    // Timber pillars
    for (const px of [16, 42, 60, 84]) {
      ctx.fillStyle = '#5c3a21';
      ctx.fillRect(px, 42, 4, 30);
    }
    // Door & warm glowing window
    ctx.fillStyle = '#78350f';
    ctx.fillRect(46, 48, 14, 24);
    ctx.fillStyle = '#b45309';
    ctx.fillRect(48, 50, 10, 22);
    ctx.fillStyle = '#451a03';
    ctx.fillRect(23, 50, 15, 13);
    ctx.fillRect(67, 50, 15, 13);
    ctx.fillStyle = '#fde68a';
    ctx.fillRect(25, 52, 11, 9);
    ctx.fillRect(69, 52, 11, 9);
    // Curved Dark-Blue/Slate Tile Roof
    ctx.fillStyle = roofDark;
    ctx.fillRect(6, 28, 92, 16);
    ctx.fillStyle = roofMid;
    ctx.fillRect(12, 22, 80, 16);
    ctx.fillStyle = roofHi;
    for (let x = 16; x < 86; x += 8) {
      ctx.fillRect(x, 26, 4, 10);
    }
    // Upturned corners & ridge
    ctx.fillStyle = '#cbd5e1';
    ctx.fillRect(4, 25, 6, 4);
    ctx.fillRect(94, 25, 6, 4);
    ctx.fillRect(18, 20, 68, 3);
    // Hanging warm red lantern by doorway
    ctx.fillStyle = '#dc2626';
    ctx.fillRect(38, 45, 5, 7);
    ctx.fillStyle = '#fef08a';
    ctx.fillRect(39, 47, 3, 3);
    return c;
  };
  const cottageA = makeCottage('#1e293b', '#334155', '#64748b');
  const cottageB = makeCottage('#0f3d3e', '#115e59', '#2dd4bf');

  // 10d. Đình Hóng Mát / Lương Đình (Lakeside Gazebo Pavilion, 88x96)
  const lakesidePavilion = makeCanvas(88, 96);
  {
    const ctx = lakesidePavilion.getContext('2d')!;
    ctx.fillStyle = 'rgba(0,0,0,0.30)';
    ctx.beginPath();
    ctx.ellipse(44, 86, 36, 10, 0, 0, Math.PI * 2);
    ctx.fill();
    // Raised octagonal wooden deck
    ctx.fillStyle = '#64748b';
    ctx.fillRect(12, 74, 64, 12);
    ctx.fillStyle = '#cbd5e1';
    ctx.fillRect(14, 72, 60, 5);
    // Wooden bench inside
    ctx.fillStyle = '#92400e';
    ctx.fillRect(26, 62, 36, 6);
    ctx.fillStyle = '#b45309';
    ctx.fillRect(26, 60, 36, 3);
    // Four slender vermilion gazebo columns
    for (const px of [18, 32, 52, 66]) {
      ctx.fillStyle = '#991b1b';
      ctx.fillRect(px, 38, 4, 36);
      ctx.fillStyle = '#ef4444';
      ctx.fillRect(px + 1, 40, 2, 32);
    }
    // Railings
    ctx.fillStyle = '#7f1d1d';
    ctx.fillRect(18, 66, 52, 3);
    // Sweeping Curved Jade-Teal Gazebo Roof
    ctx.fillStyle = '#064e3b';
    ctx.fillRect(6, 26, 76, 14);
    ctx.fillStyle = '#0f766e';
    ctx.fillRect(14, 18, 60, 14);
    ctx.fillStyle = '#2dd4bf';
    ctx.fillRect(24, 12, 40, 10);
    ctx.fillStyle = '#facc15';
    ctx.fillRect(2, 23, 8, 4);
    ctx.fillRect(78, 23, 8, 4);
    ctx.fillRect(41, 4, 6, 9);
    // Center hanging red lantern
    ctx.fillStyle = '#dc2626';
    ctx.fillRect(41, 42, 6, 8);
    ctx.fillStyle = '#fef08a';
    ctx.fillRect(42, 44, 4, 4);
  }

  // 10e. Ancient Đào Tiên (Blooming Pink Peach Tree, 64x76)
  const peachTree = makeCanvas(64, 76);
  {
    const ctx = peachTree.getContext('2d')!;
    // Ground shade
    ctx.fillStyle = 'rgba(0,0,0,0.28)';
    ctx.beginPath();
    ctx.ellipse(32, 69, 22, 7, 0, 0, Math.PI * 2);
    ctx.fill();
    // Gnarled curved dark trunk & branches
    ctx.fillStyle = '#3f2314';
    ctx.fillRect(27, 44, 10, 24);
    ctx.fillRect(22, 36, 8, 12);
    ctx.fillRect(34, 36, 8, 12);
    ctx.fillStyle = '#6b3e24';
    ctx.fillRect(29, 44, 4, 22);
    // Multi-layered lush pink blossom canopy
    const puffs = [
      { x: 18, y: 30, rx: 14, ry: 11, c: '#be185d' },
      { x: 46, y: 30, rx: 14, ry: 11, c: '#be185d' },
      { x: 32, y: 22, rx: 19, ry: 14, c: '#db2777' },
      { x: 20, y: 26, rx: 12, ry: 9, c: '#f472b6' },
      { x: 44, y: 26, rx: 12, ry: 9, c: '#f472b6' },
      { x: 32, y: 18, rx: 15, ry: 10, c: '#f9a8d4' },
      { x: 30, y: 14, rx: 10, ry: 6, c: '#fce7f3' },
    ];
    for (const p of puffs) {
      ctx.fillStyle = p.c;
      ctx.beginPath();
      ctx.ellipse(p.x, p.y, p.rx, p.ry, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    // Bright pixel blossom speckles & tiny fallen petals
    ctx.fillStyle = '#ffffff';
    for (const [sx, sy] of [[24, 16], [36, 14], [42, 22], [18, 24], [30, 24]]) {
      ctx.fillRect(sx, sy, 2, 2);
    }
    ctx.fillStyle = '#f9a8d4';
    ctx.fillRect(14, 68, 3, 2);
    ctx.fillRect(46, 66, 3, 2);
  }

  // 10f. Glowing Linh Thảo (Spirit Herb, 28x28)
  const spiritHerb = makeCanvas(28, 28);
  {
    const ctx = spiritHerb.getContext('2d')!;
    ctx.fillStyle = 'rgba(45, 212, 191, 0.28)';
    ctx.beginPath();
    ctx.ellipse(14, 22, 10, 4, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#0f766e';
    ctx.fillRect(12, 14, 4, 8);
    ctx.fillStyle = '#10b981';
    ctx.fillRect(7, 13, 6, 4);
    ctx.fillRect(15, 13, 6, 4);
    ctx.fillStyle = '#5eead4';
    ctx.fillRect(9, 9, 4, 6);
    ctx.fillRect(15, 9, 4, 6);
    ctx.fillStyle = '#fef08a';
    ctx.fillRect(12, 6, 4, 5);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(13, 7, 2, 2);
  }

  // 10g. Wildflower Bush (36x30)
  const wildflowerBush = makeCanvas(36, 30);
  {
    const ctx = wildflowerBush.getContext('2d')!;
    ctx.fillStyle = 'rgba(0,0,0,0.22)';
    ctx.beginPath();
    ctx.ellipse(18, 24, 14, 4, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#14532d';
    ctx.fillRect(5, 14, 26, 10);
    ctx.fillStyle = '#16a34a';
    ctx.fillRect(7, 10, 22, 10);
    ctx.fillStyle = '#4ade80';
    ctx.fillRect(10, 8, 16, 6);
    // Colorful tiny wildflower blooms
    ctx.fillStyle = '#f472b6';
    ctx.fillRect(9, 13, 3, 3);
    ctx.fillRect(23, 15, 3, 3);
    ctx.fillStyle = '#fde047';
    ctx.fillRect(16, 10, 3, 3);
    ctx.fillStyle = '#7dd3fc';
    ctx.fillRect(20, 12, 3, 3);
  }

  // 10h. Hàn Băng Điện (Zone 2 Snow-Draped Blue Curved Palace, 156x126)
  const icePalace = makeCanvas(156, 126);
  {
    const ctx = icePalace.getContext('2d')!;
    ctx.fillStyle = 'rgba(15, 23, 42, 0.30)';
    ctx.fillRect(10, 112, 136, 12);
    // Frosted stone terrace
    ctx.fillStyle = '#334155';
    ctx.fillRect(12, 100, 132, 16);
    ctx.fillStyle = '#bae6fd';
    ctx.fillRect(14, 98, 128, 5);
    ctx.fillStyle = '#e0f2fe';
    ctx.fillRect(58, 103, 40, 13);
    // Pale ice-stone walls & crystal columns
    ctx.fillStyle = '#dbeafe';
    ctx.fillRect(20, 56, 116, 44);
    ctx.fillStyle = '#93c5fd';
    ctx.fillRect(20, 88, 116, 12);
    // Glowing cyan doorway & windows
    ctx.fillStyle = '#1e3a5f';
    ctx.fillRect(60, 62, 36, 38);
    ctx.fillStyle = '#38bdf8';
    ctx.fillRect(64, 66, 28, 34);
    ctx.fillStyle = '#e0f2fe';
    ctx.fillRect(69, 70, 18, 30);
    for (const wx of [30, 104]) {
      ctx.fillStyle = '#1e3a5f';
      ctx.fillRect(wx, 66, 22, 16);
      ctx.fillStyle = '#7dd3fc';
      ctx.fillRect(wx + 2, 68, 18, 12);
    }
    for (const px of [18, 54, 96, 132]) {
      ctx.fillStyle = '#0369a1';
      ctx.fillRect(px, 54, 6, 46);
      ctx.fillStyle = '#7dd3fc';
      ctx.fillRect(px + 1, 56, 2, 42);
    }
    // Lower Curved Blue Roof + Thick Snow Blanket
    ctx.fillStyle = '#0c4a6e';
    ctx.fillRect(6, 40, 144, 16);
    ctx.fillStyle = '#0284c7';
    ctx.fillRect(10, 38, 136, 10);
    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(10, 37, 136, 5);
    ctx.fillStyle = '#bae6fd';
    ctx.fillRect(2, 35, 10, 5);
    ctx.fillRect(144, 35, 10, 5);
    // Upper Gallery & Snow-Covered Pagoda Roof
    ctx.fillStyle = '#1e3a5f';
    ctx.fillRect(34, 26, 88, 14);
    ctx.fillStyle = '#0c4a6e';
    ctx.fillRect(22, 12, 112, 16);
    ctx.fillStyle = '#0284c7';
    ctx.fillRect(28, 10, 100, 12);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(28, 9, 100, 5);
    ctx.fillStyle = '#38bdf8';
    ctx.fillRect(74, 2, 8, 8);
    // Blue Crystal Lanterns
    for (const lx of [40, 108]) {
      ctx.fillStyle = '#38bdf8';
      ctx.fillRect(lx, 58, 7, 9);
      ctx.fillStyle = '#f0f9ff';
      ctx.fillRect(lx + 2, 60, 3, 5);
    }
  }

  // 10i. Snow Tent / Trạm Nghỉ Băng Tuyết (76x64)
  const snowTent = makeCanvas(76, 64);
  {
    const ctx = snowTent.getContext('2d')!;
    ctx.fillStyle = 'rgba(15, 23, 42, 0.26)';
    ctx.beginPath();
    ctx.ellipse(38, 56, 30, 8, 0, 0, Math.PI * 2);
    ctx.fill();
    // Pitched triangular expedition tent
    ctx.fillStyle = '#1e3a5f';
    ctx.fillRect(10, 32, 56, 24);
    ctx.fillStyle = '#38bdf8';
    ctx.fillRect(14, 24, 48, 30);
    ctx.fillStyle = '#bae6fd';
    ctx.fillRect(20, 16, 36, 20);
    // Snow cap on ridge
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(24, 12, 28, 7);
    ctx.fillRect(16, 22, 44, 4);
    // Warm tent doorway opening
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(30, 36, 16, 20);
    ctx.fillStyle = '#fbbf24';
    ctx.fillRect(33, 40, 10, 16);
    ctx.fillStyle = '#fef3c7';
    ctx.fillRect(35, 44, 6, 12);
  }

  // 10j. Cổng Đá Đóng Băng (Frozen Stone Archway Gate, 152x108)
  const frozenGate = makeCanvas(152, 108);
  {
    const ctx = frozenGate.getContext('2d')!;
    ctx.fillStyle = 'rgba(15, 23, 42, 0.30)';
    ctx.beginPath();
    ctx.ellipse(26, 100, 18, 6, 0, 0, Math.PI * 2);
    ctx.ellipse(126, 100, 18, 6, 0, 0, Math.PI * 2);
    ctx.fill();
    // Frosted Stone Pillars
    for (const px of [16, 116]) {
      ctx.fillStyle = '#334155';
      ctx.fillRect(px - 2, 88, 24, 12);
      ctx.fillStyle = '#475569';
      ctx.fillRect(px + 2, 36, 16, 54);
      ctx.fillStyle = '#94a3b8';
      ctx.fillRect(px + 4, 36, 8, 52);
      ctx.fillStyle = '#38bdf8';
      ctx.fillRect(px + 8, 46, 4, 30);
    }
    // Stone Lintel & Snow-Topped Roof
    ctx.fillStyle = '#334155';
    ctx.fillRect(10, 26, 132, 14);
    ctx.fillStyle = '#64748b';
    ctx.fillRect(14, 22, 124, 10);
    ctx.fillStyle = '#f0f9ff';
    ctx.fillRect(12, 18, 128, 7);
    ctx.fillRect(28, 12, 96, 7);
    // Hanging Icicles along arch lintel
    ctx.fillStyle = '#7dd3fc';
    for (let ix = 22; ix < 130; ix += 14) {
      ctx.fillRect(ix, 40, 3, 7 + (ix % 4));
    }
    ctx.fillStyle = '#e0f2fe';
    ctx.fillRect(62, 24, 28, 10);
    ctx.fillStyle = '#0284c7';
    ctx.fillRect(68, 27, 16, 4);
  }

  // 10k. Glowing Tuyết Liên (Snow Lotus, 32x28)
  const snowLotus = makeCanvas(32, 28);
  {
    const ctx = snowLotus.getContext('2d')!;
    ctx.fillStyle = 'rgba(56, 189, 248, 0.30)';
    ctx.beginPath();
    ctx.ellipse(16, 21, 12, 4, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#0284c7';
    ctx.fillRect(7, 15, 18, 6);
    ctx.fillStyle = '#7dd3fc';
    ctx.fillRect(9, 11, 14, 7);
    ctx.fillStyle = '#e0f2fe';
    ctx.fillRect(11, 8, 10, 7);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(14, 6, 4, 6);
    ctx.fillStyle = '#fef08a';
    ctx.fillRect(15, 11, 2, 2);
  }

  // 11. Plaza Stone Walls (Horizontal 96x34 & Vertical 28x92)
  const plazaWallH = makeCanvas(96, 34);
  {
    const ctx = plazaWallH.getContext('2d')!;
    ctx.fillStyle = 'rgba(0,0,0,0.28)';
    ctx.fillRect(2, 28, 92, 5);
    ctx.fillStyle = '#64748b';
    ctx.fillRect(2, 12, 92, 18);
    ctx.fillStyle = '#94a3b8';
    ctx.fillRect(4, 14, 88, 12);
    ctx.fillStyle = '#475569';
    for (let x = 16; x < 90; x += 16) ctx.fillRect(x, 14, 2, 14);
    // Dark tiled cap on wall
    ctx.fillStyle = '#1e3a3a';
    ctx.fillRect(0, 6, 96, 7);
    ctx.fillStyle = '#2dd4bf';
    ctx.globalAlpha = 0.5;
    ctx.fillRect(2, 7, 92, 2);
    ctx.globalAlpha = 1;
  }

  const plazaWallV = makeCanvas(28, 92);
  {
    const ctx = plazaWallV.getContext('2d')!;
    ctx.fillStyle = 'rgba(0,0,0,0.28)';
    ctx.fillRect(4, 84, 20, 6);
    ctx.fillStyle = '#475569';
    ctx.fillRect(4, 4, 20, 82);
    ctx.fillStyle = '#94a3b8';
    ctx.fillRect(6, 8, 16, 74);
    ctx.fillStyle = '#1e3a3a';
    ctx.fillRect(2, 2, 24, 10);
    ctx.fillStyle = '#2dd4bf';
    ctx.globalAlpha = 0.5;
    ctx.fillRect(4, 4, 20, 2);
    ctx.globalAlpha = 1;
  }

  // 12. Ornamental Lotus Pond (88x62)
  const lotusPond = makeCanvas(88, 62);
  {
    const ctx = lotusPond.getContext('2d')!;
    ctx.fillStyle = '#475569';
    ctx.beginPath();
    ctx.ellipse(44, 34, 42, 24, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#94a3b8';
    ctx.beginPath();
    ctx.ellipse(44, 31, 40, 22, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#0f766e';
    ctx.beginPath();
    ctx.ellipse(44, 32, 34, 18, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#14b8a6';
    ctx.beginPath();
    ctx.ellipse(42, 30, 26, 13, 0, 0, Math.PI * 2);
    ctx.fill();
    // Lily pads
    for (const [lx, ly] of [
      [26, 30],
      [58, 36],
      [44, 22],
      [34, 40],
    ]) {
      ctx.fillStyle = '#16a34a';
      ctx.fillRect(lx - 5, ly - 3, 10, 6);
      ctx.fillStyle = '#4ade80';
      ctx.fillRect(lx - 3, ly - 2, 6, 3);
    }
    // Blooming Pink Lotuses
    for (const [fx, fy] of [
      [28, 28],
      [57, 34],
      [45, 21],
    ]) {
      ctx.fillStyle = '#f472b6';
      ctx.fillRect(fx - 3, fy - 3, 6, 5);
      ctx.fillStyle = '#fbcfe8';
      ctx.fillRect(fx - 2, fy - 2, 4, 3);
      ctx.fillStyle = '#fef08a';
      ctx.fillRect(fx - 1, fy - 1, 2, 2);
    }
  }

  // 13. Ancient Sword Statue Monument (56x88)
  const swordStatue = makeCanvas(56, 88);
  {
    const ctx = swordStatue.getContext('2d')!;
    ctx.fillStyle = 'rgba(0,0,0,0.34)';
    ctx.beginPath();
    ctx.ellipse(28, 80, 24, 8, 0, 0, Math.PI * 2);
    ctx.fill();
    // Stepped stone pedestal
    ctx.fillStyle = '#475569';
    ctx.fillRect(6, 66, 44, 14);
    ctx.fillStyle = '#94a3b8';
    ctx.fillRect(10, 58, 36, 10);
    ctx.fillStyle = '#cbd5e1';
    ctx.fillRect(14, 54, 28, 6);
    // Towering Ancient Spirit Sword Blade
    ctx.fillStyle = '#334155';
    ctx.fillRect(21, 8, 14, 48);
    ctx.fillStyle = '#94a3b8';
    ctx.fillRect(23, 10, 10, 44);
    ctx.fillStyle = '#e0f2fe';
    ctx.fillRect(26, 12, 4, 40);
    // Golden Dragon Guard & Glow Gem
    ctx.fillStyle = '#b45309';
    ctx.fillRect(13, 46, 30, 6);
    ctx.fillStyle = '#facc15';
    ctx.fillRect(15, 47, 26, 4);
    ctx.fillStyle = '#5eead4';
    ctx.fillRect(25, 47, 6, 4);
  }

  // 14. Linh Chu (Spirit Airship, 136x84 — docked & floating!)
  const spiritShip = makeCanvas(136, 84);
  {
    const ctx = spiritShip.getContext('2d')!;
    // Levitation Qi Ring shadow beneath hull
    ctx.fillStyle = 'rgba(45, 212, 191, 0.25)';
    ctx.beginPath();
    ctx.ellipse(68, 74, 56, 9, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#5eead4';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(68, 74, 46, 6, 0, 0, Math.PI * 2);
    ctx.stroke();

    // Carved Wooden Boat Hull (upturned prow & stern)
    ctx.fillStyle = '#451a03';
    ctx.fillRect(16, 48, 104, 18);
    ctx.fillRect(10, 42, 16, 14);
    ctx.fillRect(110, 42, 16, 14);
    ctx.fillRect(4, 36, 10, 10);
    ctx.fillRect(122, 36, 10, 10);
    // Hull wood planks & gold trim
    ctx.fillStyle = '#78350f';
    ctx.fillRect(20, 50, 96, 12);
    ctx.fillStyle = '#b45309';
    ctx.fillRect(22, 50, 92, 4);
    ctx.fillStyle = '#facc15';
    ctx.fillRect(12, 46, 112, 3);
    ctx.fillRect(26, 62, 84, 2);
    // Glowing Spirit Runes along hull flank
    ctx.fillStyle = '#5eead4';
    for (let x = 28; x <= 100; x += 14) {
      ctx.fillRect(x, 54, 6, 4);
    }

    // Wooden Deck Cabin with curved jade roof
    ctx.fillStyle = '#7f1d1d';
    ctx.fillRect(36, 30, 34, 18);
    ctx.fillStyle = '#fef3c7';
    ctx.fillRect(42, 34, 8, 8);
    ctx.fillRect(56, 34, 8, 8);
    ctx.fillStyle = '#0f766e';
    ctx.fillRect(30, 22, 46, 9);
    ctx.fillStyle = '#2dd4bf';
    ctx.fillRect(34, 24, 38, 4);
    ctx.fillStyle = '#facc15';
    ctx.fillRect(28, 20, 50, 2);

    // Tall Mast & Billowing Luminous Spirit Sail
    ctx.fillStyle = '#451a03';
    ctx.fillRect(82, 6, 4, 42);
    ctx.fillStyle = '#0d9488';
    ctx.fillRect(86, 10, 24, 30);
    ctx.fillStyle = '#5eead4';
    ctx.fillRect(88, 12, 20, 26);
    ctx.fillStyle = '#e0f2fe';
    ctx.fillRect(92, 14, 10, 22);
    // Golden cloud emblem on sail
    ctx.fillStyle = '#facc15';
    ctx.fillRect(94, 22, 8, 4);
    ctx.fillRect(96, 20, 4, 8);

    // Glowing Jade Lantern at prow
    ctx.fillStyle = '#fef08a';
    ctx.fillRect(4, 44, 6, 6);
    ctx.fillStyle = '#5eead4';
    ctx.fillRect(126, 44, 6, 6);
  }

  // 15 & 16. Glowing Ice Crystals (Large 52x76 & Small 36x44)
  const makeIceCrystal = (w: number, h: number) => {
    const c = makeCanvas(w, h);
    const ctx = c.getContext('2d')!;
    const cx = Math.floor(w / 2);
    ctx.fillStyle = 'rgba(14, 116, 144, 0.30)';
    ctx.beginPath();
    ctx.ellipse(cx, h - 8, w * 0.36, 6, 0, 0, Math.PI * 2);
    ctx.fill();

    // Left shard
    ctx.fillStyle = '#0284c7';
    ctx.fillRect(cx - Math.floor(w * 0.3), Math.floor(h * 0.38), Math.floor(w * 0.22), Math.floor(h * 0.52));
    ctx.fillStyle = '#7dd3fc';
    ctx.fillRect(cx - Math.floor(w * 0.27), Math.floor(h * 0.4), Math.floor(w * 0.1), Math.floor(h * 0.45));

    // Right shard
    ctx.fillStyle = '#0369a1';
    ctx.fillRect(cx + Math.floor(w * 0.08), Math.floor(h * 0.44), Math.floor(w * 0.22), Math.floor(h * 0.46));
    ctx.fillStyle = '#38bdf8';
    ctx.fillRect(cx + Math.floor(w * 0.11), Math.floor(h * 0.46), Math.floor(w * 0.1), Math.floor(h * 0.4));

    // Main tall center spire
    ctx.fillStyle = '#0ea5e9';
    ctx.fillRect(cx - Math.floor(w * 0.15), Math.floor(h * 0.16), Math.floor(w * 0.3), Math.floor(h * 0.74));
    ctx.fillStyle = '#38bdf8';
    ctx.fillRect(cx - Math.floor(w * 0.1), Math.floor(h * 0.08), Math.floor(w * 0.2), Math.floor(h * 0.8));
    ctx.fillStyle = '#e0f2fe';
    ctx.fillRect(cx - Math.floor(w * 0.06), Math.floor(h * 0.1), Math.floor(w * 0.08), Math.floor(h * 0.72));
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(cx - 2, Math.floor(h * 0.06), 4, 8);
    return c;
  };
  const iceCrystalLarge = makeIceCrystal(52, 76);
  const iceCrystalSmall = makeIceCrystal(36, 44);

  // 17. Frosted Snow Pine (52x72)
  const snowPine = makeCanvas(52, 72);
  {
    const ctx = snowPine.getContext('2d')!;
    ctx.fillStyle = 'rgba(30, 58, 138, 0.24)';
    ctx.beginPath();
    ctx.ellipse(26, 66, 19, 6, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#3e2723';
    ctx.fillRect(22, 46, 8, 20);
    const layers = [
      { y: 34, w: 42, h: 16, c: '#1e3a5f', snow: '#e0f2fe' },
      { y: 20, w: 34, h: 16, c: '#1e4e6e', snow: '#f0f9ff' },
      { y: 8, w: 22, h: 15, c: '#256385', snow: '#ffffff' },
    ];
    for (const l of layers) {
      ctx.fillStyle = l.c;
      ctx.fillRect(26 - l.w / 2, l.y, l.w, l.h);
      ctx.fillStyle = l.snow;
      ctx.fillRect(26 - l.w / 2 + 2, l.y, l.w - 4, 6);
      ctx.fillRect(26 - l.w / 2 + 6, l.y + 6, l.w - 14, 3);
    }
  }

  // 18. Glacial Ice Pillar (36x72)
  const icePillar = makeCanvas(36, 72);
  {
    const ctx = icePillar.getContext('2d')!;
    ctx.fillStyle = 'rgba(15, 23, 42, 0.30)';
    ctx.beginPath();
    ctx.ellipse(18, 66, 14, 5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#1e3a5f';
    ctx.fillRect(5, 56, 26, 10);
    ctx.fillRect(8, 10, 20, 48);
    ctx.fillStyle = '#38bdf8';
    ctx.fillRect(10, 12, 7, 44);
    ctx.fillStyle = '#e0f2fe';
    ctx.fillRect(16, 18, 4, 28);
    ctx.fillStyle = '#bae6fd';
    ctx.fillRect(6, 6, 24, 6);
  }

  // 19. Frost Lantern (24x44)
  const frostLantern = makeCanvas(24, 44);
  {
    const ctx = frostLantern.getContext('2d')!;
    ctx.fillStyle = 'rgba(15, 23, 42, 0.25)';
    ctx.beginPath();
    ctx.ellipse(12, 40, 9, 4, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#334155';
    ctx.fillRect(6, 34, 12, 6);
    ctx.fillRect(9, 20, 6, 15);
    ctx.fillStyle = '#94a3b8';
    ctx.fillRect(4, 8, 16, 4);
    ctx.fillRect(7, 5, 10, 3);
    ctx.fillStyle = '#38bdf8';
    ctx.fillRect(7, 12, 10, 8);
    ctx.fillStyle = '#f0f9ff';
    ctx.fillRect(9, 14, 6, 4);
  }

  // 20. Tàng Kinh Các (Towering 3-Story Ancient Wooden Curved-Roof Pagoda, 148x188)
  const pagodaLibrary3f = makeCanvas(148, 188);
  {
    const ctx = pagodaLibrary3f.getContext('2d')!;
    ctx.fillStyle = 'rgba(0,0,0,0.36)';
    ctx.fillRect(10, 174, 128, 12);
    // Tiered Stone Base & Stairs
    ctx.fillStyle = '#475569';
    ctx.fillRect(12, 162, 124, 16);
    ctx.fillStyle = '#94a3b8';
    ctx.fillRect(14, 159, 120, 6);
    ctx.fillStyle = '#cbd5e1';
    ctx.fillRect(56, 164, 36, 14);
    // Floor 1
    ctx.fillStyle = '#ede0c8';
    ctx.fillRect(20, 122, 108, 38);
    for (const px of [20, 52, 92, 122]) {
      ctx.fillStyle = '#7f1d1d';
      ctx.fillRect(px, 120, 6, 40);
      ctx.fillStyle = '#b91c1c';
      ctx.fillRect(px + 1, 122, 2, 36);
    }
    ctx.fillStyle = '#451a03';
    ctx.fillRect(58, 128, 32, 32);
    ctx.fillStyle = '#f59e0b';
    ctx.fillRect(62, 132, 24, 28);
    ctx.fillStyle = '#fef3c7';
    ctx.fillRect(66, 136, 16, 24);
    // Eaves 1
    ctx.fillStyle = '#0f2942';
    ctx.fillRect(4, 106, 140, 16);
    ctx.fillStyle = '#1d4ed8';
    ctx.fillRect(10, 104, 128, 11);
    ctx.fillStyle = '#60a5fa';
    for (let x = 14; x < 132; x += 8) ctx.fillRect(x, 106, 4, 7);
    ctx.fillStyle = '#facc15';
    ctx.fillRect(0, 102, 10, 5);
    ctx.fillRect(138, 102, 10, 5);
    // Floor 2
    ctx.fillStyle = '#7f1d1d';
    ctx.fillRect(28, 76, 92, 28);
    ctx.fillStyle = '#fde68a';
    for (const wx of [38, 66, 94]) {
      ctx.fillStyle = '#451a03';
      ctx.fillRect(wx, 82, 16, 14);
      ctx.fillStyle = '#fde68a';
      ctx.fillRect(wx + 2, 84, 12, 10);
    }
    // Eaves 2
    ctx.fillStyle = '#0f2942';
    ctx.fillRect(14, 62, 120, 15);
    ctx.fillStyle = '#1d4ed8';
    ctx.fillRect(20, 60, 108, 10);
    ctx.fillStyle = '#60a5fa';
    for (let x = 24; x < 122; x += 8) ctx.fillRect(x, 62, 4, 6);
    ctx.fillStyle = '#facc15';
    ctx.fillRect(10, 58, 10, 4);
    ctx.fillRect(128, 58, 10, 4);
    // Floor 3
    ctx.fillStyle = '#7f1d1d';
    ctx.fillRect(40, 38, 68, 22);
    ctx.fillStyle = '#1c1917';
    ctx.fillRect(54, 42, 40, 13);
    ctx.strokeStyle = '#facc15';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(55, 43, 38, 11);
    ctx.fillStyle = '#fef08a';
    ctx.fillRect(60, 47, 28, 3);
    // Top Roof & Golden Pagoda Spire
    ctx.fillStyle = '#0f2942';
    ctx.fillRect(26, 22, 96, 16);
    ctx.fillStyle = '#1d4ed8';
    ctx.fillRect(32, 18, 84, 14);
    ctx.fillStyle = '#60a5fa';
    for (let x = 36; x < 110; x += 8) ctx.fillRect(x, 20, 4, 8);
    ctx.fillStyle = '#facc15';
    ctx.fillRect(22, 18, 8, 4);
    ctx.fillRect(118, 18, 8, 4);
    ctx.fillRect(36, 15, 76, 3);
    ctx.fillRect(71, 2, 6, 14);
    ctx.fillStyle = '#fef08a';
    ctx.fillRect(72, 0, 4, 5);
  }

  // 21. Lò Đan Bằng Đồng Lớn (Giant Bronze Alchemy Cauldron, 56x54)
  const alchemyCauldron = makeCanvas(56, 54);
  {
    const ctx = alchemyCauldron.getContext('2d')!;
    ctx.fillStyle = 'rgba(0,0,0,0.34)';
    ctx.beginPath();
    ctx.ellipse(28, 47, 22, 7, 0, 0, Math.PI * 2);
    ctx.fill();
    // 3 Bronze tripod legs
    ctx.fillStyle = '#78350f';
    ctx.fillRect(11, 35, 6, 12);
    ctx.fillRect(25, 36, 6, 12);
    ctx.fillRect(39, 35, 6, 12);
    // Round bronze cauldron belly
    ctx.fillStyle = '#92400e';
    ctx.beginPath();
    ctx.ellipse(28, 28, 20, 13, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#b45309';
    ctx.beginPath();
    ctx.ellipse(28, 26, 18, 11, 0, 0, Math.PI * 2);
    ctx.fill();
    // Decorative bronze handles & jade runes
    ctx.fillStyle = '#f59e0b';
    ctx.fillRect(4, 18, 6, 10);
    ctx.fillRect(46, 18, 6, 10);
    ctx.fillStyle = '#2dd4bf';
    ctx.fillRect(17, 25, 4, 6);
    ctx.fillRect(26, 25, 4, 6);
    ctx.fillRect(35, 25, 4, 6);
    // Cauldron rim + glowing jade-gold elixir broth inside
    ctx.fillStyle = '#d97706';
    ctx.beginPath();
    ctx.ellipse(28, 17, 17, 6, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#0d9488';
    ctx.beginPath();
    ctx.ellipse(28, 17, 13, 4.2, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#5eead4';
    ctx.beginPath();
    ctx.ellipse(28, 16.5, 9, 2.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fef08a';
    ctx.fillRect(26, 15, 4, 2);
  }

  // 22. Luyện Khí Đường (Crimson-Roof Sect Forge Hall, 148x124)
  const forgeHall = makePavilion('#450a0a', '#991b1b', '#f97316', '#facc15');
  {
    const fctx = forgeHall.getContext('2d')!;
    // Add anvil & glowing ember vents on front facade
    fctx.fillStyle = '#1e293b';
    fctx.fillRect(30, 96, 16, 8);
    fctx.fillStyle = '#64748b';
    fctx.fillRect(28, 93, 20, 4);
    fctx.fillStyle = '#f97316';
    fctx.fillRect(62, 74, 20, 22);
    fctx.fillStyle = '#fde047';
    fctx.fillRect(66, 78, 12, 16);
  }

  // 23. Lò Rèn Dung Nham Đỏ Rực (Glowing Red Lava Forge Furnace, 56x58)
  const forgeFurnace = makeCanvas(56, 58);
  {
    const ctx = forgeFurnace.getContext('2d')!;
    ctx.fillStyle = 'rgba(0,0,0,0.36)';
    ctx.beginPath();
    ctx.ellipse(28, 51, 22, 7, 0, 0, Math.PI * 2);
    ctx.fill();
    // Dark stone chimney & furnace kiln
    ctx.fillStyle = '#1f2937';
    ctx.fillRect(10, 22, 36, 29);
    ctx.fillRect(18, 6, 20, 18);
    ctx.fillStyle = '#374151';
    ctx.fillRect(12, 24, 32, 24);
    ctx.fillRect(20, 8, 16, 14);
    // Glowing crimson lava opening
    ctx.fillStyle = '#7f1d1d';
    ctx.fillRect(17, 30, 22, 18);
    ctx.fillStyle = '#ef4444';
    ctx.fillRect(19, 32, 18, 15);
    ctx.fillStyle = '#f97316';
    ctx.fillRect(21, 35, 14, 12);
    ctx.fillStyle = '#fef08a';
    ctx.fillRect(24, 39, 8, 8);
    // Red-hot glowing grate bars
    ctx.fillStyle = '#111827';
    ctx.fillRect(22, 32, 2, 15);
    ctx.fillRect(32, 32, 2, 15);
    // Top rim glow
    ctx.fillStyle = '#f97316';
    ctx.fillRect(20, 6, 16, 3);
    ctx.fillStyle = '#fde047';
    ctx.fillRect(24, 5, 8, 2);
  }

  // 24. Giá Cắm Thần Binh (Divine Weapon Rack, 48x44)
  const weaponRack = makeCanvas(48, 44);
  {
    const ctx = weaponRack.getContext('2d')!;
    ctx.fillStyle = 'rgba(0,0,0,0.28)';
    ctx.fillRect(6, 37, 36, 5);
    // Wooden stand
    ctx.fillStyle = '#5c3a21';
    ctx.fillRect(8, 12, 4, 27);
    ctx.fillRect(36, 12, 4, 27);
    ctx.fillRect(6, 16, 36, 4);
    ctx.fillRect(6, 32, 36, 4);
    // 3 Glowing Spirit Weapons (Jade Sword, Flame Saber, Thunder Halberd)
    ctx.fillStyle = '#5eead4';
    ctx.fillRect(15, 4, 3, 28);
    ctx.fillStyle = '#facc15';
    ctx.fillRect(13, 24, 7, 2);
    ctx.fillStyle = '#fb923c';
    ctx.fillRect(23, 5, 4, 27);
    ctx.fillStyle = '#ef4444';
    ctx.fillRect(22, 24, 6, 2);
    ctx.fillStyle = '#c084fc';
    ctx.fillRect(31, 3, 3, 29);
    ctx.fillStyle = '#fde047';
    ctx.fillRect(29, 7, 7, 3);
  }

  // 25. Vạn Bảo Lâu · Sạp Hàng Phường Thị (Market Stall with Fabric Canopy & Lanterns, 84x72)
  const marketStall = makeCanvas(84, 72);
  {
    const ctx = marketStall.getContext('2d')!;
    ctx.fillStyle = 'rgba(0,0,0,0.28)';
    ctx.fillRect(8, 62, 68, 8);
    // Wooden Counter & Goods (jade bottles, scrolls, spirit stones)
    ctx.fillStyle = '#5c3a21';
    ctx.fillRect(10, 44, 64, 20);
    ctx.fillStyle = '#8b5a2b';
    ctx.fillRect(12, 42, 60, 6);
    // Colorful cultivation wares on counter
    ctx.fillStyle = '#2dd4bf';
    ctx.fillRect(18, 37, 6, 6);
    ctx.fillStyle = '#facc15';
    ctx.fillRect(28, 38, 8, 5);
    ctx.fillStyle = '#c084fc';
    ctx.fillRect(42, 37, 6, 6);
    ctx.fillStyle = '#f87171';
    ctx.fillRect(54, 38, 10, 5);
    // 4 Corner Posts
    ctx.fillStyle = '#451a03';
    ctx.fillRect(10, 22, 4, 42);
    ctx.fillRect(70, 22, 4, 42);
    // Striped Crimson & Gold Fabric Awning
    ctx.fillStyle = '#991b1b';
    ctx.fillRect(6, 10, 72, 16);
    ctx.fillStyle = '#dc2626';
    for (let x = 8; x < 74; x += 12) {
      ctx.fillRect(x, 12, 6, 13);
    }
    ctx.fillStyle = '#f59e0b';
    for (let x = 14; x < 74; x += 12) {
      ctx.fillRect(x, 12, 6, 13);
    }
    ctx.fillStyle = '#fef08a';
    ctx.fillRect(6, 24, 72, 2);
    // Hanging glowing market lanterns
    for (const lx of [16, 62]) {
      ctx.fillStyle = '#dc2626';
      ctx.fillRect(lx, 26, 6, 8);
      ctx.fillStyle = '#fef08a';
      ctx.fillRect(lx + 1, 28, 4, 4);
    }
  }

  // 26. Thạch Bi Thí Luyện (Glowing Ancient DPS Test Stele, 48x78)
  const dpsStele = makeCanvas(48, 78);
  {
    const ctx = dpsStele.getContext('2d')!;
    ctx.fillStyle = 'rgba(0,0,0,0.34)';
    ctx.beginPath();
    ctx.ellipse(24, 71, 20, 7, 0, 0, Math.PI * 2);
    ctx.fill();
    // Carved Tortoise/Lotus Stone Base
    ctx.fillStyle = '#475569';
    ctx.fillRect(6, 60, 36, 12);
    ctx.fillStyle = '#94a3b8';
    ctx.fillRect(9, 56, 30, 6);
    // Tall Ancient Monolith Tablet
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(11, 10, 26, 48);
    ctx.fillStyle = '#334155';
    ctx.fillRect(13, 12, 22, 44);
    ctx.fillStyle = '#64748b';
    ctx.fillRect(14, 12, 4, 44);
    // Rounded Cap with Golden Trim
    ctx.fillStyle = '#475569';
    ctx.fillRect(14, 6, 20, 6);
    ctx.fillStyle = '#facc15';
    ctx.fillRect(13, 10, 22, 2);
    ctx.fillRect(13, 55, 22, 2);
    // Glowing Vertical Golden/Jade Runes (combat target mark!)
    ctx.fillStyle = '#facc15';
    ctx.fillRect(21, 16, 6, 4);
    ctx.fillRect(22, 22, 4, 10);
    ctx.fillRect(19, 25, 10, 3);
    ctx.fillStyle = '#5eead4';
    ctx.fillRect(22, 35, 4, 14);
    ctx.fillStyle = '#fef9c3';
    ctx.fillRect(23, 17, 2, 2);
    ctx.fillRect(23, 38, 2, 8);
  }

  // 27. Kiếm Trủng (Cluster of 5 Rusted Ancient Swords radiating Sword Qi, 56x56)
  const swordTombCluster = makeCanvas(56, 56);
  {
    const ctx = swordTombCluster.getContext('2d')!;
    ctx.fillStyle = 'rgba(0,0,0,0.28)';
    ctx.beginPath();
    ctx.ellipse(28, 48, 24, 7, 0, 0, Math.PI * 2);
    ctx.fill();
    const drawMiniSword = (cx: number, cy: number, h: number, tilt: number, bladeCol: string) => {
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(tilt);
      ctx.fillStyle = '#334155';
      ctx.fillRect(-3, -h, 6, h);
      ctx.fillStyle = bladeCol;
      ctx.fillRect(-2, -h + 1, 3, h - 2);
      ctx.fillStyle = '#92400e';
      ctx.fillRect(-7, -h + 7, 14, 3);
      ctx.fillStyle = '#78350f';
      ctx.fillRect(-2, -h - 6, 4, 7);
      ctx.restore();
    };
    drawMiniSword(12, 46, 28, -0.25, '#94a3b8');
    drawMiniSword(44, 46, 26, 0.28, '#94a3b8');
    drawMiniSword(20, 48, 34, -0.1, '#cbd5e1');
    drawMiniSword(36, 48, 32, 0.14, '#cbd5e1');
    drawMiniSword(28, 49, 40, 0.02, '#5eead4');
  }

  // 28. Cửa Hang Động Phủ (Glowing Cliff Immortal Cave Abode, 116x88)
  const caveAbode = makeCanvas(116, 88);
  {
    const ctx = caveAbode.getContext('2d')!;
    ctx.fillStyle = 'rgba(0,0,0,0.34)';
    ctx.fillRect(8, 76, 100, 10);
    // Craggy Mountain Cliff Face
    ctx.fillStyle = '#334155';
    ctx.fillRect(6, 26, 104, 54);
    ctx.fillRect(14, 12, 88, 20);
    ctx.fillRect(26, 4, 64, 12);
    ctx.fillStyle = '#475569';
    ctx.fillRect(12, 28, 92, 48);
    ctx.fillRect(20, 14, 76, 18);
    // Mossy stone overhang
    ctx.fillStyle = '#166534';
    ctx.fillRect(18, 12, 80, 6);
    ctx.fillStyle = '#22c55e';
    ctx.fillRect(24, 14, 68, 3);
    // Glowing Spirit Cave Archway
    ctx.fillStyle = '#090d16';
    ctx.beginPath();
    ctx.arc(58, 56, 22, Math.PI, 0);
    ctx.lineTo(80, 78);
    ctx.lineTo(36, 78);
    ctx.closePath();
    ctx.fill();
    // Luminous jade-gold inner cave aura
    ctx.fillStyle = '#0f766e';
    ctx.beginPath();
    ctx.arc(58, 58, 16, Math.PI, 0);
    ctx.lineTo(74, 78);
    ctx.lineTo(42, 78);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#5eead4';
    ctx.beginPath();
    ctx.arc(58, 62, 10, Math.PI, 0);
    ctx.lineTo(68, 78);
    ctx.lineTo(48, 78);
    ctx.closePath();
    ctx.fill();
    // Stone Plaque "Động Phủ" above entrance
    ctx.fillStyle = '#1c1917';
    ctx.fillRect(42, 24, 32, 10);
    ctx.strokeStyle = '#facc15';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(43, 25, 30, 8);
    ctx.fillStyle = '#fef08a';
    ctx.fillRect(48, 28, 20, 2);
  }

  // 29. Hỏa Thần Điện (Zone 3 Red-Gold Desert Temple, 168x136)
  const fireTemple = makeCanvas(168, 136);
  {
    const ctx = fireTemple.getContext('2d')!;
    ctx.fillStyle = 'rgba(0,0,0,0.38)';
    ctx.fillRect(10, 122, 148, 12);
    // Dark Obsidian Foundation & Lava Steps
    ctx.fillStyle = '#291d19';
    ctx.fillRect(12, 106, 144, 18);
    ctx.fillStyle = '#785a4c';
    ctx.fillRect(16, 102, 136, 7);
    ctx.fillStyle = '#ea580c';
    ctx.fillRect(64, 108, 40, 14);
    ctx.fillStyle = '#facc15';
    ctx.fillRect(68, 111, 32, 2);
    ctx.fillRect(68, 116, 32, 2);
    // Sandstone & Crimson Walls
    ctx.fillStyle = '#522018';
    ctx.fillRect(20, 58, 128, 46);
    ctx.fillStyle = '#7c2d12';
    ctx.fillRect(24, 62, 120, 38);
    // Fiery Inner Sanctuary Arch
    ctx.fillStyle = '#1c0b08';
    ctx.fillRect(64, 64, 40, 40);
    ctx.fillStyle = '#ef4444';
    ctx.fillRect(68, 68, 32, 36);
    ctx.fillStyle = '#fde047';
    ctx.fillRect(74, 74, 20, 30);
    // Golden Dragon Pillars
    for (const px of [18, 54, 108, 144]) {
      ctx.fillStyle = '#b45309';
      ctx.fillRect(px, 56, 6, 48);
      ctx.fillStyle = '#facc15';
      ctx.fillRect(px + 1, 58, 2, 44);
    }
    // Lower Curved Red-Gold Temple Roof
    ctx.fillStyle = '#7f1d1d';
    ctx.fillRect(6, 40, 156, 18);
    ctx.fillStyle = '#dc2626';
    ctx.fillRect(10, 38, 148, 12);
    ctx.fillStyle = '#f59e0b';
    for (let x = 14; x < 152; x += 8) ctx.fillRect(x, 40, 4, 8);
    ctx.fillStyle = '#fde047';
    ctx.fillRect(2, 36, 10, 5);
    ctx.fillRect(156, 36, 10, 5);
    // Upper Roof & Flame Orb Finial
    ctx.fillStyle = '#7f1d1d';
    ctx.fillRect(26, 14, 116, 16);
    ctx.fillStyle = '#ef4444';
    ctx.fillRect(32, 12, 104, 12);
    ctx.fillStyle = '#facc15';
    ctx.fillRect(22, 10, 8, 4);
    ctx.fillRect(138, 10, 8, 4);
    ctx.fillRect(36, 9, 96, 3);
    ctx.fillStyle = '#fb923c';
    ctx.fillRect(78, 2, 12, 8);
    ctx.fillStyle = '#fef9c3';
    ctx.fillRect(81, 3, 6, 5);
  }

  // 30. Cột Lửa Bập Bùng (Blazing Brazier Fire Pillar, 36x72)
  const firePillar = makeCanvas(36, 72);
  {
    const ctx = firePillar.getContext('2d')!;
    ctx.fillStyle = 'rgba(0,0,0,0.34)';
    ctx.beginPath();
    ctx.ellipse(18, 65, 14, 5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#292224';
    ctx.fillRect(5, 54, 26, 11);
    ctx.fillRect(9, 24, 18, 32);
    ctx.fillStyle = '#524247';
    ctx.fillRect(11, 26, 6, 28);
    ctx.fillStyle = '#b45309';
    ctx.fillRect(6, 20, 24, 6);
    // Blazing flame crown on top
    ctx.fillStyle = '#dc2626';
    ctx.fillRect(10, 8, 16, 13);
    ctx.fillStyle = '#f97316';
    ctx.fillRect(12, 4, 12, 15);
    ctx.fillStyle = '#fde047';
    ctx.fillRect(14, 7, 8, 10);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(16, 10, 4, 5);
  }

  // 31. Tàn Tích Cổ Thành Nửa Chìm Trong Cát (Half-Buried Desert Ruin, 76x54)
  const desertRuin = makeCanvas(76, 54);
  {
    const ctx = desertRuin.getContext('2d')!;
    ctx.fillStyle = 'rgba(67, 20, 7, 0.30)';
    ctx.fillRect(6, 44, 64, 8);
    // Weathered broken stone wall & tilted archway
    ctx.fillStyle = '#785038';
    ctx.fillRect(8, 22, 20, 24);
    ctx.fillRect(46, 14, 22, 32);
    ctx.fillRect(24, 18, 26, 8);
    ctx.fillStyle = '#a37152';
    ctx.fillRect(10, 24, 14, 16);
    ctx.fillRect(48, 16, 16, 22);
    ctx.fillRect(26, 19, 22, 5);
    // Drifted orange desert sand mound burying the base
    ctx.fillStyle = '#c96434';
    ctx.fillRect(4, 38, 68, 10);
    ctx.fillStyle = '#e07a44';
    ctx.fillRect(12, 40, 44, 5);
  }

  // 32. Xương Rồng Linh Khí (Qi-Infused Glowing Desert Cactus, 36x52)
  const qiCactus = makeCanvas(36, 52);
  {
    const ctx = qiCactus.getContext('2d')!;
    ctx.fillStyle = 'rgba(0,0,0,0.28)';
    ctx.beginPath();
    ctx.ellipse(18, 46, 12, 5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#14532d';
    ctx.fillRect(14, 10, 8, 36);
    ctx.fillRect(6, 20, 8, 5);
    ctx.fillRect(6, 14, 5, 10);
    ctx.fillRect(22, 24, 8, 5);
    ctx.fillRect(25, 16, 5, 12);
    ctx.fillStyle = '#22c55e';
    ctx.fillRect(16, 12, 4, 32);
    ctx.fillRect(7, 15, 2, 8);
    ctx.fillRect(26, 17, 2, 10);
    // Glowing golden Qi flower bloom on top
    ctx.fillStyle = '#f97316';
    ctx.fillRect(15, 6, 6, 4);
    ctx.fillStyle = '#fef08a';
    ctx.fillRect(16, 7, 4, 2);
  }

  // 33. Cây Khô Cháy Xém (Scorched Dead Desert Tree with Ember Glow, 52x68)
  const scorchedTree = makeCanvas(52, 68);
  {
    const ctx = scorchedTree.getContext('2d')!;
    ctx.fillStyle = 'rgba(0,0,0,0.30)';
    ctx.beginPath();
    ctx.ellipse(26, 61, 18, 6, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#271c19';
    ctx.fillRect(22, 26, 8, 34);
    ctx.fillRect(10, 18, 14, 5);
    ctx.fillRect(8, 10, 5, 10);
    ctx.fillRect(28, 22, 14, 5);
    ctx.fillRect(38, 12, 5, 12);
    ctx.fillRect(20, 8, 5, 18);
    ctx.fillStyle = '#44322d';
    ctx.fillRect(24, 28, 3, 30);
    // Smoldering glowing ember tips
    ctx.fillStyle = '#f97316';
    ctx.fillRect(9, 9, 3, 3);
    ctx.fillRect(39, 11, 3, 3);
    ctx.fillRect(21, 7, 3, 3);
  }

  // 34. Vạn Độc Môn · Nhà Sàn Đầm Lầy (Zone 4 Venom Sect Stilt Hall, 168x136)
  const venomHall = makeCanvas(168, 136);
  {
    const ctx = venomHall.getContext('2d')!;
    ctx.fillStyle = 'rgba(0,0,0,0.38)';
    ctx.fillRect(10, 122, 148, 12);
    // Wooden Stilt Foundation over marsh mud
    ctx.fillStyle = '#291f17';
    for (const sx of [18, 46, 114, 142]) {
      ctx.fillRect(sx, 102, 8, 24);
    }
    ctx.fillStyle = '#4a3828';
    ctx.fillRect(12, 98, 144, 10);
    ctx.fillStyle = '#6b523b';
    ctx.fillRect(62, 104, 44, 18);
    // Dark Purple-Timber Hall Walls
    ctx.fillStyle = '#1f1630';
    ctx.fillRect(20, 56, 128, 44);
    ctx.fillStyle = '#2e2147';
    ctx.fillRect(24, 60, 120, 36);
    // Eerie Glowing Emerald Entryway & Lattice Windows
    ctx.fillStyle = '#090d16';
    ctx.fillRect(64, 62, 40, 38);
    ctx.fillStyle = '#16a34a';
    ctx.fillRect(68, 66, 32, 34);
    ctx.fillStyle = '#a3e635';
    ctx.fillRect(74, 72, 20, 28);
    for (const wx of [30, 114]) {
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(wx, 68, 22, 16);
      ctx.fillStyle = '#4ade80';
      ctx.fillRect(wx + 2, 70, 18, 12);
    }
    // Lower Curved Deep Violet-Green Roof
    ctx.fillStyle = '#1a0f2e';
    ctx.fillRect(6, 40, 156, 18);
    ctx.fillStyle = '#4c1d95';
    ctx.fillRect(10, 38, 148, 12);
    ctx.fillStyle = '#22c55e';
    for (let x = 14; x < 152; x += 8) ctx.fillRect(x, 40, 4, 8);
    ctx.fillStyle = '#a3e635';
    ctx.fillRect(2, 36, 10, 5);
    ctx.fillRect(156, 36, 10, 5);
    // Upper Curved Pagoda Roof
    ctx.fillStyle = '#1a0f2e';
    ctx.fillRect(28, 14, 112, 16);
    ctx.fillStyle = '#5b21b6';
    ctx.fillRect(34, 12, 100, 12);
    ctx.fillStyle = '#4ade80';
    ctx.fillRect(24, 10, 8, 4);
    ctx.fillRect(136, 10, 8, 4);
    ctx.fillRect(80, 2, 8, 10);
    // Hanging Eerie Green Lanterns
    for (const lx of [42, 118]) {
      ctx.fillStyle = '#16a34a';
      ctx.fillRect(lx, 58, 8, 10);
      ctx.fillStyle = '#bef264';
      ctx.fillRect(lx + 2, 60, 4, 6);
    }
  }

  // 35. Nấm Khổng Lồ Phát Sáng (Giant Glowing Purple-Green Marsh Mushroom, 48x54)
  const glowingMushroom = makeCanvas(48, 54);
  {
    const ctx = glowingMushroom.getContext('2d')!;
    ctx.fillStyle = 'rgba(0,0,0,0.30)';
    ctx.beginPath();
    ctx.ellipse(24, 47, 17, 6, 0, 0, Math.PI * 2);
    ctx.fill();
    // Thick pale-green mushroom stalk
    ctx.fillStyle = '#a7f3d0';
    ctx.fillRect(19, 26, 10, 20);
    ctx.fillStyle = '#6ee7b7';
    ctx.fillRect(25, 26, 4, 20);
    // Giant glowing purple cap with neon-green spots
    ctx.fillStyle = '#4c1d95';
    ctx.beginPath();
    ctx.ellipse(24, 22, 20, 13, 0, Math.PI, 0);
    ctx.lineTo(44, 26);
    ctx.lineTo(4, 26);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#7e22ce';
    ctx.beginPath();
    ctx.ellipse(24, 21, 17, 10, 0, Math.PI, 0);
    ctx.fill();
    // Glowing spore spots
    ctx.fillStyle = '#a3e635';
    ctx.fillRect(12, 18, 4, 4);
    ctx.fillRect(22, 13, 5, 4);
    ctx.fillRect(32, 18, 4, 4);
    ctx.fillStyle = '#ecfccb';
    ctx.fillRect(23, 14, 2, 2);
  }

  // 36. Cây Liễu Rủ Đầm Lầy (Marsh Weeping Willow, 68x78)
  const weepingWillow = makeCanvas(68, 78);
  {
    const ctx = weepingWillow.getContext('2d')!;
    ctx.fillStyle = 'rgba(0,0,0,0.30)';
    ctx.beginPath();
    ctx.ellipse(34, 71, 24, 7, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#2d231a';
    ctx.fillRect(29, 34, 10, 36);
    ctx.fillStyle = '#4a3a2a';
    ctx.fillRect(31, 36, 4, 32);
    // Drooping willow canopy & long hanging emerald vines
    ctx.fillStyle = '#14532d';
    ctx.beginPath();
    ctx.ellipse(34, 24, 26, 16, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#166534';
    ctx.beginPath();
    ctx.ellipse(34, 20, 22, 12, 0, 0, Math.PI * 2);
    ctx.fill();
    for (let x = 12; x <= 54; x += 6) {
      const len = 24 + ((x * 7) % 14);
      ctx.fillStyle = '#15803d';
      ctx.fillRect(x, 26, 3, len);
      ctx.fillStyle = '#4ade80';
      ctx.fillRect(x, 28, 1, len - 4);
    }
  }

  // 37. Rễ Cây Chằng Chịt (Tangled Marsh Roots, 48x34)
  const marshRoots = makeCanvas(48, 34);
  {
    const ctx = marshRoots.getContext('2d')!;
    ctx.fillStyle = 'rgba(0,0,0,0.28)';
    ctx.beginPath();
    ctx.ellipse(24, 27, 20, 6, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#362619';
    ctx.fillRect(6, 16, 36, 8);
    ctx.fillRect(14, 8, 18, 12);
    ctx.fillRect(4, 22, 12, 5);
    ctx.fillRect(32, 22, 12, 5);
    ctx.fillStyle = '#573e29';
    ctx.fillRect(16, 10, 12, 6);
    ctx.fillStyle = '#22c55e';
    ctx.fillRect(12, 14, 8, 3);
    ctx.fillRect(28, 16, 6, 3);
  }

  // 38. Đèn Lồng Xanh Ma Mị (Eerie Green Venom Lantern, 24x44)
  const greenLantern = makeCanvas(24, 44);
  {
    const ctx = greenLantern.getContext('2d')!;
    ctx.fillStyle = 'rgba(0,0,0,0.28)';
    ctx.beginPath();
    ctx.ellipse(12, 40, 9, 4, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#2e2147';
    ctx.fillRect(6, 34, 12, 6);
    ctx.fillRect(9, 20, 6, 15);
    ctx.fillStyle = '#4c1d95';
    ctx.fillRect(4, 8, 16, 4);
    ctx.fillRect(7, 5, 10, 3);
    ctx.fillStyle = '#22c55e';
    ctx.fillRect(7, 12, 10, 8);
    ctx.fillStyle = '#bef264';
    ctx.fillRect(9, 14, 6, 4);
  }

  // ===== ZONE 5 PROPS: LÔI MINH SƠN MẠCH =====
  // 39. Lôi Thần Điện (Majestic Purple-Gold Thunder Temple, 176x146)
  const thunderTemple = makeCanvas(176, 146);
  {
    const ctx = thunderTemple.getContext('2d')!;
    ctx.fillStyle = 'rgba(0,0,0,0.34)';
    ctx.beginPath();
    ctx.ellipse(88, 134, 78, 16, 0, 0, Math.PI * 2);
    ctx.fill();
    // Elevated violet-stone plinth & stairs
    ctx.fillStyle = '#2d2645';
    ctx.fillRect(16, 106, 144, 28);
    ctx.fillStyle = '#473e69';
    ctx.fillRect(20, 102, 136, 8);
    ctx.fillStyle = '#62568c';
    ctx.fillRect(68, 114, 40, 20);
    // Main temple wall & gilded bronze pillars
    ctx.fillStyle = '#1e1930';
    ctx.fillRect(28, 62, 120, 44);
    ctx.fillStyle = '#31294f';
    ctx.fillRect(36, 66, 104, 36);
    for (const px of [32, 54, 116, 138]) {
      ctx.fillStyle = '#92400e';
      ctx.fillRect(px, 60, 7, 46);
      ctx.fillStyle = '#facc15';
      ctx.fillRect(px + 1, 62, 2, 42);
    }
    // Glowing thunder shrine doorway
    ctx.fillStyle = '#0f0b1c';
    ctx.fillRect(72, 74, 32, 32);
    ctx.fillStyle = '#8b5cf6';
    ctx.fillRect(76, 78, 24, 24);
    ctx.fillStyle = '#67e8f9';
    ctx.fillRect(84, 82, 8, 16);
    // Lower sweeping royal-purple roof with gold trim
    ctx.fillStyle = '#3b0764';
    ctx.fillRect(10, 46, 156, 18);
    ctx.fillStyle = '#581c87';
    ctx.fillRect(16, 40, 144, 10);
    ctx.fillStyle = '#facc15';
    ctx.fillRect(8, 61, 160, 3);
    ctx.fillRect(6, 48, 8, 5);
    ctx.fillRect(162, 48, 8, 5);
    // Upper tier roof + golden lightning finial orb
    ctx.fillStyle = '#4c1d95';
    ctx.fillRect(34, 22, 108, 18);
    ctx.fillStyle = '#6b21a8';
    ctx.fillRect(46, 15, 84, 10);
    ctx.fillStyle = '#facc15';
    ctx.fillRect(30, 38, 116, 3);
    ctx.fillRect(44, 13, 88, 3);
    // Plaque & crackling crown orb
    ctx.fillStyle = '#1e1b4b';
    ctx.fillRect(66, 51, 44, 10);
    ctx.fillStyle = '#fde047';
    ctx.fillRect(72, 54, 32, 4);
    ctx.fillStyle = '#38bdf8';
    ctx.fillRect(84, 4, 8, 9);
    ctx.fillStyle = '#e0f2fe';
    ctx.fillRect(86, 6, 4, 5);
  }

  // 40. Cột Dẫn Lôi (Tall Bronze/Stone Lightning Rod Pillar w/ Crackling Orb, 34x76)
  const lightningRod = makeCanvas(34, 76);
  {
    const ctx = lightningRod.getContext('2d')!;
    ctx.fillStyle = 'rgba(0,0,0,0.32)';
    ctx.beginPath();
    ctx.ellipse(17, 70, 12, 5, 0, 0, Math.PI * 2);
    ctx.fill();
    // Stone base
    ctx.fillStyle = '#2d2645';
    ctx.fillRect(7, 58, 20, 12);
    ctx.fillStyle = '#4c4270';
    ctx.fillRect(9, 55, 16, 5);
    // Tall bronze-stone shaft with glowing rune rings
    ctx.fillStyle = '#3b3358';
    ctx.fillRect(12, 20, 10, 36);
    ctx.fillStyle = '#a16207';
    ctx.fillRect(10, 26, 14, 3);
    ctx.fillRect(10, 42, 14, 3);
    ctx.fillStyle = '#facc15';
    ctx.fillRect(11, 26, 12, 1);
    ctx.fillRect(11, 42, 12, 1);
    ctx.fillStyle = '#a78bfa';
    ctx.fillRect(16, 31, 2, 9);
    // Prongs & crackling cyan-purple top orb (tip centered near y=11)
    ctx.fillStyle = '#ca8a04';
    ctx.fillRect(8, 14, 3, 9);
    ctx.fillRect(23, 14, 3, 9);
    ctx.fillStyle = '#7c3aed';
    ctx.beginPath();
    ctx.arc(17, 11, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#38bdf8';
    ctx.beginPath();
    ctx.arc(17, 11, 4.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(16, 9, 2, 3);
  }

  // 41. Cây Tử Lôi Mộc (Black-Trunk Purple-Glowing Thunder Tree, 58x74)
  const purpleThunderTree = makeCanvas(58, 74);
  {
    const ctx = purpleThunderTree.getContext('2d')!;
    ctx.fillStyle = 'rgba(0,0,0,0.32)';
    ctx.beginPath();
    ctx.ellipse(29, 68, 18, 6, 0, 0, Math.PI * 2);
    ctx.fill();
    // Charred jet-black gnarled trunk
    ctx.fillStyle = '#120f1c';
    ctx.fillRect(24, 36, 10, 32);
    ctx.fillRect(19, 60, 20, 7);
    ctx.fillStyle = '#272038';
    ctx.fillRect(26, 38, 3, 26);
    // Glowing violet-amethyst canopies
    ctx.fillStyle = '#3b0764';
    ctx.beginPath();
    ctx.ellipse(29, 28, 23, 15, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#6b21a8';
    ctx.beginPath();
    ctx.ellipse(24, 23, 15, 11, 0, 0, Math.PI * 2);
    ctx.ellipse(36, 25, 14, 10, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#a855f7';
    ctx.fillRect(16, 17, 8, 5);
    ctx.fillRect(30, 14, 9, 5);
    ctx.fillStyle = '#67e8f9';
    ctx.fillRect(18, 18, 3, 2);
    ctx.fillRect(34, 16, 3, 2);
    ctx.fillRect(27, 26, 3, 2);
  }

  // 42. Cụm Đá Từ Trường Lơ Lửng (Levitating Magnetic Boulders, 44x44)
  const magneticBoulder = makeCanvas(44, 44);
  {
    const ctx = magneticBoulder.getContext('2d')!;
    ctx.fillStyle = 'rgba(0,0,0,0.28)';
    ctx.beginPath();
    ctx.ellipse(22, 39, 14, 4.5, 0, 0, Math.PI * 2);
    ctx.fill();
    // Floating main faceted boulder
    ctx.fillStyle = '#231e38';
    ctx.fillRect(10, 12, 24, 18);
    ctx.fillStyle = '#3d355e';
    ctx.fillRect(12, 10, 20, 14);
    ctx.fillStyle = '#5c508a';
    ctx.fillRect(14, 11, 10, 5);
    // Glowing cyan-violet magnetic seam + tiny orbiting shard
    ctx.fillStyle = '#8b5cf6';
    ctx.fillRect(12, 20, 20, 2);
    ctx.fillStyle = '#67e8f9';
    ctx.fillRect(17, 19, 8, 2);
    ctx.fillStyle = '#4c4270';
    ctx.fillRect(3, 18, 5, 5);
    ctx.fillRect(36, 14, 5, 5);
    ctx.fillStyle = '#c4b5fd';
    ctx.fillRect(4, 19, 2, 2);
    ctx.fillRect(37, 15, 2, 2);
  }

  // ===== ZONE 6 PROPS: U MINH CỔ THÀNH =====
  // 43. U Minh Thành Môn (Ruined Ancient City Gate w/ Walkable Center Arch, 164x118)
  const ghostCityGate = makeCanvas(164, 118);
  {
    const ctx = ghostCityGate.getContext('2d')!;
    ctx.fillStyle = 'rgba(0,0,0,0.34)';
    ctx.fillRect(8, 106, 48, 10);
    ctx.fillRect(108, 106, 48, 10);
    // Massive dark weathered city towers left & right of open center archway
    ctx.fillStyle = '#1b2633';
    ctx.fillRect(10, 34, 44, 78);
    ctx.fillRect(110, 34, 44, 78);
    ctx.fillStyle = '#28384a';
    ctx.fillRect(14, 38, 36, 68);
    ctx.fillRect(114, 38, 36, 68);
    // Upper stone bridge & half-ruined battlements (chipped right side!)
    ctx.fillStyle = '#1e2c3b';
    ctx.fillRect(6, 18, 152, 26);
    ctx.fillStyle = '#33485c';
    ctx.fillRect(10, 22, 134, 16);
    // Broken crenelations
    ctx.fillStyle = '#243445';
    ctx.fillRect(10, 8, 18, 12);
    ctx.fillRect(38, 10, 18, 10);
    ctx.fillRect(68, 8, 22, 12);
    ctx.fillRect(104, 12, 16, 8);
    // Arch lintel & eerie jade plaque
    ctx.fillStyle = '#0f1722';
    ctx.fillRect(54, 40, 56, 8);
    ctx.fillStyle = '#115e59';
    ctx.fillRect(62, 24, 40, 12);
    ctx.fillStyle = '#5eead4';
    ctx.fillRect(68, 28, 28, 4);
    // Twin hanging cyan ghost-fire lanterns flanking archway
    for (const lx of [46, 110]) {
      ctx.fillStyle = '#0d9488';
      ctx.fillRect(lx, 56, 8, 12);
      ctx.fillStyle = '#99f6e4';
      ctx.fillRect(lx + 2, 58, 4, 8);
    }
  }

  // 44. Diêm La Cổ Điện (Black-Roof Emerald-Jade Trimmed Underworld Palace, 178x148)
  const yamaPalace = makeCanvas(178, 148);
  {
    const ctx = yamaPalace.getContext('2d')!;
    ctx.fillStyle = 'rgba(0,0,0,0.38)';
    ctx.beginPath();
    ctx.ellipse(89, 136, 80, 16, 0, 0, Math.PI * 2);
    ctx.fill();
    // Cold dark granite terrace & center steps
    ctx.fillStyle = '#17212c';
    ctx.fillRect(14, 108, 150, 28);
    ctx.fillStyle = '#273747';
    ctx.fillRect(18, 104, 142, 8);
    ctx.fillStyle = '#384e63';
    ctx.fillRect(68, 114, 42, 22);
    // Main obsidian-slate hall walls & dark pillars
    ctx.fillStyle = '#111922';
    ctx.fillRect(26, 62, 126, 46);
    ctx.fillStyle = '#1c2a38';
    ctx.fillRect(34, 66, 110, 38);
    for (const px of [30, 52, 118, 140]) {
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(px, 60, 8, 48);
      ctx.fillStyle = '#14b8a6';
      ctx.fillRect(px + 2, 64, 2, 40);
    }
    // Eerie glowing emerald-cyan underworld portal door
    ctx.fillStyle = '#070c12';
    ctx.fillRect(72, 74, 34, 34);
    ctx.fillStyle = '#0f766e';
    ctx.fillRect(77, 78, 24, 26);
    ctx.fillStyle = '#5eead4';
    ctx.fillRect(85, 84, 8, 16);
    // Lower obsidian curved roof with vivid emerald-jade trim
    ctx.fillStyle = '#0b1118';
    ctx.fillRect(8, 46, 162, 18);
    ctx.fillStyle = '#182430';
    ctx.fillRect(16, 40, 146, 10);
    ctx.fillStyle = '#10b981';
    ctx.fillRect(6, 61, 166, 3);
    ctx.fillStyle = '#5eead4';
    ctx.fillRect(4, 48, 8, 4);
    ctx.fillRect(166, 48, 8, 4);
    // Upper tier obsidian roof + jade finial
    ctx.fillStyle = '#0f1722';
    ctx.fillRect(34, 22, 110, 18);
    ctx.fillStyle = '#1f2e3d';
    ctx.fillRect(46, 15, 86, 10);
    ctx.fillStyle = '#10b981';
    ctx.fillRect(30, 38, 118, 3);
    ctx.fillRect(44, 13, 90, 3);
    // Jade underworld plaque
    ctx.fillStyle = '#091118';
    ctx.fillRect(66, 51, 46, 10);
    ctx.fillStyle = '#5eead4';
    ctx.fillRect(72, 54, 34, 4);
    ctx.fillStyle = '#2dd4bf';
    ctx.fillRect(85, 5, 8, 8);
  }

  // 45. Tượng Đá Sứt Mẻ (Chipped Ancient Underworld Stone Statue, 44x58)
  const brokenStatue = makeCanvas(44, 58);
  {
    const ctx = brokenStatue.getContext('2d')!;
    ctx.fillStyle = 'rgba(0,0,0,0.32)';
    ctx.beginPath();
    ctx.ellipse(22, 52, 15, 5, 0, 0, Math.PI * 2);
    ctx.fill();
    // Cracked pedestal
    ctx.fillStyle = '#1f2b38';
    ctx.fillRect(9, 42, 26, 11);
    ctx.fillStyle = '#334556';
    ctx.fillRect(11, 39, 22, 5);
    // Chipped torso & missing left shoulder
    ctx.fillStyle = '#2d3d4f';
    ctx.fillRect(14, 18, 16, 22);
    ctx.fillStyle = '#445a70';
    ctx.fillRect(18, 19, 10, 18);
    ctx.fillStyle = '#16202b';
    ctx.fillRect(14, 18, 5, 6); // chipped notch
    // Head & faint ghostly jade eye glint
    ctx.fillStyle = '#334556';
    ctx.fillRect(16, 8, 12, 10);
    ctx.fillStyle = '#2dd4bf';
    ctx.fillRect(19, 12, 2, 2);
    ctx.fillRect(24, 12, 2, 2);
    // Moss accents
    ctx.fillStyle = '#0f766e';
    ctx.fillRect(12, 44, 7, 3);
    ctx.fillRect(26, 30, 4, 4);
  }

  // 46. Đèn Lồng U Hỏa (Cold Blue-Cyan Ghost Fire Lantern, 24x46)
  const ghostLantern = makeCanvas(24, 46);
  {
    const ctx = ghostLantern.getContext('2d')!;
    ctx.fillStyle = 'rgba(0,0,0,0.30)';
    ctx.beginPath();
    ctx.ellipse(12, 42, 8, 3.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(7, 36, 10, 6);
    ctx.fillRect(10, 14, 4, 24);
    ctx.fillRect(10, 10, 10, 3);
    // Hanging cold blue-cyan soul lantern
    ctx.fillStyle = '#0f766e';
    ctx.fillRect(13, 14, 8, 12);
    ctx.fillStyle = '#38bdf8';
    ctx.fillRect(14, 16, 6, 8);
    ctx.fillStyle = '#e0f2fe';
    ctx.fillRect(16, 18, 2, 4);
  }

  // 47. Nhà Cổ Bỏ Hoang (Dilapidated Abandoned Ancient House, 104x88)
  const abandonedHouse = makeCanvas(104, 88);
  {
    const ctx = abandonedHouse.getContext('2d')!;
    ctx.fillStyle = 'rgba(0,0,0,0.34)';
    ctx.beginPath();
    ctx.ellipse(52, 80, 46, 10, 0, 0, Math.PI * 2);
    ctx.fill();
    // Weathered stone foundation & cracked timber walls
    ctx.fillStyle = '#1a232e';
    ctx.fillRect(14, 44, 76, 34);
    ctx.fillStyle = '#273444';
    ctx.fillRect(18, 46, 68, 28);
    // Dark boarded doorway & broken dark window
    ctx.fillStyle = '#0c121a';
    ctx.fillRect(42, 54, 18, 24);
    ctx.fillStyle = '#3b2f26';
    ctx.fillRect(40, 60, 22, 3);
    ctx.fillRect(41, 68, 20, 3);
    ctx.fillStyle = '#0c121a';
    ctx.fillRect(22, 54, 12, 10);
    ctx.fillRect(70, 54, 12, 10);
    // Slanted dark tiled roof with missing corner tiles
    ctx.fillStyle = '#111922';
    ctx.fillRect(6, 26, 92, 20);
    ctx.fillStyle = '#1e2c3b';
    ctx.fillRect(14, 18, 72, 14);
    ctx.fillStyle = '#0d9488';
    ctx.globalAlpha = 0.45;
    ctx.fillRect(10, 43, 84, 2);
    ctx.globalAlpha = 1;
    // Ruined gap notch on top-right roof
    ctx.clearRect(76, 16, 12, 8);
  }

  // 48. Thảm Hoa Bỉ Ngạn Đỏ Rực (Vivid Crimson Spider Lily Carpet, 46x30)
  const spiderLilyPatch = makeCanvas(46, 30);
  {
    const ctx = spiderLilyPatch.getContext('2d')!;
    ctx.fillStyle = 'rgba(15, 23, 42, 0.24)';
    ctx.beginPath();
    ctx.ellipse(23, 21, 20, 8, 0, 0, Math.PI * 2);
    ctx.fill();
    const blooms: Array<[number, number]> = [
      [10, 16],
      [18, 12],
      [27, 15],
      [35, 13],
      [15, 21],
      [25, 22],
      [34, 20],
    ];
    for (const [bx, by] of blooms) {
      ctx.fillStyle = '#064e3b';
      ctx.fillRect(bx, by + 2, 2, 5);
      // Spider lily splayed crimson petals
      ctx.fillStyle = '#dc2626';
      ctx.fillRect(bx - 3, by - 1, 8, 3);
      ctx.fillRect(bx - 1, by - 3, 4, 6);
      ctx.fillStyle = '#f87171';
      ctx.fillRect(bx - 2, by - 2, 2, 2);
      ctx.fillRect(bx + 2, by - 2, 2, 2);
      ctx.fillStyle = '#fef08a';
      ctx.fillRect(bx, by - 1, 2, 2);
    }
  }

  return {
    bamboo_cluster: bamboo,
    spirit_pine: pine,
    peach_tree: peachTree,
    spirit_herb: spiritHerb,
    wildflower_bush: wildflowerBush,
    stone_lantern: lantern,
    ancient_pillar: pillar,
    broken_sword: brokenSword,
    qi_fountain: fountain,
    rock_cluster: rock,
    mountain_gate: mountainGate,
    grand_hall: grandHall,
    pavilion_alchemy: pavilionAlchemy,
    pavilion_library: pavilionLibrary,
    pagoda_library_3f: pagodaLibrary3f,
    alchemy_cauldron: alchemyCauldron,
    forge_hall: forgeHall,
    forge_furnace: forgeFurnace,
    weapon_rack: weaponRack,
    market_stall: marketStall,
    dps_stele: dpsStele,
    sword_tomb_cluster: swordTombCluster,
    cave_abode: caveAbode,
    cottage_a: cottageA,
    cottage_b: cottageB,
    lakeside_pavilion: lakesidePavilion,
    plaza_wall_h: plazaWallH,
    plaza_wall_v: plazaWallV,
    lotus_pond: lotusPond,
    sword_statue: swordStatue,
    spirit_ship: spiritShip,
    ice_palace: icePalace,
    snow_tent: snowTent,
    frozen_gate: frozenGate,
    snow_lotus: snowLotus,
    ice_crystal_large: iceCrystalLarge,
    ice_crystal_small: iceCrystalSmall,
    snow_pine: snowPine,
    ice_pillar: icePillar,
    frost_lantern: frostLantern,
    fire_temple: fireTemple,
    fire_pillar: firePillar,
    desert_ruin: desertRuin,
    qi_cactus: qiCactus,
    scorched_tree: scorchedTree,
    venom_hall: venomHall,
    glowing_mushroom: glowingMushroom,
    weeping_willow: weepingWillow,
    marsh_roots: marshRoots,
    green_lantern: greenLantern,
    thunder_temple: thunderTemple,
    lightning_rod: lightningRod,
    purple_thunder_tree: purpleThunderTree,
    magnetic_boulder: magneticBoulder,
    ghost_city_gate: ghostCityGate,
    yama_palace: yamaPalace,
    broken_statue: brokenStatue,
    ghost_lantern: ghostLantern,
    abandoned_house: abandonedHouse,
    spider_lily_patch: spiderLilyPatch,
  };
}

function createSwordSprites(): { flyingSword: HTMLCanvasElement; giantSword: HTMLCanvasElement } {
  const flying = makeCanvas(12, 24);
  {
    const ctx = flying.getContext('2d')!;
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(4, 0, 4, 16);
    ctx.fillStyle = '#5eead4';
    ctx.fillRect(5, 1, 2, 14);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(5, 2, 1, 11);
    ctx.fillStyle = '#facc15';
    ctx.fillRect(2, 15, 8, 3);
    ctx.fillStyle = '#b45309';
    ctx.fillRect(5, 18, 2, 5);
  }

  const giant = makeCanvas(24, 52);
  {
    const ctx = giant.getContext('2d')!;
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(8, 0, 8, 38);
    ctx.fillStyle = '#38bdf8';
    ctx.fillRect(9, 2, 6, 34);
    ctx.fillStyle = '#e0f2fe';
    ctx.fillRect(11, 4, 2, 30);
    ctx.fillStyle = '#facc15';
    ctx.fillRect(3, 35, 18, 5);
    ctx.fillStyle = '#92400e';
    ctx.fillRect(10, 40, 4, 10);
  }

  return { flyingSword: flying, giantSword: giant };
}

let cachedBank: TopDownSpriteBank | null = null;

export function getTopDownSpriteBank(): TopDownSpriteBank {
  if (cachedBank) return cachedBank;

  const {
    tiles,
    waterAlt,
    cloudWaterAlt,
    lavaAlt,
    poisonWaterAlt,
    thunderCrackAlt,
    vongXuyenAlt,
    decals,
  } = createPixelTiles();
  const props = createWorldProps();
  const { flyingSword, giantSword } = createSwordSprites();

  const cultivators: Record<RobeTheme, CharacterSpriteSet> = {
    jade: buildCharacterSet('jade'),
    crimson: buildCharacterSet('crimson'),
    azure: buildCharacterSet('azure'),
    violet: buildCharacterSet('violet'),
    emerald: buildCharacterSet('emerald'),
    amber: buildCharacterSet('amber'),
  };

  const elderPal: Record<string, string> = {
    K: '#0b0f1a',
    G: '#facc15',
    W: '#f8fafc',
    S: '#fde1c6',
    E: '#111827',
    R: '#e0f2fe',
    D: '#7dd3fc',
    B: '#0369a1',
    P: '#334155',
  };
  const sectMasterPal: Record<string, string> = {
    K: '#0b0f1a',
    G: '#fde047',
    W: '#f8fafc',
    S: '#fde1c6',
    E: '#111827',
    R: '#ede9fe',
    D: '#a855f7',
    B: '#d97706',
    P: '#2e1065',
  };
  const merchantPal: Record<string, string> = {
    K: '#0b0f1a',
    G: '#fde047',
    W: '#1f1629',
    S: '#fde1c6',
    E: '#111827',
    R: '#d1fae5',
    D: '#10b981',
    B: '#f59e0b',
    P: '#475569',
  };
  const boatmanPal: Record<string, string> = {
    K: '#0b0f1a',
    Y: '#eab308',
    D: '#a16207',
    S: '#fde1c6',
    E: '#111827',
    B: '#1d4ed8',
    G: '#5eead4',
    P: '#1e293b',
  };

  const npcs: Record<NpcRole, [BakedSprite, BakedSprite]> = {
    elder: [bakeGrid(ELDER_GRID_0, elderPal), bakeGrid(ELDER_GRID_1, elderPal)],
    sect_master: [bakeGrid(ELDER_GRID_0, sectMasterPal), bakeGrid(ELDER_GRID_1, sectMasterPal)],
    merchant: [bakeGrid(CULTIVATOR_DOWN_IDLE_0, merchantPal), bakeGrid(CULTIVATOR_DOWN_IDLE_1, merchantPal)],
    boatman: [bakeGrid(BOATMAN_GRID_0, boatmanPal), bakeGrid(BOATMAN_GRID_1, boatmanPal)],
  };

  const enemies: Record<EnemyKind, [BakedSprite, BakedSprite]> = {
    fox_spirit: [
      bakeGrid(FOX_SPIRIT_0, { K: '#18101c', F: '#fb923c', P: '#fda4af', W: '#fff7ed' }),
      bakeGrid(FOX_SPIRIT_1, { K: '#18101c', F: '#fb923c', P: '#fda4af', W: '#fff7ed' }),
    ],
    wolf_fiend: [
      bakeGrid(WOLF_FIEND_0, { K: '#090d16', D: '#334155', R: '#ef4444', W: '#f8fafc', G: '#94a3b8' }),
      bakeGrid(WOLF_FIEND_1, { K: '#090d16', D: '#334155', R: '#ef4444', W: '#f8fafc', G: '#94a3b8' }),
    ],
    blossom_demon: [
      bakeGrid(BLOSSOM_DEMON_0, { K: '#140c1c', P: '#e879f9', W: '#fdf4ff', Y: '#facc15', G: '#16a34a' }),
      bakeGrid(BLOSSOM_DEMON_1, { K: '#140c1c', P: '#e879f9', W: '#fdf4ff', Y: '#facc15', G: '#16a34a' }),
    ],
    bamboo_mage: [
      bakeGrid(BAMBOO_MAGE_0, {
        K: '#091512',
        G: '#10b981',
        D: '#065f46',
        Y: '#fde047',
        E: '#5eead4',
        W: '#ecfdf5',
        C: '#34d399',
      }),
      bakeGrid(BAMBOO_MAGE_1, {
        K: '#091512',
        G: '#10b981',
        D: '#065f46',
        Y: '#fde047',
        E: '#5eead4',
        W: '#ecfdf5',
        C: '#34d399',
      }),
    ],
    sword_golem: [
      bakeGrid(SWORD_GOLEM_0, { K: '#0b0f19', A: '#64748b', C: '#38bdf8', G: '#facc15' }),
      bakeGrid(SWORD_GOLEM_1, { K: '#0b0f19', A: '#64748b', C: '#38bdf8', G: '#facc15' }),
    ],
    world_boss: [
      bakeGrid(WORLD_BOSS_0, { K: '#09040a', R: '#dc2626', D: '#7f1d1d', G: '#facc15', W: '#fef9c3' }, 3),
      bakeGrid(WORLD_BOSS_1, { K: '#09040a', R: '#dc2626', D: '#7f1d1d', G: '#facc15', W: '#fef9c3' }, 3),
    ],
    ice_wolf: [
      bakeGrid(WOLF_FIEND_0, { K: '#0f172a', D: '#60a5fa', R: '#38bdf8', W: '#f0f9ff', G: '#bae6fd' }),
      bakeGrid(WOLF_FIEND_1, { K: '#0f172a', D: '#60a5fa', R: '#38bdf8', W: '#f0f9ff', G: '#bae6fd' }),
    ],
    snow_sprite: [
      bakeGrid(SNOW_SPRITE_0, { K: '#0b1e36', W: '#f8fafc', C: '#7dd3fc', B: '#0284c7' }),
      bakeGrid(SNOW_SPRITE_1, { K: '#0b1e36', W: '#f8fafc', C: '#7dd3fc', B: '#0284c7' }),
    ],
    ice_golem: [
      bakeGrid(SWORD_GOLEM_0, { K: '#0c1c30', A: '#38bdf8', C: '#e0f2fe', G: '#93c5fd' }),
      bakeGrid(SWORD_GOLEM_1, { K: '#0c1c30', A: '#38bdf8', C: '#e0f2fe', G: '#93c5fd' }),
    ],
    ice_phoenix_boss: [
      bakeGrid(ICE_PHOENIX_0, { K: '#0c1a2e', B: '#0284c7', C: '#7dd3fc', W: '#f0f9ff', G: '#fde047' }, 3),
      bakeGrid(ICE_PHOENIX_1, { K: '#0c1a2e', B: '#0284c7', C: '#7dd3fc', W: '#f0f9ff', G: '#fde047' }, 3),
    ],
    fire_lion: [
      bakeGrid(FIRE_LION_0, { K: '#1c0a06', F: '#ea580c', O: '#f97316', Y: '#fde047', W: '#fff7ed', R: '#dc2626' }),
      bakeGrid(FIRE_LION_1, { K: '#1c0a06', F: '#ea580c', O: '#f97316', Y: '#fde047', W: '#fff7ed', R: '#dc2626' }),
    ],
    lava_mage: [
      bakeGrid(LAVA_MAGE_0, { K: '#180807', R: '#dc2626', D: '#7f1d1d', O: '#f97316', Y: '#fde047', W: '#fffbeb', F: '#fb923c' }),
      bakeGrid(LAVA_MAGE_1, { K: '#180807', R: '#dc2626', D: '#7f1d1d', O: '#f97316', Y: '#fde047', W: '#fffbeb', F: '#fb923c' }),
    ],
    fire_qilin_boss: [
      bakeGrid(FIRE_QILIN_0, { K: '#140605', R: '#dc2626', D: '#7f1d1d', F: '#f97316', O: '#fb923c', Y: '#fde047', W: '#fffbeb' }, 3),
      bakeGrid(FIRE_QILIN_1, { K: '#140605', R: '#dc2626', D: '#7f1d1d', F: '#f97316', O: '#fb923c', Y: '#fde047', W: '#fffbeb' }, 3),
    ],
    venom_spider: [
      bakeGrid(VENOM_SPIDER_0, { K: '#0b0814', D: '#3b0764', P: '#7e22ce', G: '#22c55e', L: '#a3e635' }),
      bakeGrid(VENOM_SPIDER_1, { K: '#0b0814', D: '#3b0764', P: '#7e22ce', G: '#22c55e', L: '#a3e635' }),
    ],
    carnivore_flower: [
      bakeGrid(CARNIVORE_FLOWER_0, { K: '#0a140d', P: '#9333ea', G: '#16a34a', D: '#14532d', W: '#fefce8', L: '#a3e635' }),
      bakeGrid(CARNIVORE_FLOWER_1, { K: '#0a140d', P: '#9333ea', G: '#16a34a', D: '#14532d', W: '#fefce8', L: '#a3e635' }),
    ],
    poison_serpent_boss: [
      bakeGrid(POISON_SERPENT_0, { K: '#070f0a', G: '#16a34a', D: '#14532d', P: '#7e22ce', L: '#a3e635', Y: '#fde047', W: '#f7fee7' }, 3),
      bakeGrid(POISON_SERPENT_1, { K: '#070f0a', G: '#16a34a', D: '#14532d', P: '#7e22ce', L: '#a3e635', Y: '#fde047', W: '#f7fee7' }, 3),
    ],
    thunder_ape: [
      bakeGrid(THUNDER_APE_0, { K: '#110d1f', P: '#6d28d9', D: '#3b2c63', C: '#38bdf8', Y: '#fde047', W: '#f0f9ff' }),
      bakeGrid(THUNDER_APE_1, { K: '#110d1f', P: '#6d28d9', D: '#3b2c63', C: '#38bdf8', Y: '#fde047', W: '#f0f9ff' }),
    ],
    thunder_golem: [
      bakeGrid(THUNDER_GOLEM_0, { K: '#0e0b1a', B: '#4c4270', P: '#7c3aed', C: '#38bdf8', Y: '#fde047', W: '#f8fafc', G: '#f59e0b' }),
      bakeGrid(THUNDER_GOLEM_1, { K: '#0e0b1a', B: '#4c4270', P: '#7c3aed', C: '#38bdf8', Y: '#fde047', W: '#f8fafc', G: '#f59e0b' }),
    ],
    thunder_emperor_boss: [
      bakeGrid(THUNDER_EMPEROR_0, { K: '#0b0718', P: '#7c3aed', D: '#3b0764', C: '#38bdf8', G: '#facc15', Y: '#fef08a', W: '#ffffff' }, 3),
      bakeGrid(THUNDER_EMPEROR_1, { K: '#0b0718', P: '#7c3aed', D: '#3b0764', C: '#38bdf8', G: '#facc15', Y: '#fef08a', W: '#ffffff' }, 3),
    ],
    ghost_swordsman: [
      bakeGrid(GHOST_SWORDSMAN_0, { K: '#091018', D: '#1e293b', T: '#0f766e', G: '#2dd4bf', C: '#67e8f9', W: '#ecfeff' }),
      bakeGrid(GHOST_SWORDSMAN_1, { K: '#091018', D: '#1e293b', T: '#0f766e', G: '#2dd4bf', C: '#67e8f9', W: '#ecfeff' }),
    ],
    ghost_mage: [
      bakeGrid(GHOST_MAGE_0, { K: '#081018', D: '#1b2838', T: '#115e59', G: '#14b8a6', C: '#38bdf8', W: '#f0fdfa' }),
      bakeGrid(GHOST_MAGE_1, { K: '#081018', D: '#1b2838', T: '#115e59', G: '#14b8a6', C: '#38bdf8', W: '#f0fdfa' }),
    ],
    ghost_king_boss: [
      bakeGrid(GHOST_KING_0, { K: '#060c12', D: '#16222e', T: '#0f766e', G: '#10b981', C: '#5eead4', W: '#f0fdfa' }, 3),
      bakeGrid(GHOST_KING_1, { K: '#060c12', D: '#16222e', T: '#0f766e', G: '#10b981', C: '#5eead4', W: '#f0fdfa' }, 3),
    ],
  };

  cachedBank = {
    tiles,
    waterAlt,
    cloudWaterAlt,
    lavaAlt,
    poisonWaterAlt,
    thunderCrackAlt,
    vongXuyenAlt,
    decals,
    props,
    cultivators,
    npcs,
    enemies,
    flyingSword,
    giantSword,
  };
  return cachedBank;
}

export function pickCharacterSprite(
  set: CharacterSpriteSet,
  facing: Direction4,
  animState: RemotePlayerState['animState'],
  animClock: number
): { sprite: BakedSprite; flipX: boolean } {
  if (animState === 'meditate' || animState === 'tribulation') {
    return { sprite: set.meditate, flipX: false };
  }
  const dirGroup = facing === 'up' ? set.up : facing === 'down' ? set.down : set.side;
  const flipX = facing === 'left';
  if (animState === 'attack' || animState === 'skill') {
    return { sprite: dirGroup.attack, flipX };
  }
  if (animState === 'run' || animState === 'dash') {
    const idx = Math.floor(animClock * 8) % 2;
    return { sprite: dirGroup.run[idx], flipX };
  }
  const idx = Math.floor(animClock * 2.4) % 2;
  return { sprite: dirGroup.idle[idx], flipX };
}
