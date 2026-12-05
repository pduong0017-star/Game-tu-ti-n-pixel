import type { FormationMode, PetKind, SectId, Vec2 } from './types';

// ============================================================================
// 1. CONSTANTS & PURE RULES FOR THE 5 CULTIVATION SYSTEMS
// ============================================================================

export const FORMATION_DURATION = 7.0;
export const FORMATION_COOLDOWN = 12.0;
export const FORMATION_MP_COST = 22;
export const FORMATION_RADIUS = 135;
export const FORMATION_DETECT_RANGE = 220;

export const TALISMAN_COOLDOWN = 9.0;
export const TALISMAN_MP_COST = 18;
export const TALISMAN_ROOT_DURATION = 2.0;
export const TALISMAN_BOSS_SLOW_DURATION = 2.5;
export const GOLDEN_BELL_DURATION = 4.0;
export const GOLDEN_BELL_DAMAGE_REDUCTION = 0.4;

export const FLYING_SPEED_MULT = 1.8;
export const FLYING_TARGET_HEIGHT = 25;

export const PET_ATTACK_INTERVAL = 2.5;
export const PET_CHARGE_DURATION = 0.42;
export const PET_LOOT_SCAN_RANGE = 270;
export const PET_COMBAT_RANGE = 280;

export interface PetConfig {
  id: PetKind;
  name: string;
  title: string;
  primaryColor: string;
  secondaryColor: string;
  orbColor: string;
  orbName: string;
  description: string;
}

export const PET_CONFIGS: Record<PetKind, PetConfig> = {
  azure_dragon: {
    id: 'azure_dragon',
    name: 'Tiểu Thanh Long',
    title: 'Thủy Long Linh Thú',
    primaryColor: '#2dd4bf',
    secondaryColor: '#facc15',
    orbColor: '#38bdf8',
    orbName: 'Thanh Long Thủy Cầu',
    description: 'Tự nhặt Linh Thạch & Tu Vi, phun Thủy Cầu hỗ trợ chiến đấu và hộ pháp khi Tọa Thiền.',
  },
  nine_tail_fox: {
    id: 'nine_tail_fox',
    name: 'Cửu Vĩ Linh Hồ',
    title: 'Hồ Tiên Linh Thú',
    primaryColor: '#fdf2f8',
    secondaryColor: '#fb7185',
    orbColor: '#fb923c',
    orbName: 'Linh Hỏa Cầu',
    description: 'Linh hoạt nhặt bảo vật, tụ Linh Hỏa Cầu tấn công yêu thú và cuộn tròn bảo vệ chủ nhân.',
  },
};

export interface DharmaConfig {
  sectId: SectId;
  name: string;
  primaryColor: string;
  secondaryColor: string;
  coreColor: string;
  attackBonusMult: number;
  attackReachBonus: number;
}

export const DHARMA_CONFIGS: Record<SectId, DharmaConfig> = {
  sword: {
    sectId: 'sword',
    name: 'Thanh Liên Kiếm Tiên Pháp Tướng',
    primaryColor: '#2dd4bf',
    secondaryColor: '#facc15',
    coreColor: '#ccfbf1',
    attackBonusMult: 1.45,
    attackReachBonus: 90,
  },
  thunder: {
    sectId: 'thunder',
    name: 'Cửu Tiêu Lôi Thần Pháp Tướng',
    primaryColor: '#a855f7',
    secondaryColor: '#facc15',
    coreColor: '#f3e8ff',
    attackBonusMult: 1.45,
    attackReachBonus: 80,
  },
  blade: {
    sectId: 'blade',
    name: 'Huyết Ma Cổ Thần Pháp Tướng',
    primaryColor: '#ef4444',
    secondaryColor: '#fb923c',
    coreColor: '#fef08a',
    attackBonusMult: 1.48,
    attackReachBonus: 85,
  },
};

export function getDharmaConfig(sectId: SectId): DharmaConfig {
  return DHARMA_CONFIGS[sectId] ?? DHARMA_CONFIGS.sword;
}

export function getPetConfig(petKind: PetKind): PetConfig {
  return PET_CONFIGS[petKind] ?? PET_CONFIGS.azure_dragon;
}

/**
 * Pure rule: determines whether planting a Bagua Formation becomes
 * Tụ Linh Trận (safe / peaceful) or Tru Tiên Trấn Yêu Trận (hostiles nearby).
 */
export function determineFormationMode(
  isSafeZone: boolean,
  hasHostilesNearby: boolean
): FormationMode {
  if (isSafeZone || !hasHostilesNearby) return 'tu_linh';
  return 'tru_tien';
}

/**
 * Pure rule: computes Heavenly Tribulation strike count (3 to 5 strikes) by current realm level.
 */
export function getTribulationStrikeCount(currentRealmLevel: number): number {
  if (currentRealmLevel <= 0) return 3; // Luyện Khí -> Trúc Cơ
  if (currentRealmLevel === 1) return 4; // Trúc Cơ -> Kim Đan
  return 5; // Kim Đan -> Nguyên Anh -> Hóa Thần
}

/**
 * Pure rule: applies Golden Bell Talisman damage mitigation cleanly.
 */
export function applyGoldenBellMitigation(rawDamage: number, bellActive: boolean): number {
  if (!bellActive || rawDamage <= 0) return Math.max(0, Math.round(rawDamage));
  return Math.max(1, Math.round(rawDamage * (1 - GOLDEN_BELL_DAMAGE_REDUCTION)));
}

/**
 * Pure rule: checks whether a prop kind is low enough to be glided over during Ngự Kiếm Phi Hành.
 */
export function isLowObstacleForFlight(propKind: string): boolean {
  return (
    propKind === 'lotus_pond' ||
    propKind === 'spirit_herb' ||
    propKind === 'wildflower_bush' ||
    propKind === 'rock_cluster' ||
    propKind === 'stone_lantern' ||
    propKind === 'frost_lantern' ||
    propKind === 'green_lantern' ||
    propKind === 'broken_sword' ||
    propKind === 'sword_tomb_cluster' ||
    propKind === 'snow_lotus' ||
    propKind === 'ice_crystal_small' ||
    propKind === 'qi_cactus' ||
    propKind === 'marsh_roots' ||
    propKind === 'glowing_mushroom' ||
    propKind === 'weapon_rack' ||
    propKind === 'magnetic_boulder' ||
    propKind === 'broken_statue' ||
    propKind === 'ghost_lantern' ||
    propKind === 'spider_lily_patch'
  );
}

// ============================================================================
// 2. ACTIVE STATE STRUCTURES
// ============================================================================

export interface ActiveFormation {
  x: number;
  y: number;
  radius: number;
  mode: FormationMode;
  duration: number;
  maxDuration: number;
  tickTimer: number;
  particleTick: number;
  flagCorners: Vec2[];
}

export interface CompanionPetState {
  kind: PetKind;
  x: number;
  y: number;
  vx: number;
  vy: number;
  facingLeft: boolean;
  bobPhase: number;
  mode: 'follow' | 'loot' | 'combat' | 'meditate';
  attackCooldown: number;
  chargeTimer: number;
  targetDropId: number | null;
  targetEnemyId: string | null;
  orbitAngle: number;
}

export interface FlightTrailNode {
  x: number;
  y: number;
  life: number;
  maxLife: number;
}

export interface GroundCrack {
  x: number;
  y: number;
  life: number;
  maxLife: number;
  seed: number;
  radius: number;
}

export function createCompanionPet(kind: PetKind, x: number, y: number): CompanionPetState {
  return {
    kind,
    x: x - 34,
    y: y - 10,
    vx: 0,
    vy: 0,
    facingLeft: false,
    bobPhase: 0,
    mode: 'follow',
    attackCooldown: 1.4,
    chargeTimer: 0,
    targetDropId: null,
    targetEnemyId: null,
    orbitAngle: 0,
  };
}

export function createActiveFormation(
  x: number,
  y: number,
  mode: FormationMode
): ActiveFormation {
  const rx = FORMATION_RADIUS * 0.78;
  const ry = FORMATION_RADIUS * 0.56;
  return {
    x,
    y,
    radius: FORMATION_RADIUS,
    mode,
    duration: FORMATION_DURATION,
    maxDuration: FORMATION_DURATION,
    tickTimer: mode === 'tru_tien' ? 0.35 : 0.25,
    particleTick: 0.05,
    flagCorners: [
      { x: x - rx, y: y - ry },
      { x: x + rx, y: y - ry },
      { x: x + rx, y: y + ry },
      { x: x - rx, y: y + ry },
    ],
  };
}

// ============================================================================
// 3. CANVAS 2D CRISP GEOMETRIC / HD-PIXEL RENDERERS (ZERO shadowBlur!)
// ============================================================================

/**
 * 1. DHARMA AVATAR (PHÁP TƯỚNG THIÊN ĐỊA)
 * Towering luminous semi-transparent immortal deity behind the cultivator,
 * synced to basic attack swings!
 */
export function drawDharmaAvatar(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  sectId: SectId,
  time: number,
  alpha: number,
  aimAngle: number,
  swingProgress: number, // 0 when idle, 0..1 when attacking
  swingStep: 0 | 1 | 2
): void {
  if (alpha <= 0.02) return;
  const cfg = getDharmaConfig(sectId);
  const hover = Math.sin(time * 2.8) * 4.5;
  const ax = Math.round(x);
  const ay = Math.round(y - 26 + hover);
  const isSwinging = swingProgress > 0 && swingProgress < 1;
  const swingEase = isSwinging ? 1 - Math.pow(1 - swingProgress, 3) : 0;

  ctx.save();
  ctx.translate(ax, ay);
  ctx.globalCompositeOperation = 'lighter';

  // Soft outer ethereal aura halo (radial gradient, zero shadowBlur!)
  const auraGrad = ctx.createRadialGradient(0, -48, 12, 0, -48, 86);
  auraGrad.addColorStop(0, cfg.primaryColor);
  auraGrad.addColorStop(0.55, cfg.secondaryColor);
  auraGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.globalAlpha = alpha * 0.26;
  ctx.fillStyle = auraGrad;
  ctx.beginPath();
  ctx.arc(0, -48, 86, 0, Math.PI * 2);
  ctx.fill();

  // Back sacred regalia specific to each sect!
  if (sectId === 'sword') {
    // Thanh Liên Kiếm Tiên: Rotating Sacred Lotus Halo behind head + radiating jade sword petals
    ctx.save();
    ctx.translate(0, -68);
    ctx.rotate(time * 0.65);
    ctx.globalAlpha = alpha * 0.62;
    ctx.strokeStyle = cfg.secondaryColor;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, 0, 34, 0, Math.PI * 2);
    ctx.stroke();

    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      ctx.save();
      ctx.rotate(a);
      ctx.fillStyle = i % 2 === 0 ? '#2dd4bf' : '#fef08a';
      ctx.globalAlpha = alpha * 0.45;
      ctx.beginPath();
      ctx.moveTo(0, -24);
      ctx.lineTo(-5, -36);
      ctx.lineTo(0, -46);
      ctx.lineTo(5, -36);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }
    ctx.restore();
  } else if (sectId === 'thunder') {
    // Cửu Tiêu Lôi Thần: Spinning Wheel of 6 Thunder Drums (Vòng Trống Lôi)!
    ctx.save();
    ctx.translate(0, -56);
    ctx.rotate(time * 1.15);
    ctx.globalAlpha = alpha * 0.68;
    ctx.strokeStyle = '#c084fc';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.arc(0, 0, 44, 0, Math.PI * 2);
    ctx.stroke();

    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      const dx = Math.cos(a) * 44;
      const dy = Math.sin(a) * 44;
      ctx.fillStyle = '#7c3aed';
      ctx.globalAlpha = alpha * 0.65;
      ctx.beginPath();
      ctx.arc(dx, dy, 8.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#facc15';
      ctx.lineWidth = 1.6;
      ctx.stroke();
      // Thunder rune inner dot
      ctx.fillStyle = '#fef08a';
      ctx.fillRect(dx - 2, dy - 2, 4, 4);
    }
    ctx.restore();
  } else {
    // Huyết Ma Cổ Thần: Blazing Flame Crown & Horned Demonic Halo!
    ctx.save();
    ctx.translate(0, -64);
    ctx.globalAlpha = alpha * 0.65;
    ctx.strokeStyle = '#ef4444';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.arc(0, 0, 38, Math.PI * 0.85, Math.PI * 2.15);
    ctx.stroke();

    for (let i = 0; i < 7; i++) {
      const a = -Math.PI + (i / 6) * Math.PI;
      const flicker = Math.sin(time * 12 + i * 1.7) * 5;
      ctx.fillStyle = i % 2 === 0 ? '#ef4444' : '#fb923c';
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * 32, Math.sin(a) * 32);
      ctx.lineTo(Math.cos(a - 0.14) * 38, Math.sin(a - 0.14) * 38);
      ctx.lineTo(Math.cos(a) * (50 + flicker), Math.sin(a) * (50 + flicker));
      ctx.lineTo(Math.cos(a + 0.14) * 38, Math.sin(a + 0.14) * 38);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
  }

  // Subtle translucent dark-tinted celestial core silhouette (source-over) so avatar pops crisply even over bright snow/stone!
  ctx.save();
  ctx.globalCompositeOperation = 'source-over';
  const baseFill =
    sectId === 'thunder'
      ? 'rgba(46, 16, 101, 0.52)'
      : sectId === 'blade'
        ? 'rgba(88, 12, 16, 0.54)'
        : 'rgba(13, 62, 66, 0.50)';
  ctx.globalAlpha = alpha;
  ctx.fillStyle = baseFill;
  ctx.beginPath();
  ctx.moveTo(-29, -56);
  ctx.lineTo(-15, -65);
  ctx.lineTo(15, -65);
  ctx.lineTo(29, -56);
  ctx.lineTo(35, 2);
  ctx.lineTo(0, -8);
  ctx.lineTo(-35, 2);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.arc(0, -76, 13.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Towering Ethereal Torso & Flowing Robes (crisp stylized geometric deity!)
  const torsoGrad = ctx.createLinearGradient(0, -90, 0, 8);
  torsoGrad.addColorStop(0, cfg.coreColor);
  torsoGrad.addColorStop(0.45, cfg.primaryColor);
  torsoGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');

  // Lower fading spirit mist base
  ctx.globalAlpha = alpha * 0.48;
  ctx.fillStyle = torsoGrad;
  ctx.beginPath();
  ctx.moveTo(-26, -54);
  ctx.lineTo(26, -54);
  ctx.lineTo(36, 4);
  ctx.lineTo(14, -6);
  ctx.lineTo(0, 8);
  ctx.lineTo(-14, -6);
  ctx.lineTo(-36, 4);
  ctx.closePath();
  ctx.fill();

  // Shoulder pauldrons & chest armor/robe contour
  ctx.globalAlpha = alpha * 0.85;
  ctx.strokeStyle = cfg.secondaryColor;
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(-30, -56);
  ctx.lineTo(-16, -64);
  ctx.lineTo(16, -64);
  ctx.lineTo(30, -56);
  ctx.lineTo(22, -22);
  ctx.lineTo(0, -14);
  ctx.lineTo(-22, -22);
  ctx.closePath();
  ctx.stroke();

  // Flowing Celestial Ribbon Scarf (Tiên Đái)
  const ribWave = Math.sin(time * 4.5) * 6;
  ctx.strokeStyle = cfg.coreColor;
  ctx.lineWidth = 3;
  ctx.globalAlpha = alpha * 0.56;
  ctx.beginPath();
  ctx.moveTo(-28, -50);
  ctx.quadraticCurveTo(-48, -32 + ribWave, -38, -8);
  ctx.moveTo(28, -50);
  ctx.quadraticCurveTo(48, -32 - ribWave, 38, -8);
  ctx.stroke();

  // Deity Head & Crown
  ctx.globalAlpha = alpha * 0.78;
  ctx.fillStyle = cfg.primaryColor;
  ctx.beginPath();
  ctx.arc(0, -76, 13, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = cfg.secondaryColor;
  ctx.lineWidth = 1.8;
  ctx.stroke();

  // Crown / Horns
  ctx.fillStyle = cfg.secondaryColor;
  if (sectId === 'blade') {
    // Ancient Demon God curved horns
    ctx.beginPath();
    ctx.moveTo(-10, -84);
    ctx.lineTo(-21, -98);
    ctx.lineTo(-6, -88);
    ctx.moveTo(10, -84);
    ctx.lineTo(21, -98);
    ctx.lineTo(6, -88);
    ctx.fill();
  } else if (sectId === 'thunder') {
    // Celestial Thunder Crown
    ctx.beginPath();
    ctx.moveTo(-10, -86);
    ctx.lineTo(-6, -98);
    ctx.lineTo(0, -90);
    ctx.lineTo(6, -98);
    ctx.lineTo(10, -86);
    ctx.closePath();
    ctx.fill();
  } else {
    // Immortal Sword Lotus Crown
    ctx.beginPath();
    ctx.moveTo(-8, -86);
    ctx.lineTo(0, -101);
    ctx.lineTo(8, -86);
    ctx.closePath();
    ctx.fill();
  }

  // Piercing Glowing Eyes
  ctx.globalAlpha = alpha * 0.96;
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(-6, -78, 4, 2.5);
  ctx.fillRect(2, -78, 4, 2.5);

  // Giant Synchronized Weapon Arm!
  let weaponAngle = -Math.PI * 0.35 + Math.sin(time * 2.5) * 0.08;
  if (isSwinging) {
    if (swingStep === 0) {
      weaponAngle = aimAngle - 1.5 + swingEase * 3.0;
    } else if (swingStep === 1) {
      weaponAngle = aimAngle + 1.5 - swingEase * 3.0;
    } else {
      weaponAngle = aimAngle - Math.PI + swingEase * Math.PI * 2.1;
    }
  }

  const handX = isSwinging ? Math.cos(weaponAngle) * 28 : 30;
  const handY = isSwinging ? -46 + Math.sin(weaponAngle) * 18 : -44;

  // Ethereal Arm connecting shoulder to giant weapon hand
  ctx.strokeStyle = cfg.primaryColor;
  ctx.lineWidth = 7;
  ctx.lineCap = 'round';
  ctx.globalAlpha = alpha * 0.62;
  ctx.beginPath();
  ctx.moveTo(24, -56);
  ctx.lineTo(handX, handY);
  ctx.stroke();

  // Giant Sect Weapon
  ctx.save();
  ctx.translate(handX, handY);
  ctx.rotate(weaponAngle);
  ctx.globalAlpha = alpha * 0.88;

  if (sectId === 'sword') {
    // Colossal Jade-Gold Great Sword (Cự Kiếm!)
    ctx.fillStyle = '#facc15';
    ctx.fillRect(-10, -3, 12, 6);
    ctx.fillRect(0, -13, 5, 26);
    ctx.fillStyle = '#2dd4bf';
    ctx.beginPath();
    ctx.moveTo(5, -7);
    ctx.lineTo(68, -4);
    ctx.lineTo(82, 0);
    ctx.lineTo(68, 4);
    ctx.lineTo(5, 7);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(7, -1.8, 66, 3.6);
  } else if (sectId === 'thunder') {
    // Giant Thunder Halberd / Scepter crackling with lightning!
    ctx.fillStyle = '#facc15';
    ctx.fillRect(-12, -2.5, 62, 5);
    ctx.fillStyle = '#c084fc';
    ctx.beginPath();
    ctx.moveTo(48, -14);
    ctx.lineTo(74, 0);
    ctx.lineTo(48, 14);
    ctx.lineTo(56, 0);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(52, 0, 5, 0, Math.PI * 2);
    ctx.fill();
  } else {
    // Giant Flaming Blood Greatblade (Đại Đao Hỏa Diễm!)
    ctx.fillStyle = '#facc15';
    ctx.fillRect(-12, -3, 14, 6);
    ctx.fillRect(0, -12, 5, 24);
    ctx.fillStyle = '#ef4444';
    ctx.beginPath();
    ctx.moveTo(5, -8);
    ctx.lineTo(64, -14);
    ctx.lineTo(78, -2);
    ctx.lineTo(68, 10);
    ctx.lineTo(5, 8);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#fb923c';
    ctx.fillRect(8, -11, 58, 5);
    ctx.fillStyle = '#fef08a';
    ctx.fillRect(10, -9, 54, 2.5);
  }

  // Sweeping Giant Energy Slash Trail while swinging!
  if (isSwinging) {
    ctx.globalAlpha = alpha * (1 - swingProgress) * 0.85;
    ctx.strokeStyle = cfg.secondaryColor;
    ctx.lineWidth = 10 * (1 - swingProgress * 0.4);
    ctx.beginPath();
    ctx.arc(0, 0, 68, -0.85, 0.25);
    ctx.stroke();
  }

  ctx.restore();
  ctx.restore();
}

/**
 * 2A. BAGUA FORMATION ARRAY (BÁT QUÁI TRẬN: TỤ LINH TRẬN / TRU TIÊN TRẤN YÊU TRẬN)
 * Ground rotating array + 4 glowing corner flags connected by luminous Qi beams!
 */
export function drawBaguaFormationGround(
  ctx: CanvasRenderingContext2D,
  f: ActiveFormation,
  time: number
): void {
  const fade = Math.min(1, f.duration / 0.65);
  const isGather = f.mode === 'tu_linh';
  const primary = isGather ? '#38bdf8' : '#ef4444';
  const secondary = '#facc15';

  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  ctx.globalAlpha = fade * 0.85;

  // Radial spirit floor glow
  ctx.save();
  ctx.translate(Math.round(f.x), Math.round(f.y));
  ctx.scale(1, 0.72);

  const grad = ctx.createRadialGradient(0, 0, 10, 0, 0, f.radius);
  grad.addColorStop(0, isGather ? 'rgba(56, 189, 248, 0.34)' : 'rgba(239, 68, 68, 0.34)');
  grad.addColorStop(0.6, isGather ? 'rgba(250, 204, 21, 0.16)' : 'rgba(250, 204, 21, 0.18)');
  grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.arc(0, 0, f.radius, 0, Math.PI * 2);
  ctx.fill();

  // Rotating Bagua Octagon + Trigram dashes
  ctx.save();
  ctx.rotate(time * (isGather ? 0.55 : -0.95));
  ctx.strokeStyle = primary;
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    const px = Math.cos(a) * f.radius;
    const py = Math.sin(a) * f.radius;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.stroke();

  ctx.strokeStyle = secondary;
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.arc(0, 0, f.radius * 0.72, 0, Math.PI * 2);
  ctx.stroke();

  // 8 Bagua Trigram bars
  ctx.fillStyle = '#fef08a';
  for (let i = 0; i < 8; i++) {
    ctx.save();
    ctx.rotate((i / 8) * Math.PI * 2);
    const ty = -f.radius * 0.84;
    for (let bar = 0; bar < 3; bar++) {
      const broken = ((i >> bar) & 1) === 1;
      const by = ty + bar * 4.2;
      if (broken) {
        ctx.fillRect(-8, by, 6.5, 2);
        ctx.fillRect(1.5, by, 6.5, 2);
      } else {
        ctx.fillRect(-8, by, 16, 2);
      }
    }
    ctx.restore();
  }
  ctx.restore();

  // Inner sacred star/seal
  ctx.save();
  ctx.rotate(-time * 0.8);
  ctx.strokeStyle = isGather ? '#7dd3fc' : '#fca5a5';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  const pts = isGather ? 6 : 5;
  for (let i = 0; i < pts; i++) {
    const idx = isGather ? i : (i * 2) % 5;
    const a = (idx / pts) * Math.PI * 2;
    const px = Math.cos(a) * f.radius * 0.44;
    const py = Math.sin(a) * f.radius * 0.44;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.stroke();
  ctx.restore();
  ctx.restore();

  // Glowing Qi Beams linking the 4 corner flags (perimeter + cross)
  const corners = f.flagCorners;
  ctx.strokeStyle = primary;
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  for (let i = 0; i < 4; i++) {
    const a = corners[i];
    const b = corners[(i + 1) % 4];
    ctx.moveTo(a.x, a.y - 16);
    ctx.lineTo(b.x, b.y - 16);
  }
  ctx.stroke();

  ctx.strokeStyle = secondary;
  ctx.lineWidth = 1.2;
  ctx.globalAlpha = fade * 0.65;
  ctx.beginPath();
  ctx.moveTo(corners[0].x, corners[0].y - 16);
  ctx.lineTo(corners[2].x, corners[2].y - 16);
  ctx.moveTo(corners[1].x, corners[1].y - 16);
  ctx.lineTo(corners[3].x, corners[3].y - 16);
  ctx.stroke();

  ctx.restore();
}

/**
 * Draws a single Formation Flag (Trận Kỳ) in the Y-sorted pass!
 */
export function drawFormationFlag(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  mode: FormationMode,
  time: number,
  fade: number
): void {
  const isGather = mode === 'tu_linh';
  const clothColor = isGather ? '#0284c7' : '#dc2626';
  const glowColor = isGather ? '#38bdf8' : '#facc15';
  const flutter = Math.sin(time * 9 + x * 0.05) * 3;

  ctx.save();
  ctx.translate(Math.round(x), Math.round(y));
  ctx.globalAlpha = fade;

  // Ground shadow
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ctx.beginPath();
  ctx.ellipse(0, 1, 7, 3, 0, 0, Math.PI * 2);
  ctx.fill();

  // Wooden/gold spear pole
  ctx.fillStyle = '#0f172a';
  ctx.fillRect(-2, -31, 4, 32);
  ctx.fillStyle = '#facc15';
  ctx.fillRect(-1, -30, 2, 30);
  // Pole finial tip
  ctx.fillStyle = '#fef08a';
  ctx.fillRect(-2, -34, 4, 4);

  // Fluttering triangular Daoist pennant banner
  ctx.fillStyle = '#0f172a';
  ctx.beginPath();
  ctx.moveTo(1, -30);
  ctx.lineTo(17, -24 + flutter);
  ctx.lineTo(1, -14);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = clothColor;
  ctx.beginPath();
  ctx.moveTo(1, -29);
  ctx.lineTo(15, -24 + flutter);
  ctx.lineTo(1, -15);
  ctx.closePath();
  ctx.fill();

  // Gold rune stripe on flag
  ctx.fillStyle = '#fef08a';
  ctx.fillRect(3, -25, 6, 2);
  ctx.fillRect(3, -21, 4, 2);

  // Additive glowing crown orb atop flag
  ctx.globalCompositeOperation = 'lighter';
  ctx.fillStyle = glowColor;
  ctx.globalAlpha = fade * 0.72;
  ctx.beginPath();
  ctx.arc(0, -32, 6 + Math.sin(time * 10) * 1.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

/**
 * 2B. GOLDEN BELL PROTECTIVE TALISMAN (KIM QUANG HỘ THỂ PHÙ)
 * Translucent rotating golden temple bell / sacred halo ring shielding the player!
 */
export function drawGoldenBellShield(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  time: number,
  ratio: number
): void {
  const fade = Math.min(1, ratio * 3.5);
  ctx.save();
  ctx.translate(Math.round(x), Math.round(y - 14));
  ctx.globalCompositeOperation = 'lighter';

  // Translucent Golden Bell silhouette dome
  ctx.globalAlpha = fade * 0.22;
  ctx.fillStyle = '#facc15';
  ctx.beginPath();
  ctx.moveTo(-20, 14);
  ctx.quadraticCurveTo(-22, -12, -10, -24);
  ctx.quadraticCurveTo(0, -30, 10, -24);
  ctx.quadraticCurveTo(22, -12, 20, 14);
  ctx.closePath();
  ctx.fill();

  // Crisp golden bell outline & sacred lotus crown top
  ctx.globalAlpha = fade * 0.85;
  ctx.strokeStyle = '#fde047';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(-20, 14);
  ctx.quadraticCurveTo(-22, -12, -10, -24);
  ctx.quadraticCurveTo(0, -30, 10, -24);
  ctx.quadraticCurveTo(22, -12, 20, 14);
  ctx.closePath();
  ctx.stroke();

  // Bell base rim ellipse
  ctx.strokeStyle = '#f59e0b';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.ellipse(0, 14, 21, 7, 0, 0, Math.PI * 2);
  ctx.stroke();

  // 4 rotating golden paper talisman strips orbiting the bell!
  for (let i = 0; i < 4; i++) {
    const a = time * 3.2 + (i / 4) * Math.PI * 2;
    const tx = Math.cos(a) * 23;
    const ty = Math.sin(a) * 8;
    ctx.fillStyle = '#fef08a';
    ctx.fillRect(Math.round(tx - 2), Math.round(ty - 5), 4, 10);
    ctx.fillStyle = '#ef4444';
    ctx.fillRect(Math.round(tx - 1), Math.round(ty - 3), 2, 6);
  }

  ctx.restore();
}

/**
 * Overhead luminous Golden Sealing Glyph (Định Thân Ấn) on rooted/slowed enemies!
 */
export function drawImmobilizeSealGlyph(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  radius: number,
  time: number,
  isRooted: boolean
): void {
  ctx.save();
  ctx.translate(Math.round(x), Math.round(y - radius - 26));
  ctx.globalCompositeOperation = 'lighter';

  const pulse = 1 + Math.sin(time * 12) * 0.08;
  ctx.scale(pulse, pulse);

  // Glowing golden talisman paper floating above head
  ctx.fillStyle = '#facc15';
  ctx.globalAlpha = 0.92;
  ctx.fillRect(-5, -9, 10, 18);
  ctx.strokeStyle = '#fef08a';
  ctx.lineWidth = 1.4;
  ctx.strokeRect(-5, -9, 10, 18);

  // Crimson Daoist seal rune inside paper
  ctx.fillStyle = '#ef4444';
  ctx.fillRect(-2.5, -6, 5, 2);
  ctx.fillRect(-1, -4, 2, 9);
  ctx.fillRect(-3, 1, 6, 2);

  // Spinning sealing halo ring
  ctx.rotate(time * 2.8);
  ctx.strokeStyle = isRooted ? '#fde047' : '#fb923c';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.arc(0, 0, 13, 0, Math.PI * 1.4);
  ctx.stroke();

  ctx.restore();
}

/**
 * 3. FLYING SWORD ARTIFACT & LUMINOUS QI RIBBON TRAIL (NGỰ KIẾM PHI HÀNH)
 */
export function drawFlightTrail(
  ctx: CanvasRenderingContext2D,
  nodes: FlightTrailNode[],
  sectId: SectId
): void {
  if (nodes.length < 2) return;
  const primary = sectId === 'thunder' ? '#a855f7' : sectId === 'blade' ? '#ef4444' : '#2dd4bf';
  const secondary = sectId === 'thunder' ? '#fde047' : sectId === 'blade' ? '#fb923c' : '#fef08a';

  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  for (let i = 1; i < nodes.length; i++) {
    const prev = nodes[i - 1];
    const cur = nodes[i];
    const ratio = Math.max(0, cur.life / cur.maxLife);
    if (ratio <= 0.02) continue;

    ctx.strokeStyle = primary;
    ctx.globalAlpha = ratio * 0.58;
    ctx.lineWidth = 11 * ratio;
    ctx.beginPath();
    ctx.moveTo(prev.x, prev.y);
    ctx.lineTo(cur.x, cur.y);
    ctx.stroke();

    ctx.strokeStyle = secondary;
    ctx.globalAlpha = ratio * 0.82;
    ctx.lineWidth = 4.2 * ratio;
    ctx.beginPath();
    ctx.moveTo(prev.x, prev.y);
    ctx.lineTo(cur.x, cur.y);
    ctx.stroke();
  }
  ctx.restore();
}

/**
 * Draws the Sect Flying Artifact directly beneath the hovering cultivator's feet!
 */
export function drawFlyingArtifact(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  elevation: number,
  angle: number,
  sectId: SectId,
  time: number
): void {
  const rx = Math.round(x);
  const ry = Math.round(y - elevation + 2);

  ctx.save();
  ctx.translate(rx, ry);

  if (sectId === 'thunder') {
    // Lôi Tu: Swirling Violet Thundercloud (Lôi Vân Tím) with crackling gold lightning!
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.fillStyle = 'rgba(168, 85, 247, 0.48)';
    ctx.beginPath();
    ctx.ellipse(0, 2, 24, 10, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Crisp pixel-styled cloud puffs
    ctx.fillStyle = '#3b0764';
    ctx.beginPath();
    ctx.ellipse(-11, 3, 10, 6, 0, 0, Math.PI * 2);
    ctx.ellipse(11, 3, 10, 6, 0, 0, Math.PI * 2);
    ctx.ellipse(0, 0, 14, 7.5, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#9333ea';
    ctx.beginPath();
    ctx.ellipse(-9, 1, 8, 4.5, 0, 0, Math.PI * 2);
    ctx.ellipse(9, 1, 8, 4.5, 0, 0, Math.PI * 2);
    ctx.ellipse(0, -1, 11, 5.5, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#e9d5ff';
    ctx.fillRect(-8, -3, 16, 2.5);

    // Crackling gold bolts around cloud rim
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.strokeStyle = '#fde047';
    ctx.lineWidth = 1.6;
    const j = Math.sin(time * 26) * 3;
    ctx.beginPath();
    ctx.moveTo(-18, 2);
    ctx.lineTo(-9, -2 + j);
    ctx.lineTo(0, 4 - j);
    ctx.lineTo(10, -1 + j);
    ctx.lineTo(18, 2);
    ctx.stroke();
    ctx.restore();
    ctx.restore();
    return;
  }

  // Rotate sword/blade gracefully horizontally when facing up/down, or along travel vector when flying!
  const cosA = Math.cos(angle);
  const sinA = Math.sin(angle);
  const dirAngle =
    Math.abs(cosA) < 0.25
      ? -0.14
      : Math.atan2(sinA * 0.34, cosA);
  ctx.rotate(dirAngle);

  if (sectId === 'blade') {
    // Đao Tu: Blazing Crimson Greatblade (Hỏa Đao Đỏ)
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.fillStyle = 'rgba(239, 68, 68, 0.55)';
    ctx.fillRect(-26, -7, 54, 14);
    ctx.restore();

    ctx.fillStyle = '#450a0a';
    ctx.fillRect(-24, -4, 48, 8);
    ctx.fillStyle = '#dc2626';
    ctx.fillRect(-22, -3, 44, 6);
    ctx.fillStyle = '#fb923c';
    ctx.fillRect(-18, -5, 42, 3);
    ctx.fillStyle = '#fef08a';
    ctx.fillRect(-14, -4, 36, 1.5);
    // Gold guard & handle
    ctx.fillStyle = '#facc15';
    ctx.fillRect(-22, -7, 4, 14);
    ctx.fillStyle = '#292524';
    ctx.fillRect(-30, -2, 8, 4);
  } else {
    // Kiếm Tu: Luminous Jade-Teal Giant Flying Sword (Cự Kiếm Xanh Ngọc)
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.fillStyle = 'rgba(45, 212, 191, 0.52)';
    ctx.beginPath();
    ctx.ellipse(2, 0, 29, 8, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Blade dark outline
    ctx.fillStyle = '#0f172a';
    ctx.beginPath();
    ctx.moveTo(-20, -4.5);
    ctx.lineTo(22, -4);
    ctx.lineTo(31, 0);
    ctx.lineTo(22, 4);
    ctx.lineTo(-20, 4.5);
    ctx.closePath();
    ctx.fill();

    // Jade blade body
    ctx.fillStyle = '#2dd4bf';
    ctx.beginPath();
    ctx.moveTo(-18, -3);
    ctx.lineTo(21, -2.5);
    ctx.lineTo(28, 0);
    ctx.lineTo(21, 2.5);
    ctx.lineTo(-18, 3);
    ctx.closePath();
    ctx.fill();

    // Bright white-gold center ridge
    ctx.fillStyle = '#f0fdfa';
    ctx.fillRect(-15, -1, 38, 2);

    // Golden lotus crossguard & hilt
    ctx.fillStyle = '#facc15';
    ctx.fillRect(-20, -7, 4, 14);
    ctx.fillStyle = '#0f766e';
    ctx.fillRect(-28, -2, 8, 4);
    ctx.fillStyle = '#fef08a';
    ctx.fillRect(-30, -2.5, 3, 5);
  }

  ctx.restore();
}

/**
 * 4. SPIRIT COMPANION PET (LINH THÚ ĐỒNG HÀNH — TIỂU THANH LONG & CỬU VĨ LINH HỒ)
 * Cute HD-Pixel/Chibi sprite drawn directly on canvas with lively animation!
 */
export function drawCompanionPet(
  ctx: CanvasRenderingContext2D,
  pet: CompanionPetState,
  time: number
): void {
  const bob = Math.sin(time * 5.2 + pet.bobPhase) * 3.2;
  const px = Math.round(pet.x);
  const py = Math.round(pet.y);
  const isCharging = pet.chargeTimer > 0;

  // Ground shadow
  ctx.fillStyle = 'rgba(0, 0, 0, 0.28)';
  ctx.beginPath();
  ctx.ellipse(px, py + 2, 9, 4, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.save();
  ctx.translate(px, Math.round(py - 12 + bob));
  if (pet.facingLeft) ctx.scale(-1, 1);

  if (pet.kind === 'azure_dragon') {
    // --- TIỂU THANH LONG (Chibi Baby Jade Eastern Dragon) ---
    const tailWave = Math.sin(time * 9) * 3.5;

    // Undulating serpentine jade tail (3 segments)
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(-16, -2 + Math.round(tailWave * 0.7), 6, 6);
    ctx.fillRect(-12, -3 + Math.round(tailWave * 0.4), 6, 7);
    ctx.fillStyle = '#14b8a6';
    ctx.fillRect(-15, -1 + Math.round(tailWave * 0.7), 4, 4);
    ctx.fillRect(-11, -2 + Math.round(tailWave * 0.4), 5, 5);
    // Cute golden tail tuft
    ctx.fillStyle = '#facc15';
    ctx.fillRect(-19, -2 + Math.round(tailWave), 4, 4);

    // Chibi dragon body + cream belly
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(-7, -6, 14, 11);
    ctx.fillStyle = '#2dd4bf';
    ctx.fillRect(-6, -5, 12, 9);
    ctx.fillStyle = '#fef9c3';
    ctx.fillRect(-4, 0, 9, 4);

    // Tiny fluttering dorsal fins
    ctx.fillStyle = '#5eead4';
    ctx.fillRect(-4, -9 + Math.round(Math.sin(time * 12)), 4, 4);
    ctx.fillRect(1, -8, 3, 3);

    // Cute Chibi Head
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(2, -13, 12, 11);
    ctx.fillStyle = '#2dd4bf';
    ctx.fillRect(3, -12, 10, 9);
    ctx.fillStyle = '#99f6e4';
    ctx.fillRect(4, -12, 8, 3);

    // Golden tiny antler horns
    ctx.fillStyle = '#facc15';
    ctx.fillRect(3, -16, 2, 4);
    ctx.fillRect(8, -16, 2, 4);
    ctx.fillRect(2, -17, 2, 2);
    ctx.fillRect(9, -17, 2, 2);

    // Expressive sparkling eye & cute whisker
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(8, -9, 2.5, 3);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(8, -9, 1, 1);
    ctx.fillStyle = '#fde047';
    ctx.fillRect(12, -6, 4, 1.5);
  } else {
    // --- CỬU VĨ LINH HỒ (Chibi Nine-Tailed Spirit Fox) ---
    const tailFan = Math.sin(time * 7) * 0.14;
    // Fanning radiant 5 visible luminous white-sakura tails!
    for (let i = 0; i < 5; i++) {
      const a = -2.45 + i * 0.34 + tailFan;
      ctx.save();
      ctx.translate(-5, -1);
      ctx.rotate(a);
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(0, -3, 13, 6);
      ctx.fillStyle = '#fdf2f8';
      ctx.fillRect(1, -2, 11, 4);
      ctx.fillStyle = '#fb7185';
      ctx.fillRect(9, -2, 3, 4);
      ctx.restore();
    }

    // Fluffy Chibi Fox Body
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(-7, -5, 13, 10);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(-6, -4, 11, 8);
    ctx.fillStyle = '#fbcfe8';
    ctx.fillRect(-5, 1, 9, 3);

    // Cute Fox Head + Big Pointy Ears
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(1, -13, 12, 10);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(2, -12, 10, 8);
    // Pointy Fox Ears with pink inner
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(2, -17, 4, 5);
    ctx.fillRect(8, -17, 4, 5);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(3, -16, 2, 4);
    ctx.fillRect(9, -16, 2, 4);
    ctx.fillStyle = '#fb7185';
    ctx.fillRect(3, -15, 1.5, 2.5);
    ctx.fillRect(9, -15, 1.5, 2.5);

    // Forehead crimson Daoist flame mark & cute eyes
    ctx.fillStyle = '#f43f5e';
    ctx.fillRect(6, -11, 2, 2);
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(8, -8, 2.5, 2.5);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(8, -8, 1, 1);
    ctx.fillStyle = '#f472b6';
    ctx.fillRect(11, -7, 2, 1.5);
  }

  // Charging luminous spirit orb glow before firing!
  if (isCharging) {
    const cfg = getPetConfig(pet.kind);
    const prog = Math.max(0, Math.min(1, 1 - pet.chargeTimer / PET_CHARGE_DURATION));
    ctx.globalCompositeOperation = 'lighter';
    ctx.fillStyle = cfg.orbColor;
    ctx.globalAlpha = 0.78;
    ctx.beginPath();
    ctx.arc(14, -7, 3 + prog * 5.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(14, -7, 1.5 + prog * 2.5, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();
}

/**
 * 5. HEAVENLY TRIBULATION VFX:
 *    - Swirling Dark Storm Clouds (Kiếp Vân) + Purple Flashes
 *    - Protective Dao Barrier Dome around meditating player
 *    - Scorched Glowing Ground Cracks
 *    - Ascension Golden Sky Light Pillar!
 */
export function drawGroundCracks(
  ctx: CanvasRenderingContext2D,
  cracks: GroundCrack[]
): void {
  for (let i = 0; i < cracks.length; i++) {
    const c = cracks[i];
    const alpha = Math.max(0, Math.min(1, c.life / c.maxLife));
    ctx.save();
    ctx.translate(Math.round(c.x), Math.round(c.y));
    ctx.scale(1, 0.7);

    // Dark scorched center
    ctx.fillStyle = `rgba(10, 6, 20, ${(alpha * 0.55).toFixed(2)})`;
    ctx.beginPath();
    ctx.arc(0, 0, c.radius * 0.52, 0, Math.PI * 2);
    ctx.fill();

    // Jagged radiating glowing cracks
    ctx.globalCompositeOperation = 'lighter';
    const rays = 7;
    for (let r = 0; r < rays; r++) {
      const a = (r / rays) * Math.PI * 2 + c.seed;
      const midR = c.radius * 0.52;
      const endR = c.radius * (0.82 + ((r * 19) % 10) * 0.03);
      const jitter = Math.sin(c.seed * 11 + r * 3.7) * 0.24;

      ctx.strokeStyle = '#c084fc';
      ctx.globalAlpha = alpha * 0.85;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(Math.cos(a + jitter) * midR, Math.sin(a + jitter) * midR);
      ctx.lineTo(Math.cos(a) * endR, Math.sin(a) * endR);
      ctx.stroke();

      ctx.strokeStyle = '#fef08a';
      ctx.globalAlpha = alpha * 0.95;
      ctx.lineWidth = 1.2;
      ctx.stroke();
    }
    ctx.restore();
  }
}

export function drawTribulationBarrier(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  time: number,
  impactPulse: number
): void {
  ctx.save();
  ctx.translate(Math.round(x), Math.round(y - 16));
  ctx.globalCompositeOperation = 'lighter';

  const r = 34 + Math.sin(time * 10) * 2 + impactPulse * 6;
  ctx.fillStyle = impactPulse > 0.2 ? 'rgba(250, 204, 21, 0.28)' : 'rgba(94, 234, 212, 0.16)';
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = impactPulse > 0.2 ? '#fef08a' : '#5eead4';
  ctx.lineWidth = 2.6;
  ctx.globalAlpha = 0.88;
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, Math.PI * 2);
  ctx.stroke();

  // Spinning hexagonal Dao shield lattice
  ctx.rotate(time * 1.6);
  ctx.strokeStyle = '#facc15';
  ctx.lineWidth = 1.4;
  ctx.globalAlpha = 0.72;
  ctx.beginPath();
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    const px = Math.cos(a) * (r - 4);
    const py = Math.sin(a) * (r - 4);
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.stroke();
  ctx.restore();
}

/**
 * Swirling overhead Tribulation Clouds (Kiếp Vân) in world coordinates above the player!
 */
export function drawTribulationClouds(
  ctx: CanvasRenderingContext2D,
  playerX: number,
  playerY: number,
  time: number,
  intensity: number
): void {
  if (intensity <= 0.02) return;
  const cx = Math.round(playerX);
  const cy = Math.round(playerY - 148);

  ctx.save();
  ctx.translate(cx, cy);
  ctx.globalAlpha = intensity * 0.92;

  // Outer swirling dark storm cloud ring
  for (let i = 0; i < 8; i++) {
    const a = time * 0.85 + (i / 8) * Math.PI * 2;
    const rx = Math.cos(a) * 68;
    const ry = Math.sin(a) * 24;
    ctx.fillStyle = i % 2 === 0 ? '#130b24' : '#1e1136';
    ctx.beginPath();
    ctx.ellipse(rx, ry, 42, 20, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // Deep violet-black storm eye
  ctx.fillStyle = '#090414';
  ctx.beginPath();
  ctx.ellipse(0, 0, 56, 22, 0, 0, Math.PI * 2);
  ctx.fill();

  // Crackling purple lightning arcs inside Kiếp Vân!
  ctx.globalCompositeOperation = 'lighter';
  ctx.strokeStyle = '#c084fc';
  ctx.lineWidth = 2.2;
  ctx.globalAlpha = intensity * (0.55 + Math.sin(time * 24) * 0.35);
  for (let k = 0; k < 3; k++) {
    const a = time * 1.4 + k * 2.1;
    const sx = Math.cos(a) * 52;
    const sy = Math.sin(a) * 16;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(sx * 0.5 + Math.sin(time * 32 + k) * 9, sy * 0.5 + 5);
    ctx.lineTo(sx, sy);
    ctx.stroke();
  }

  // Glowing purple-gold eye core
  const eyeGrad = ctx.createRadialGradient(0, 0, 4, 0, 0, 46);
  eyeGrad.addColorStop(0, 'rgba(233, 213, 255, 0.72)');
  eyeGrad.addColorStop(0.45, 'rgba(168, 85, 247, 0.45)');
  eyeGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = eyeGrad;
  ctx.beginPath();
  ctx.ellipse(0, 0, 46, 18, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

/**
 * Golden Ascension Sky Pillar after surviving the final Thiên Lôi strike!
 */
export function drawAscensionPillar(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  ratio: number, // 1 -> 0 over ~1.6s
  realmColor: string
): void {
  if (ratio <= 0.02) return;
  const rx = Math.round(x);
  const ry = Math.round(y);
  const widthScale = Math.sin(Math.min(1, ratio * 1.4) * Math.PI * 0.5);
  const outerW = 74 * widthScale;
  const innerW = 30 * widthScale;

  ctx.save();
  ctx.globalCompositeOperation = 'lighter';

  // Wide golden heavenly column shooting straight to sky
  ctx.globalAlpha = ratio * 0.52;
  ctx.fillStyle = '#facc15';
  ctx.fillRect(rx - outerW * 0.5, ry - 480, outerW, 488);

  // Realm-tinted inner aura stream
  ctx.globalAlpha = ratio * 0.65;
  ctx.fillStyle = realmColor;
  ctx.fillRect(rx - innerW * 0.65, ry - 480, innerW * 1.3, 488);

  // Blinding white core beam
  ctx.globalAlpha = ratio * 0.92;
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(rx - innerW * 0.3, ry - 480, innerW * 0.6, 488);

  // Base glowing lotus ring on the ground
  ctx.translate(rx, ry);
  ctx.scale(1, 0.65);
  ctx.strokeStyle = '#fef08a';
  ctx.lineWidth = 4;
  ctx.globalAlpha = ratio * 0.9;
  ctx.beginPath();
  ctx.arc(0, 0, 42 + (1 - ratio) * 145, 0, Math.PI * 2);
  ctx.stroke();

  ctx.restore();
}

// ============================================================================
// 6. WORLD LANDMARK & HAZARD RENDERERS (PLAZA TỤ LINH TRẬN, RESOURCES, DOT POOLS)
// ============================================================================

export interface PersistentGroundHazard {
  id: number;
  kind: 'fire_trail' | 'poison_pool';
  x: number;
  y: number;
  radius: number;
  life: number;
  maxLife: number;
  damagePerTick: number;
  tickTimer: number;
  seed: number;
}

/**
 * Ancient engraved Spirit-Gathering Formation in Thanh Vân Trấn central plaza.
 * Standing or meditating inside boosts HP/MP regen & Tu Vi absorption!
 */
export function drawPlazaSpiritFormation(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  radius: number,
  time: number,
  playerInside: boolean
): void {
  const pulse = 0.72 + Math.sin(time * 2.4) * 0.14 + (playerInside ? 0.22 : 0);
  ctx.save();
  ctx.translate(Math.round(x), Math.round(y));
  ctx.scale(1, 0.74);

  // Subtle carved stone base ring (source-over)
  ctx.strokeStyle = 'rgba(20, 83, 74, 0.55)';
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.arc(0, 0, radius, 0, Math.PI * 2);
  ctx.stroke();

  // Luminous Jade & Gold engraved runes (lighter, zero shadowBlur!)
  ctx.globalCompositeOperation = 'lighter';
  const grad = ctx.createRadialGradient(0, 0, 12, 0, 0, radius);
  grad.addColorStop(0, playerInside ? 'rgba(45, 212, 191, 0.28)' : 'rgba(45, 212, 191, 0.16)');
  grad.addColorStop(0.65, playerInside ? 'rgba(250, 204, 21, 0.14)' : 'rgba(56, 189, 248, 0.08)');
  grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.arc(0, 0, radius, 0, Math.PI * 2);
  ctx.fill();

  ctx.save();
  ctx.rotate(time * 0.18);
  ctx.globalAlpha = pulse * 0.65;
  ctx.strokeStyle = '#5eead4';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.arc(0, 0, radius - 4, 0, Math.PI * 2);
  ctx.stroke();

  ctx.strokeStyle = '#facc15';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.arc(0, 0, radius * 0.74, 0, Math.PI * 2);
  ctx.stroke();

  // 8 Ancient Daoist Trigram markers
  ctx.fillStyle = '#fef08a';
  for (let i = 0; i < 8; i++) {
    ctx.save();
    ctx.rotate((i / 8) * Math.PI * 2);
    const ty = -radius * 0.87;
    ctx.fillRect(-9, ty, 18, 2.2);
    ctx.fillRect(-9, ty + 4.5, 7, 2.2);
    ctx.fillRect(2, ty + 4.5, 7, 2.2);
    ctx.fillRect(-9, ty + 9, 18, 2.2);
    ctx.restore();
  }
  ctx.restore();

  // Counter-rotating inner lotus hexagon
  ctx.save();
  ctx.rotate(-time * 0.28);
  ctx.globalAlpha = pulse * 0.58;
  ctx.strokeStyle = '#2dd4bf';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    const px = Math.cos(a) * radius * 0.48;
    const py = Math.sin(a) * radius * 0.48;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.stroke();
  ctx.restore();

  // Center Taiji lotus medallion
  ctx.globalAlpha = pulse * 0.7;
  ctx.strokeStyle = '#fef08a';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.arc(0, 0, 22, 0, Math.PI * 2);
  ctx.stroke();

  ctx.restore();
}

/**
 * Renders a gatherable field node (Linh Thảo or Mỏ Linh Thạch) with sparkling aura when ready,
 * or depleted stump/rock with subtle respawn progress arc when on 30s cooldown.
 */
export function drawResourceNode(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  kind: 'spirit_herb_node' | 'spirit_ore_node',
  accentColor: string,
  respawnTimer: number,
  respawnMax: number,
  time: number,
  isHighlighted: boolean
): void {
  const rx = Math.round(x);
  const ry = Math.round(y);
  const ready = respawnTimer <= 0;

  ctx.save();
  ctx.translate(rx, ry);

  // Ground shadow
  ctx.fillStyle = 'rgba(0, 0, 0, 0.28)';
  ctx.beginPath();
  ctx.ellipse(0, 2, 13, 5, 0, 0, Math.PI * 2);
  ctx.fill();

  if (!ready) {
    // Depleted state + subtle respawn ring
    ctx.fillStyle = '#334155';
    ctx.fillRect(-7, -5, 14, 6);
    ctx.fillStyle = '#475569';
    ctx.fillRect(-5, -7, 10, 4);
    const pct = Math.max(0, Math.min(1, 1 - respawnTimer / respawnMax));
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.55)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, -4, 11, -Math.PI * 0.5, -Math.PI * 0.5 + pct * Math.PI * 2);
    ctx.stroke();
    ctx.restore();
    return;
  }

  // Luminous ground aura when ready
  const pulse = 0.72 + Math.sin(time * 4.5 + x * 0.03) * 0.22;
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  const grad = ctx.createRadialGradient(0, -6, 2, 0, -6, isHighlighted ? 30 : 22);
  grad.addColorStop(0, accentColor);
  grad.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.globalAlpha = isHighlighted ? 0.55 : 0.34 * pulse;
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.arc(0, -6, isHighlighted ? 30 : 22, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  if (kind === 'spirit_herb_node') {
    // Crisp glowing Spirit Herb (Linh Thảo)
    ctx.fillStyle = '#064e3b';
    ctx.fillRect(-3, -10, 6, 11);
    ctx.fillStyle = '#10b981';
    ctx.fillRect(-10, -11, 8, 5);
    ctx.fillRect(2, -11, 8, 5);
    ctx.fillStyle = '#34d399';
    ctx.fillRect(-8, -16, 6, 7);
    ctx.fillRect(2, -16, 6, 7);
    ctx.fillStyle = accentColor;
    ctx.fillRect(-4, -22, 8, 8);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(-2, -20, 4, 4);
  } else {
    // Sparkling Spirit Stone Vein (Mỏ Linh Thạch)
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(-12, -8, 24, 10);
    ctx.fillStyle = '#475569';
    ctx.fillRect(-10, -10, 20, 7);
    // 3 protruding luminous crystal shards
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(-10, -18, 7, 11);
    ctx.fillRect(-3, -24, 8, 17);
    ctx.fillRect(4, -17, 7, 10);

    ctx.fillStyle = accentColor;
    ctx.fillRect(-9, -17, 5, 9);
    ctx.fillRect(-2, -23, 6, 15);
    ctx.fillRect(5, -16, 5, 8);

    ctx.fillStyle = '#ffffff';
    ctx.fillRect(-1, -22, 2, 10);
    ctx.fillRect(-8, -16, 2, 5);
    ctx.fillRect(6, -15, 2, 4);
  }

  // Twinkling sparkle star
  const spY = -20 - Math.sin(time * 5 + y * 0.04) * 4;
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  ctx.fillStyle = '#fef9c3';
  ctx.globalAlpha = 0.65 + Math.sin(time * 9 + x) * 0.3;
  ctx.fillRect(-1, spY - 3, 2, 6);
  ctx.fillRect(-3, spY - 1, 6, 2);
  ctx.restore();

  // Interactive proximity ring
  if (isHighlighted) {
    ctx.strokeStyle = '#fef08a';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(0, 1, 18, 7, 0, 0, Math.PI * 2);
    ctx.stroke();
  }

  ctx.restore();
}

/**
 * Draws Boss persistent ground hazards:
 * - Hỏa Kỳ Lân burning fire trails (crimson/amber flickering flames)
 * - Cửu U Độc Xà Vương lingering bubbling emerald poison pools
 */
export function drawGroundHazards(
  ctx: CanvasRenderingContext2D,
  hazards: PersistentGroundHazard[],
  time: number,
  camX: number,
  camY: number,
  viewW: number,
  viewH: number
): void {
  const pad = 250;
  for (let i = 0; i < hazards.length; i++) {
    const h = hazards[i];
    if (
      h.x < camX - pad ||
      h.x > camX + viewW + pad ||
      h.y < camY - pad ||
      h.y > camY + viewH + pad
    ) {
      continue;
    }
    const fade = Math.min(1, h.life / 0.7);
    ctx.save();
    ctx.translate(Math.round(h.x), Math.round(h.y));

    if (h.kind === 'fire_trail') {
      // Scorched dark ember ring
      ctx.globalAlpha = fade * 0.55;
      ctx.fillStyle = '#450a0a';
      ctx.beginPath();
      ctx.ellipse(0, 0, h.radius, h.radius * 0.66, 0, 0, Math.PI * 2);
      ctx.fill();

      // Blazing additive fire core + 4 flickering flame tongues
      ctx.globalCompositeOperation = 'lighter';
      const grad = ctx.createRadialGradient(0, 0, 4, 0, 0, h.radius);
      grad.addColorStop(0, 'rgba(254, 240, 138, 0.72)');
      grad.addColorStop(0.5, 'rgba(249, 115, 22, 0.52)');
      grad.addColorStop(1, 'rgba(220, 38, 38, 0)');
      ctx.globalAlpha = fade;
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.ellipse(0, 0, h.radius, h.radius * 0.68, 0, 0, Math.PI * 2);
      ctx.fill();

      for (let f = 0; f < 4; f++) {
        const fa = h.seed + f * 1.57;
        const fx = Math.cos(fa) * h.radius * 0.45;
        const fy = Math.sin(fa) * h.radius * 0.28;
        const fh = 10 + Math.sin(time * 16 + f * 2 + h.seed) * 4;
        ctx.fillStyle = f % 2 === 0 ? '#fb923c' : '#fde047';
        ctx.beginPath();
        ctx.moveTo(fx - 4, fy);
        ctx.lineTo(fx, fy - fh);
        ctx.lineTo(fx + 4, fy);
        ctx.closePath();
        ctx.fill();
      }
    } else {
      // Poison pool (bubbling luminous emerald-purple puddle)
      ctx.globalAlpha = fade * 0.62;
      ctx.fillStyle = '#14532d';
      ctx.beginPath();
      ctx.ellipse(0, 0, h.radius, h.radius * 0.66, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.globalCompositeOperation = 'lighter';
      const grad = ctx.createRadialGradient(0, 0, 6, 0, 0, h.radius);
      grad.addColorStop(0, 'rgba(74, 222, 128, 0.58)');
      grad.addColorStop(0.65, 'rgba(34, 197, 94, 0.36)');
      grad.addColorStop(1, 'rgba(168, 85, 247, 0)');
      ctx.globalAlpha = fade;
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.ellipse(0, 0, h.radius, h.radius * 0.66, 0, 0, Math.PI * 2);
      ctx.fill();

      // Bubbling toxic blisters
      ctx.strokeStyle = '#bbf7d0';
      ctx.lineWidth = 1.4;
      for (let b = 0; b < 3; b++) {
        const cycle = (time * 1.8 + h.seed + b * 0.33) % 1;
        const bx = Math.cos(h.seed * 3 + b * 2.1) * h.radius * 0.48;
        const by = Math.sin(h.seed * 2 + b * 2.1) * h.radius * 0.3 - cycle * 6;
        const br = 2.5 + cycle * 4;
        ctx.globalAlpha = fade * (1 - cycle) * 0.85;
        ctx.beginPath();
        ctx.arc(bx, by, br, 0, Math.PI * 2);
        ctx.stroke();
      }
    }

    ctx.restore();
  }
}

/**
 * Draws luminous U Minh Xích Sắt (Underworld Iron Chains) wrapping around a rooted target
 * when caught in U Minh Quỷ Vương's Skill 2 summoning circle!
 */
export function drawSpectralChainRoot(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  time: number,
  remaining: number
): void {
  const rx = Math.round(x);
  const ry = Math.round(y);
  const alpha = Math.min(1, remaining / 0.35);

  ctx.save();
  ctx.translate(rx, ry);

  // Dark spectral binding circle on ground
  ctx.globalAlpha = alpha * 0.65;
  ctx.strokeStyle = '#2dd4bf';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.ellipse(0, 2, 22, 10, 0, 0, Math.PI * 2);
  ctx.stroke();

  // 4 rising dark-iron spectral chains coiling inward toward the cultivator's waist
  const anchors: Array<[number, number]> = [
    [-20, 4],
    [20, 4],
    [-16, -6],
    [16, -6],
  ];
  for (let i = 0; i < anchors.length; i++) {
    const [ax, ay] = anchors[i];
    const tx = (i % 2 === 0 ? -5 : 5);
    const ty = -18 + Math.sin(time * 12 + i) * 1.5;

    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(ax, ay);
    ctx.lineTo(tx, ty);
    ctx.stroke();

    ctx.strokeStyle = '#94a3b8';
    ctx.lineWidth = 2;
    ctx.setLineDash([4, 3]);
    ctx.beginPath();
    ctx.moveTo(ax, ay);
    ctx.lineTo(tx, ty);
    ctx.stroke();
    ctx.setLineDash([]);
  }

  // Luminous ghostly teal-crimson binding band at waist
  ctx.globalCompositeOperation = 'lighter';
  ctx.strokeStyle = '#2dd4bf';
  ctx.lineWidth = 2.4;
  ctx.globalAlpha = alpha * 0.9;
  ctx.beginPath();
  ctx.ellipse(0, -16, 13, 5, 0, 0, Math.PI * 2);
  ctx.stroke();

  ctx.restore();
}


