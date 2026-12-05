import assert from 'node:assert/strict';
import test from 'node:test';
import { NetworkManager } from './networkManager';
import {
  canAttackRemotePlayer,
  canBreakthrough,
  canGatherResource,
  computeHazardEvadeVector,
  computeRollingDps,
  createDefaultSave,
  createInitialQuests,
  findAutoAimTarget,
  getDerivedPlayerStats,
  getEnemyArchetype,
  getEnemyStats,
  getSectConfig,
  getSectSkillMeta,
  getUpgradeCost,
  isInViewport,
  isPointInTelegraph,
  isSkillUnlocked,
  mapPointerDeltaToLocal,
  normalizeVector,
  resolveNameplateOffsets,
  SECT_LIST,
  shouldApplyLandscapeRotation,
  sortByDepthY,
  vectorToDirection4,
} from './rules';
import {
  applyGoldenBellMitigation,
  createActiveFormation,
  createCompanionPet,
  determineFormationMode,
  getDharmaConfig,
  getPetConfig,
  getTribulationStrikeCount,
  isLowObstacleForFlight,
} from './cultivationSystems';
import { AmbientWildlifeManager } from './wildlife';
import {
  BOSS_ALTAR_CENTER,
  findSafeLandingPoint,
  getRegionAt,
  getWorldMap,
  isPointBlockedByFlightTerrain,
  isPointBlockedByTerrain,
  PLAZA_CENTER,
  resolveFlyingPropCollisions,
  resolvePropCollisions,
  TILE_LAVA,
  TILE_POISON_WATER,
  TILE_SIZE,
  TILE_THUNDER_CHASM,
  TILE_VONG_XUYEN,
  WORLD_HEIGHT,
  WORLD_WIDTH,
} from './worldMap';
import {
  HUYEN_BANG_CONFIG,
  IMMORTAL_ISLANDS,
  LOI_MINH_CONFIG,
  LOWER_REALM_ZONES,
  THANH_VAN_CONFIG,
  U_MINH_CONFIG,
  VAN_DOC_CONFIG,
  XICH_HOA_CONFIG,
} from './zoneConfig';

test('expanded 6000x4500 Thanh Vân Châu classifies Bến Linh Chu, Thanh Vân Trấn, Rừng Trúc, and Cổ Kiếm Đàn accurately', () => {
  const map = getWorldMap('thanh_van_chau');
  assert.equal(WORLD_WIDTH, 6000);
  assert.equal(WORLD_HEIGHT, 4500);
  assert.equal(map.width, 6000);
  assert.equal(map.height, 4500);
  assert.equal(map.decals.length, map.tiles.length);
  assert.ok(map.props.length > 90);
  assert.ok(map.resources.length >= 16);

  const dock = getRegionAt(THANH_VAN_CONFIG.dockPosition.x, THANH_VAN_CONFIG.dockPosition.y, 'thanh_van_chau');
  assert.equal(dock.id, 'ben_linh_chu');
  assert.equal(dock.isSafeZone, true);

  const town = getRegionAt(PLAZA_CENTER.x, PLAZA_CENTER.y, 'thanh_van_chau');
  assert.equal(town.id, 'thanh_van_tran');
  assert.equal(town.isSafeZone, true);

  const bamboo = getRegionAt(4480, 2600, 'thanh_van_chau');
  assert.equal(bamboo.id, 'rung_truc');
  assert.equal(bamboo.isSafeZone, false);

  const altar = getRegionAt(BOSS_ALTAR_CENTER.x, BOSS_ALTAR_CENTER.y, 'thanh_van_chau');
  assert.equal(altar.id, 'co_kiem_dan');
  assert.equal(altar.isSafeZone, false);
});

test('Zones 1-6 (6000x4500) and World Map config expose 7 Lower Realm zones with 6 unlocked, Immortal Islands, and valid regions', () => {
  assert.equal(LOWER_REALM_ZONES.length, 7);
  assert.equal(LOWER_REALM_ZONES.filter((z) => z.unlocked).length, 6);
  assert.equal(LOWER_REALM_ZONES[0].id, 'thanh_van_chau');
  assert.equal(LOWER_REALM_ZONES[1].id, 'huyen_bang_coc');
  assert.equal(LOWER_REALM_ZONES[2].id, 'xich_hoa_hoang_mac');
  assert.equal(LOWER_REALM_ZONES[3].id, 'van_doc_dam_lay');
  assert.equal(LOWER_REALM_ZONES[4].id, 'loi_minh_son_mach');
  assert.equal(LOWER_REALM_ZONES[5].id, 'u_minh_co_thanh');
  assert.equal(LOWER_REALM_ZONES[6].id, 'dang_tien_dai');
  assert.equal(LOWER_REALM_ZONES[6].unlocked, false);
  assert.ok(IMMORTAL_ISLANDS.length >= 5);

  const iceMap = getWorldMap('huyen_bang_coc');
  assert.equal(iceMap.width, 6000);
  assert.equal(iceMap.height, 4500);
  assert.ok(iceMap.props.some((p) => p.kind === 'spirit_ship'));
  assert.ok(iceMap.props.some((p) => p.kind === 'ice_crystal_large'));
  assert.ok(iceMap.resources.length >= 16);

  const dock = getRegionAt(HUYEN_BANG_CONFIG.dockPosition.x, HUYEN_BANG_CONFIG.dockPosition.y, 'huyen_bang_coc');
  assert.equal(dock.id, 'tuyet_cang');
  assert.equal(dock.isSafeZone, true);

  const snowfield = getRegionAt(4200, 2500, 'huyen_bang_coc');
  assert.equal(snowfield.id, 'bang_lam');
  assert.equal(snowfield.isSafeZone, false);

  const iceAltar = getRegionAt(HUYEN_BANG_CONFIG.bossAltarCenter.x, HUYEN_BANG_CONFIG.bossAltarCenter.y, 'huyen_bang_coc');
  assert.equal(iceAltar.id, 'han_bang_dan');
  assert.equal(iceAltar.isSafeZone, false);
});

test('architectural colliders let players walk through Cổng Sơn Môn archway while blocking pavilion foundations', () => {
  const map = getWorldMap('thanh_van_chau');
  const gate = map.props.find((p) => p.kind === 'mountain_gate');
  assert.ok(gate, 'expected mountain_gate prop');
  const thruCenter = resolvePropCollisions(gate.x, gate.y, 14, map.props);
  assert.equal(Math.round(thruCenter.x), Math.round(gate.x));
  assert.equal(Math.round(thruCenter.y), Math.round(gate.y));

  const pavilion = map.props.find((p) => p.kind === 'pavilion_alchemy');
  assert.ok(pavilion, 'expected pavilion_alchemy prop');
  const insidePavilion = resolvePropCollisions(pavilion.x, pavilion.y - 16, 14, map.props);
  const pushedOut =
    Math.abs(insidePavilion.x - pavilion.x) > 5 || Math.abs(insidePavilion.y - (pavilion.y - 16)) > 5;
  assert.equal(pushedOut, true, 'pavilion foundation box should push characters out');
});

test('8-direction movement normalization, direction mapping, auto-aim, and Y-sorting work cleanly', () => {
  const diag = normalizeVector(1, 1);
  assert.ok(Math.abs(Math.hypot(diag.x, diag.y) - 1) < 1e-6);
  assert.equal(vectorToDirection4(-0.9, 0.2, 'down'), 'left');
  assert.equal(vectorToDirection4(0.1, -0.8, 'down'), 'up');

  const nearest = findAutoAimTarget(
    100,
    100,
    [
      { id: 'far', x: 350, y: 100, alive: true },
      { id: 'dead', x: 110, y: 100, alive: false },
      { id: 'close', x: 160, y: 120, alive: true },
    ],
    300
  );
  assert.equal(nearest?.id, 'close');

  const sorted = sortByDepthY([
    { id: 'front', sortY: 220 },
    { id: 'back', sortY: 110 },
    { id: 'mid', sortY: 170 },
  ]);
  assert.deepEqual(
    sorted.map((s) => s.id),
    ['back', 'mid', 'front']
  );
});

test('cultivation breakthroughs, skill unlocks, upgrades, quests, and PvP safe-zone rules hold', () => {
  assert.equal(canBreakthrough(0, 79), false);
  assert.equal(canBreakthrough(0, 80), true);
  assert.equal(canBreakthrough(4, 9999), false);

  assert.equal(isSkillUnlocked('swords', 0), true);
  assert.equal(isSkillUnlocked('sword_rain', 0), false);
  assert.equal(isSkillUnlocked('sword_rain', 1), true);
  assert.equal(isSkillUnlocked('taiji_domain', 1), false);
  assert.equal(isSkillUnlocked('taiji_domain', 2), true);

  const lv0 = getDerivedPlayerStats(0, { flying_sword: 0, qi_meridian: 0, jade_body: 0 });
  const lv2 = getDerivedPlayerStats(2, { flying_sword: 2, qi_meridian: 1, jade_body: 2 });
  assert.ok(lv2.maxHp > lv0.maxHp);
  assert.ok(lv2.attackMult > lv0.attackMult);
  assert.equal(lv2.orbitingSwords, 3);
  assert.ok(getUpgradeCost('flying_sword', 2) > getUpgradeCost('flying_sword', 1));

  assert.equal(canAttackRemotePlayer('peace', false, false), false);
  assert.equal(canAttackRemotePlayer('pk', true, false), false);
  assert.equal(canAttackRemotePlayer('pk', false, true), false);
  assert.equal(canAttackRemotePlayer('pk', false, false), true);

  const quests = createInitialQuests(['q_meditate']);
  assert.equal(quests.find((q) => q.id === 'q_meditate')?.claimed, true);
});

test('NetworkManager simulates 7 multi-sect online players, reacts to World Boss, syncs World Chat, and switches zones cleanly', () => {
  const net = new NetworkManager();
  net.connect('local_player', 'Thanh Phong');
  const bots = net.getRemotePlayers();
  assert.equal(bots.length, 7);
  const sects = new Set(bots.map((b) => b.sectId));
  assert.equal(sects.has('sword'), true);
  assert.equal(sects.has('thunder'), true);
  assert.equal(sects.has('blade'), true);

  const beforeChats = net.getChatMessages().length;
  net.sendChat('Thanh Phong', 'Luyện Khí', 'Đi săn Boss thôi!');
  assert.equal(net.getChatMessages().length, beforeChats + 1);

  const hunterBefore = net.getRemotePlayers()[0];
  const startY = hunterBefore.y;
  for (let i = 0; i < 40; i++) {
    net.update(0.05, {
      bossAlive: true,
      bossPosition: BOSS_ALTAR_CENTER,
      activeMonsters: [],
    });
  }
  const hunterAfter = net.getRemotePlayers()[0];
  assert.ok(hunterAfter.y < startY, 'boss hunter bot should move north toward Cổ Kiếm Đàn');

  net.switchZone('huyen_bang_coc');
  const botsInIce = net.getRemotePlayers();
  assert.equal(botsInIce.length, 7);
  assert.ok(
    botsInIce.every((b) => b.x > 0 && b.x < HUYEN_BANG_CONFIG.width && b.y > 0 && b.y < HUYEN_BANG_CONFIG.height),
    'all bots should reposition inside Huyền Băng Cốc bounds'
  );
  net.disconnect();
});

test('landscape rotation gating and 90-degree rotated joystick pointer mapping are exact', () => {
  assert.equal(shouldApplyLandscapeRotation(390, 844, true), true);
  assert.equal(shouldApplyLandscapeRotation(390, 844, false), false);
  assert.equal(shouldApplyLandscapeRotation(844, 390, true), false);
  assert.equal(shouldApplyLandscapeRotation(1280, 720, true), false);

  assert.deepEqual(mapPointerDeltaToLocal(20, -10, false), { x: 20, y: -10 });
  assert.deepEqual(mapPointerDeltaToLocal(0, 30, true), { x: 30, y: 0 });
  assert.deepEqual(mapPointerDeltaToLocal(0, -30, true), { x: -30, y: 0 });
  assert.deepEqual(mapPointerDeltaToLocal(30, 0, true), { x: 0, y: -30 });
  assert.deepEqual(mapPointerDeltaToLocal(-30, 0, true), { x: 0, y: 30 });
});

test('modular CharacterRenderer rig solves all 6 animation states, AppearanceConfig presets, and trailing hair/ribbon physics', async () => {
  const {
    computeRigPose,
    createSecondaryMotionState,
    getAppearanceForCultivator,
    updateSecondaryMotion,
  } = await import('./characterRenderer');

  const jadeLv0 = getAppearanceForCultivator('jade', 0);
  const crimsonLv3 = getAppearanceForCultivator('crimson', 3);
  assert.notEqual(jadeLv0.robePrimary, crimsonLv3.robePrimary);
  assert.notEqual(jadeLv0.hairStyle, crimsonLv3.hairStyle);
  assert.ok(crimsonLv3.orbitingSwords > jadeLv0.orbitingSwords);

  // 1. Idle breathing
  const idleA = computeRigPose({
    animState: 'idle',
    facing: 'down',
    vx: 0,
    vy: 0,
    time: 0.5,
    stridePhase: 0,
    comboStep: 0,
    actionProgress: 0,
    aimAngle: 0,
  });
  assert.ok(Math.abs(idleA.bodyY) > 0.1);

  // 2. Run lean & stride
  const runPose = computeRigPose({
    animState: 'run',
    facing: 'right',
    vx: 200,
    vy: 0,
    time: 1,
    stridePhase: 1.2,
    comboStep: 0,
    actionProgress: 0,
    aimAngle: 0,
  });
  assert.ok(runPose.leanRad > 0.05);
  assert.notEqual(runPose.leftFootX, runPose.rightFootX);

  // 3. Dash stretch
  const dashPose = computeRigPose({
    animState: 'dash',
    facing: 'right',
    vx: 500,
    vy: 0,
    time: 1,
    stridePhase: 0,
    comboStep: 0,
    actionProgress: 0,
    aimAngle: 0,
  });
  assert.ok(dashPose.scaleX > 1.1 && dashPose.scaleY < 0.92);

  // 4. 3-hit Attack combo: distinct swing angles + stronger 3rd-hit lunge
  const hit1 = computeRigPose({
    animState: 'attack',
    facing: 'right',
    vx: 0,
    vy: 0,
    time: 1,
    stridePhase: 0,
    comboStep: 0,
    actionProgress: 0.2,
    aimAngle: 0,
  });
  const hit2 = computeRigPose({
    animState: 'attack',
    facing: 'right',
    vx: 0,
    vy: 0,
    time: 1,
    stridePhase: 0,
    comboStep: 1,
    actionProgress: 0.2,
    aimAngle: 0,
  });
  const hit3 = computeRigPose({
    animState: 'attack',
    facing: 'right',
    vx: 0,
    vy: 0,
    time: 1,
    stridePhase: 0,
    comboStep: 2,
    actionProgress: 0.5,
    aimAngle: 0,
  });
  assert.notEqual(hit1.swordAngle, hit2.swordAngle);
  assert.ok(hit3.lungeX > hit1.lungeX && hit3.swordsAiming === true);

  // 5. Cast skill seal
  const castPose = computeRigPose({
    animState: 'skill',
    facing: 'right',
    vx: 0,
    vy: 0,
    time: 1,
    stridePhase: 0,
    comboStep: 0,
    actionProgress: 0.5,
    aimAngle: 0.4,
  });
  assert.equal(castPose.castingSeal, true);
  assert.equal(castPose.swordsAiming, true);

  // 6. Meditate levitation & folded Daoist lap hands
  const medPose = computeRigPose({
    animState: 'meditate',
    facing: 'down',
    vx: 0,
    vy: 0,
    time: 1,
    stridePhase: 0,
    comboStep: 0,
    actionProgress: 0,
    aimAngle: 0,
  });
  assert.equal(medPose.isMeditating, true);
  assert.ok(medPose.bodyY < -5 && medPose.shadowScale < 0.85);
  assert.ok(Math.abs(medPose.leftHandX) <= 5 && Math.abs(medPose.rightHandX) <= 5);
  assert.ok(medPose.leftHandY < -6 && medPose.rightHandY < -6);

  // Dual arms & hands swing in run and track sword in attack
  assert.notEqual(runPose.leftHandX, runPose.rightHandX);
  assert.ok(Number.isFinite(hit1.leftHandX) && Number.isFinite(hit1.rightHandX));
  assert.ok(Number.isFinite(castPose.sealX) && Number.isFinite(castPose.sealY));

  // Secondary motion physics: moving right trails hair & ribbon to the left (-X)
  const motion = createSecondaryMotionState(100, 100);
  updateSecondaryMotion(motion, 100, 100, 0, 0, 'idle', 0, 0, 0.016);
  let cx = 100;
  for (let i = 0; i < 20; i++) {
    cx += 4;
    updateSecondaryMotion(motion, cx, 100, 240, 0, 'run', 0, i * 0.016, 0.016);
  }
  assert.ok(motion.hairNodes[2].x < -1, 'hair tail should trail behind rightward movement');
  assert.ok(motion.ribbonNodes[2].x < -1, 'silk ribbon should trail behind rightward movement');
  assert.ok(motion.stridePhase > 1, 'stridePhase should advance while running');
});

test('melee vs ranged enemy archetypes, preferred ranges, and Zone 1/2 rosters are distinct', () => {
  assert.equal(getEnemyArchetype('wolf_fiend'), 'melee');
  assert.equal(getEnemyArchetype('ice_wolf'), 'melee');
  assert.equal(getEnemyArchetype('bamboo_mage'), 'ranged');
  assert.equal(getEnemyArchetype('snow_sprite'), 'ranged');
  assert.equal(getEnemyArchetype('blossom_demon'), 'ranged');
  assert.equal(getEnemyArchetype('world_boss'), 'boss');
  assert.equal(getEnemyArchetype('ice_phoenix_boss'), 'boss');

  const wolf = getEnemyStats('wolf_fiend');
  const mage = getEnemyStats('bamboo_mage');
  const sprite = getEnemyStats('snow_sprite');
  assert.ok(mage.preferredRange > wolf.preferredRange * 2);
  assert.ok(sprite.windupDuration >= 0.5 && wolf.windupDuration >= 0.3);

  assert.ok(THANH_VAN_CONFIG.monsterSpawns.some((s) => s.kind === 'wolf_fiend'));
  assert.ok(THANH_VAN_CONFIG.monsterSpawns.some((s) => s.kind === 'bamboo_mage'));
  assert.ok(HUYEN_BANG_CONFIG.monsterSpawns.some((s) => s.kind === 'ice_wolf'));
  assert.ok(HUYEN_BANG_CONFIG.monsterSpawns.some((s) => s.kind === 'snow_sprite'));
});

test('Boss red-telegraph hit geometry (circle, nova, line, cone) and bot auto-dash evasion work', () => {
  const circleHazard = {
    id: 1,
    bossId: 'boss_thanh_van',
    bossKind: 'world_boss' as const,
    skillKind: 'multi_circle' as const,
    shape: 'circle' as const,
    x: 500,
    y: 500,
    radius: 60,
    angle: 0,
    length: 0,
    width: 0,
    timer: 0.85,
    maxTimer: 1.05,
    damage: 30,
  };
  assert.equal(isPointInTelegraph(520, 510, circleHazard), true);
  assert.equal(isPointInTelegraph(620, 500, circleHazard), false);

  const lineHazard = {
    ...circleHazard,
    id: 2,
    skillKind: 'breath_sweep' as const,
    shape: 'line' as const,
    angle: 0,
    length: 260,
    width: 72,
  };
  assert.equal(isPointInTelegraph(640, 510, lineHazard), true);
  assert.equal(isPointInTelegraph(640, 580, lineHazard), false);

  const coneHazard = {
    ...circleHazard,
    id: 3,
    skillKind: 'breath_sweep' as const,
    shape: 'cone' as const,
    angle: 0,
    length: 240,
    width: 0.45,
  };
  assert.equal(isPointInTelegraph(620, 515, coneHazard), true);
  assert.equal(isPointInTelegraph(400, 500, coneHazard), false);

  const evade = computeHazardEvadeVector(510, 500, [circleHazard]);
  assert.ok(evade !== null);
  assert.ok(evade.x > 0.5, 'evade vector should point away from circle center');

  // Verify online cultivator bot automatically triggers Thuấn Bộ ('dash') out of a Boss red zone!
  const net = new NetworkManager();
  net.connect('local_player', 'Thanh Phong');
  const bot = net.getRemotePlayers()[0];
  const dangerOnBot = { ...circleHazard, x: bot.x, y: bot.y, radius: 75 };

  let dashed = false;
  const startX = bot.x;
  const startY = bot.y;
  for (let i = 0; i < 12; i++) {
    net.update(0.04, {
      bossAlive: true,
      bossPosition: BOSS_ALTAR_CENTER,
      activeMonsters: [],
      bossTelegraphs: [dangerOnBot],
    });
    if (net.getRemotePlayers()[0].animState === 'dash') {
      dashed = true;
    }
  }
  const movedDist = Math.hypot(
    net.getRemotePlayers()[0].x - startX,
    net.getRemotePlayers()[0].y - startY
  );
  assert.equal(dashed, true, 'bot should trigger dash (Thuấn Bộ) to dodge Boss red zone');
  assert.ok(movedDist > 60, 'bot should dash rapidly away from the red hazard');
  net.disconnect();
});

test('3 cultivation sects (Kiếm Tu, Lôi Tu, Đao Tu) define distinct stats, skills, saves, and renderer appearances', async () => {
  const { getAppearanceForSect } = await import('./characterRenderer');

  assert.equal(SECT_LIST.length, 3);
  const sword = getSectConfig('sword');
  const thunder = getSectConfig('thunder');
  const blade = getSectConfig('blade');
  assert.equal(sword.shortName, 'Kiếm Tu');
  assert.equal(thunder.shortName, 'Lôi Tu');
  assert.equal(blade.shortName, 'Đao Tu');

  assert.notEqual(getSectSkillMeta('sword', 'taiji_domain').name, getSectSkillMeta('thunder', 'taiji_domain').name);
  assert.notEqual(getSectSkillMeta('thunder', 'swords').name, getSectSkillMeta('blade', 'swords').name);

  const emptyUp = { flying_sword: 0, qi_meridian: 0, jade_body: 0 };
  const stSword = getDerivedPlayerStats(1, emptyUp, 'sword');
  const stThunder = getDerivedPlayerStats(1, emptyUp, 'thunder');
  const stBlade = getDerivedPlayerStats(1, emptyUp, 'blade');
  assert.ok(stBlade.maxHp > stSword.maxHp, 'Đao Tu should have higher max HP');
  assert.ok(stBlade.attackMult > stSword.attackMult, 'Đao Tu should have higher base attack multiplier');
  assert.ok(stThunder.maxMp > stSword.maxMp, 'Lôi Tu should have higher max MP');

  assert.equal(createDefaultSave('thunder').sectId, 'thunder');
  assert.equal(createDefaultSave('blade').sectId, 'blade');

  const appSword = getAppearanceForSect('sword', 1);
  const appThunder = getAppearanceForSect('thunder', 1);
  const appBlade = getAppearanceForSect('blade', 1);
  assert.equal(appSword.weaponKind, 'jade_sword');
  assert.equal(appThunder.weaponKind, 'thunder_focus');
  assert.equal(appBlade.weaponKind, 'flame_greatsword');
});

test('living Xianxia world architecture, flora, Sect Master NPC, and ambient wildlife populate Zones 1 & 2', () => {
  const z1 = getWorldMap('thanh_van_chau');
  for (const kind of ['grand_hall', 'cottage_a', 'cottage_b', 'lakeside_pavilion', 'peach_tree', 'spirit_herb', 'wildflower_bush'] as const) {
    assert.ok(z1.props.some((p) => p.kind === kind), `Zone 1 should contain ${kind}`);
  }
  assert.ok(
    THANH_VAN_CONFIG.npcs.some((n) => n.role === 'sect_master'),
    'Thanh Vân Trấn should include Chưởng Môn Truyền Công NPC'
  );

  const z2 = getWorldMap('huyen_bang_coc');
  for (const kind of ['ice_palace', 'snow_tent', 'frozen_gate', 'snow_lotus'] as const) {
    assert.ok(z2.props.some((p) => p.kind === kind), `Zone 2 should contain ${kind}`);
  }
  const fGate = z2.props.find((p) => p.kind === 'frozen_gate')!;
  const thruGate = resolvePropCollisions(fGate.x, fGate.y, 14, z2.props);
  assert.equal(Math.round(thruGate.x), Math.round(fGate.x), 'frozen_gate center archway should be walkable');

  const wildlife = new AmbientWildlifeManager('thanh_van_chau');
  const z1Kinds = new Set(wildlife.critters.map((c) => c.kind));
  assert.equal(z1Kinds.has('crane'), true);
  assert.equal(z1Kinds.has('deer'), true);
  assert.equal(z1Kinds.has('koi'), true);
  assert.equal(z1Kinds.has('butterfly'), true);

  // Spirit deer gently flees when player steps near
  const deer = wildlife.critters.find((c) => c.kind === 'deer')!;
  const deerStartX = deer.x;
  const deerStartY = deer.y;
  for (let i = 0; i < 15; i++) {
    wildlife.update(0.05, deerStartX - 30, deerStartY, i * 0.05);
  }
  assert.ok(Math.hypot(deer.x - deerStartX, deer.y - deerStartY) > 10, 'spirit deer should gently flee when player approaches');

  wildlife.loadZone('huyen_bang_coc');
  const z2Kinds = new Set(wildlife.critters.map((c) => c.kind));
  assert.equal(z2Kinds.has('snow_fox'), true);
  assert.equal(z2Kinds.has('snow_owl'), true);
});

test('resolveNameplateOffsets separates overlapping nameplates without moving isolated labels', () => {
  const res = resolveNameplateOffsets([
    { id: 'player', x: 500, y: 404, width: 90, height: 15 },
    { id: 'botA', x: 510, y: 400, width: 90, height: 15 },
    { id: 'npcFar', x: 900, y: 400, width: 80, height: 15 },
  ]);
  const py = res.get('player')!;
  const by = res.get('botA')!;
  const ny = res.get('npcFar')!;
  assert.equal(py, 404, 'foreground lower-screen nameplate stays anchored');
  assert.ok(Math.abs(py - by) >= 15, 'overlapping nameplate should shift cleanly upward');
  assert.equal(ny, 400, 'non-overlapping distant nameplate should not move');
});

test('5 cultivation systems: Dharma Avatar, Bagua Formation, Golden Bell, Aerial Flight gliding, Spirit Pet, and Tribulation strikes', () => {
  // 1. Dharma Avatar per sect
  assert.equal(getDharmaConfig('sword').name, 'Thanh Liên Kiếm Tiên Pháp Tướng');
  assert.equal(getDharmaConfig('thunder').name, 'Cửu Tiêu Lôi Thần Pháp Tướng');
  assert.equal(getDharmaConfig('blade').name, 'Huyết Ma Cổ Thần Pháp Tướng');
  assert.ok(getDharmaConfig('sword').attackBonusMult > 1.3);

  // 2. Bagua Formation mode auto-selection + 4 corner flags
  assert.equal(determineFormationMode(true, true), 'tu_linh');
  assert.equal(determineFormationMode(false, false), 'tu_linh');
  assert.equal(determineFormationMode(false, true), 'tru_tien');
  const form = createActiveFormation(1000, 1000, 'tru_tien');
  assert.equal(form.flagCorners.length, 4);
  assert.equal(form.duration, 7.0);

  // 3. Golden Bell Talisman mitigation (40% reduction)
  assert.equal(applyGoldenBellMitigation(100, false), 100);
  assert.equal(applyGoldenBellMitigation(100, true), 60);
  assert.equal(applyGoldenBellMitigation(1, true), 1);

  // 4. Aerial Flight glides over low props (lotus pond / rocks) while respecting tall halls, and finds safe landing
  assert.equal(isLowObstacleForFlight('lotus_pond'), true);
  assert.equal(isLowObstacleForFlight('rock_cluster'), true);
  assert.equal(isLowObstacleForFlight('grand_hall'), false);
  const map = getWorldMap('thanh_van_chau');
  const pond = map.props.find((p) => p.kind === 'lotus_pond')!;
  assert.ok(pond, 'expected lotus_pond prop in Thanh Vân Châu');
  const flyingOverPond = resolveFlyingPropCollisions(pond.x, pond.y, 13, map.props);
  assert.equal(Math.round(flyingOverPond.x), Math.round(pond.x));
  assert.equal(Math.round(flyingOverPond.y), Math.round(pond.y));

  // Safe landing shifts out of blocked terrain/props cleanly
  const safePt = findSafeLandingPoint(pond.x, pond.y, 13, map);
  assert.equal(isPointBlockedByTerrain(safePt.x, safePt.y, map), false);
  assert.equal(isPointBlockedByFlightTerrain(PLAZA_CENTER.x, PLAZA_CENTER.y, map), false);

  // 5. Companion Spirit Pet & default save persistence
  assert.equal(createDefaultSave().petKind, 'azure_dragon');
  assert.equal(getPetConfig('azure_dragon').name, 'Tiểu Thanh Long');
  assert.equal(getPetConfig('nine_tail_fox').name, 'Cửu Vĩ Linh Hồ');
  const pet = createCompanionPet('nine_tail_fox', 500, 500);
  assert.equal(pet.kind, 'nine_tail_fox');

  // 6. Heavenly Tribulation strike scaling (3 to 5 strikes)
  assert.equal(getTribulationStrikeCount(0), 3);
  assert.equal(getTribulationStrikeCount(1), 4);
  assert.equal(getTribulationStrikeCount(2), 5);
  assert.equal(getTribulationStrikeCount(3), 5);
});

test('viewport culling, rolling DPS calculation, and gatherable resource rules are exact', () => {
  assert.equal(isInViewport(500, 300, 100, 100, 844, 390, 250), true);
  assert.equal(isInViewport(1150, 300, 100, 100, 844, 390, 250), true); // inside +250 margin
  assert.equal(isInViewport(1300, 300, 100, 100, 844, 390, 250), false); // outside margin
  assert.equal(isInViewport(-200, 300, 100, 100, 844, 390, 250), false);

  const dps = computeRollingDps(
    [
      { time: 1.0, damage: 100 },
      { time: 10.0, damage: 50 },
      { time: 11.0, damage: 70 },
      { time: 12.0, damage: 80 },
    ],
    12.0,
    5.0
  );
  // First hit at t=1.0 is outside [7.0, 12.0]; active window hits = 50+70+80=200 over span 2.0s => 100 DPS
  assert.equal(dps.hitCount, 3);
  assert.equal(dps.totalDamage, 200);
  assert.equal(dps.currentDps, 100);

  assert.equal(canGatherResource(100, 100, 140, 120, 0), true);
  assert.equal(canGatherResource(100, 100, 140, 120, 12), false); // respawning
  assert.equal(canGatherResource(100, 100, 300, 100, 0), false); // too far
});

test('Zone 1 Tứ Đại Các, Plaza Tụ Linh Trận, Thạch Bi DPS, Kiếm Trủng, Động Phủ, and field resources exist', () => {
  const z1 = getWorldMap('thanh_van_chau');
  for (const kind of [
    'pavilion_alchemy',
    'alchemy_cauldron',
    'forge_hall',
    'forge_furnace',
    'weapon_rack',
    'pagoda_library_3f',
    'market_stall',
    'dps_stele',
    'sword_tomb_cluster',
    'cave_abode',
  ] as const) {
    assert.ok(z1.props.some((p) => p.kind === kind), `Zone 1 should contain ${kind}`);
  }
  assert.ok(THANH_VAN_CONFIG.plazaFormationCenter, 'Zone 1 should define Plaza Tụ Linh Trận');
  assert.ok(THANH_VAN_CONFIG.dpsStelePosition, 'Zone 1 should define Thạch Bi Thí Luyện position');
  assert.ok(z1.resources.some((r) => r.kind === 'spirit_herb_node'));
  assert.ok(z1.resources.some((r) => r.kind === 'spirit_ore_node'));
});

test('Zone 3 Xích Hỏa Hoang Mạc and Zone 4 Vạn Độc Đầm Lầy feature 6000x4500 maps, lava/poison terrain, bosses, wildlife, and bots', () => {
  // Zone 3: Xích Hỏa Hoang Mạc
  const z3 = getWorldMap('xich_hoa_hoang_mac');
  assert.equal(z3.width, 6000);
  assert.equal(z3.height, 4500);
  assert.ok(z3.resources.length >= 16);
  for (const kind of ['fire_temple', 'fire_pillar', 'desert_ruin', 'qi_cactus', 'scorched_tree', 'spirit_ship'] as const) {
    assert.ok(z3.props.some((p) => p.kind === kind), `Zone 3 should contain ${kind}`);
  }
  const lavaIdx = z3.tiles.findIndex((t) => t === TILE_LAVA);
  assert.ok(lavaIdx >= 0, 'Zone 3 should contain animated lava river tiles');
  const lavaX = (lavaIdx % z3.cols) * TILE_SIZE + 16;
  const lavaY = Math.floor(lavaIdx / z3.cols) * TILE_SIZE + 16;
  assert.equal(isPointBlockedByTerrain(lavaX, lavaY, z3), true, 'lava blocks walking on foot');
  assert.equal(isPointBlockedByFlightTerrain(lavaX, lavaY, z3), false, 'Ngự Kiếm Phi Hành glides over lava');

  assert.equal(getEnemyArchetype('fire_lion'), 'melee');
  assert.equal(getEnemyArchetype('lava_mage'), 'ranged');
  assert.equal(getEnemyArchetype('fire_qilin_boss'), 'boss');
  assert.ok(XICH_HOA_CONFIG.monsterSpawns.some((s) => s.kind === 'fire_lion'));
  assert.ok(XICH_HOA_CONFIG.monsterSpawns.some((s) => s.kind === 'lava_mage'));

  // Zone 4: Vạn Độc Đầm Lầy
  const z4 = getWorldMap('van_doc_dam_lay');
  assert.equal(z4.width, 6000);
  assert.equal(z4.height, 4500);
  assert.ok(z4.resources.length >= 16);
  for (const kind of ['venom_hall', 'glowing_mushroom', 'weeping_willow', 'marsh_roots', 'spirit_ship'] as const) {
    assert.ok(z4.props.some((p) => p.kind === kind), `Zone 4 should contain ${kind}`);
  }
  const poisonIdx = z4.tiles.findIndex((t) => t === TILE_POISON_WATER);
  assert.ok(poisonIdx >= 0, 'Zone 4 should contain bubbling poison lake tiles');
  const poisonX = (poisonIdx % z4.cols) * TILE_SIZE + 16;
  const poisonY = Math.floor(poisonIdx / z4.cols) * TILE_SIZE + 16;
  assert.equal(isPointBlockedByTerrain(poisonX, poisonY, z4), true, 'poison lake blocks walking on foot');
  assert.equal(isPointBlockedByFlightTerrain(poisonX, poisonY, z4), false, 'Ngự Kiếm Phi Hành glides over poison lakes');

  assert.equal(getEnemyArchetype('venom_spider'), 'melee');
  assert.equal(getEnemyArchetype('carnivore_flower'), 'ranged');
  assert.equal(getEnemyArchetype('poison_serpent_boss'), 'boss');
  assert.ok(VAN_DOC_CONFIG.monsterSpawns.some((s) => s.kind === 'venom_spider'));
  assert.ok(VAN_DOC_CONFIG.monsterSpawns.some((s) => s.kind === 'carnivore_flower'));

  // Wildlife & NetworkManager support Zones 3 & 4
  const wildlife = new AmbientWildlifeManager('xich_hoa_hoang_mac');
  const z3Kinds = new Set(wildlife.critters.map((c) => c.kind));
  assert.equal(z3Kinds.has('fire_bird'), true);
  assert.equal(z3Kinds.has('fire_lizard'), true);

  wildlife.loadZone('van_doc_dam_lay');
  const z4Kinds = new Set(wildlife.critters.map((c) => c.kind));
  assert.equal(z4Kinds.has('spirit_toad'), true);
  assert.equal(z4Kinds.has('venom_dragonfly'), true);

  const net = new NetworkManager();
  net.connect('local_player', 'Thanh Phong');
  net.switchZone('xich_hoa_hoang_mac');
  assert.equal(net.getRemotePlayers().length, 7);
  net.switchZone('van_doc_dam_lay');
  assert.equal(net.getRemotePlayers().length, 7);
  net.disconnect();
});

test('Zone 5 Lôi Minh Sơn Mạch and Zone 6 U Minh Cổ Thành feature 6000x4500 maps, chasms/Vong Xuyên, high-tier bosses, wildlife, and Hóa Thần/Luyện Hư bots', () => {
  // Zone 5: Lôi Minh Sơn Mạch
  const z5 = getWorldMap('loi_minh_son_mach');
  assert.equal(z5.width, 6000);
  assert.equal(z5.height, 4500);
  assert.ok(z5.resources.length >= 16);
  for (const kind of [
    'thunder_temple',
    'lightning_rod',
    'purple_thunder_tree',
    'magnetic_boulder',
    'spirit_ship',
  ] as const) {
    assert.ok(z5.props.some((p) => p.kind === kind), `Zone 5 should contain ${kind}`);
  }
  const chasmIdx = z5.tiles.findIndex((t, idx) => {
    if (t !== TILE_THUNDER_CHASM) return false;
    const c = idx % z5.cols;
    const r = Math.floor(idx / z5.cols);
    return c >= 4 && c < z5.cols - 4 && r >= 4 && r < z5.rows - 4;
  });
  assert.ok(chasmIdx >= 0, 'Zone 5 should contain interior misty mountain chasm tiles');
  const chasmX = (chasmIdx % z5.cols) * TILE_SIZE + 16;
  const chasmY = Math.floor(chasmIdx / z5.cols) * TILE_SIZE + 16;
  assert.equal(isPointBlockedByTerrain(chasmX, chasmY, z5), true, 'mountain chasm blocks walking on foot');
  assert.equal(isPointBlockedByFlightTerrain(chasmX, chasmY, z5), false, 'Ngự Kiếm Phi Hành glides over chasms');

  assert.equal(getEnemyArchetype('thunder_ape'), 'melee');
  assert.equal(getEnemyArchetype('thunder_golem'), 'ranged');
  assert.equal(getEnemyArchetype('thunder_emperor_boss'), 'boss');
  assert.ok(LOI_MINH_CONFIG.monsterSpawns.some((s) => s.kind === 'thunder_ape'));
  assert.ok(LOI_MINH_CONFIG.monsterSpawns.some((s) => s.kind === 'thunder_golem'));
  assert.equal(getRegionAt(LOI_MINH_CONFIG.safeCenter.x, LOI_MINH_CONFIG.safeCenter.y, 'loi_minh_son_mach').isSafeZone, true);
  assert.equal(getRegionAt(LOI_MINH_CONFIG.bossAltarCenter.x, LOI_MINH_CONFIG.bossAltarCenter.y, 'loi_minh_son_mach').id, 'loi_de_dan');

  // Zone 6: U Minh Cổ Thành
  const z6 = getWorldMap('u_minh_co_thanh');
  assert.equal(z6.width, 6000);
  assert.equal(z6.height, 4500);
  assert.ok(z6.resources.length >= 16);
  for (const kind of [
    'ghost_city_gate',
    'yama_palace',
    'broken_statue',
    'ghost_lantern',
    'abandoned_house',
    'spider_lily_patch',
    'spirit_ship',
  ] as const) {
    assert.ok(z6.props.some((p) => p.kind === kind), `Zone 6 should contain ${kind}`);
  }
  const ghostGate = z6.props.find((p) => p.kind === 'ghost_city_gate')!;
  const thruGhostGate = resolvePropCollisions(ghostGate.x, ghostGate.y, 14, z6.props);
  assert.equal(Math.round(thruGhostGate.x), Math.round(ghostGate.x), 'U Minh Thành Môn center archway should be walkable');

  const riverIdx = z6.tiles.findIndex((t, idx) => {
    if (t !== TILE_VONG_XUYEN) return false;
    const c = idx % z6.cols;
    const r = Math.floor(idx / z6.cols);
    return c >= 4 && c < z6.cols - 4 && r >= 4 && r < z6.rows - 4;
  });
  assert.ok(riverIdx >= 0, 'Zone 6 should contain glowing interior Sông Vong Xuyên river tiles');
  const riverX = (riverIdx % z6.cols) * TILE_SIZE + 16;
  const riverY = Math.floor(riverIdx / z6.cols) * TILE_SIZE + 16;
  assert.equal(isPointBlockedByTerrain(riverX, riverY, z6), true, 'Sông Vong Xuyên blocks walking on foot');
  assert.equal(isPointBlockedByFlightTerrain(riverX, riverY, z6), false, 'Ngự Kiếm Phi Hành glides over Sông Vong Xuyên');

  assert.equal(getEnemyArchetype('ghost_swordsman'), 'melee');
  assert.equal(getEnemyArchetype('ghost_mage'), 'ranged');
  assert.equal(getEnemyArchetype('ghost_king_boss'), 'boss');
  assert.ok(U_MINH_CONFIG.monsterSpawns.some((s) => s.kind === 'ghost_swordsman'));
  assert.ok(U_MINH_CONFIG.monsterSpawns.some((s) => s.kind === 'ghost_mage'));
  assert.equal(getRegionAt(U_MINH_CONFIG.safeCenter.x, U_MINH_CONFIG.safeCenter.y, 'u_minh_co_thanh').isSafeZone, true);
  assert.equal(getRegionAt(U_MINH_CONFIG.bossAltarCenter.x, U_MINH_CONFIG.bossAltarCenter.y, 'u_minh_co_thanh').id, 'diem_la_dan');

  // High-tier Boss HP scaling strictly climbs across Zones 4 -> 5 -> 6
  const boss4 = getEnemyStats('poison_serpent_boss');
  const boss5 = getEnemyStats('thunder_emperor_boss');
  const boss6 = getEnemyStats('ghost_king_boss');
  assert.ok(boss5.hp > boss4.hp && boss6.hp > boss5.hp, 'Zone 5 & 6 Boss HP should scale upward');

  // Ambient Wildlife: Zone 5 (Lôi Ưng + Linh Hồ Lôi Điện) & Zone 6 (Quạ Đêm startled into flight + Bướm U Hỏa)
  const wildlife = new AmbientWildlifeManager('loi_minh_son_mach');
  const z5Kinds = new Set(wildlife.critters.map((c) => c.kind));
  assert.equal(z5Kinds.has('thunder_eagle'), true);
  assert.equal(z5Kinds.has('thunder_fox'), true);

  wildlife.loadZone('u_minh_co_thanh');
  const z6Kinds = new Set(wildlife.critters.map((c) => c.kind));
  assert.equal(z6Kinds.has('night_crow'), true);
  assert.equal(z6Kinds.has('ghost_butterfly'), true);
  const crow = wildlife.critters.find((c) => c.kind === 'night_crow')!;
  assert.equal(crow.state, 'idle');
  wildlife.update(0.05, crow.x + 20, crow.y + 10, 0.1);
  assert.equal(crow.state, 'fly', 'Quạ Đêm should startle and take flight when player approaches');

  // NetworkManager Hóa Thần (Zone 5) & Luyện Hư (Zone 6) bots
  const net = new NetworkManager();
  net.connect('local_player', 'Thanh Phong');
  net.switchZone('loi_minh_son_mach');
  const bots5 = net.getRemotePlayers();
  assert.equal(bots5.length, 7);
  assert.ok(bots5.every((b) => b.realmName === 'Hóa Thần'));

  net.switchZone('u_minh_co_thanh');
  const bots6 = net.getRemotePlayers();
  assert.equal(bots6.length, 7);
  assert.ok(bots6.every((b) => b.realmName === 'Luyện Hư'));
  net.disconnect();
});





