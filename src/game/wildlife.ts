import { isInViewport } from './rules';
import type { PlayableZoneId } from './types';

export type WildlifeKind =
  | 'crane'
  | 'deer'
  | 'koi'
  | 'butterfly'
  | 'snow_fox'
  | 'snow_owl'
  | 'fire_bird'
  | 'fire_lizard'
  | 'spirit_toad'
  | 'venom_dragonfly'
  | 'thunder_eagle'
  | 'thunder_fox'
  | 'night_crow'
  | 'ghost_butterfly';

export interface AmbientCritter {
  id: string;
  kind: WildlifeKind;
  x: number;
  y: number;
  homeX: number;
  homeY: number;
  vx: number;
  vy: number;
  facingLeft: boolean;
  phase: number;
  state: 'idle' | 'wander' | 'flee' | 'fly';
  stateTimer: number;
  altitude: number;
  accentColor: string;
  orbitRadius: number;
}

/**
 * Purely atmospheric wildlife living across all 4 playable Lower Realm zones.
 * Completely decoupled from combat enemies so players can NEVER target or attack them.
 */
export class AmbientWildlifeManager {
  public critters: AmbientCritter[] = [];
  private zoneId: PlayableZoneId = 'thanh_van_chau';

  constructor(zoneId: PlayableZoneId = 'thanh_van_chau') {
    this.loadZone(zoneId);
  }

  public loadZone(zoneId: PlayableZoneId): void {
    this.zoneId = zoneId;
    this.critters = [];

    if (zoneId === 'thanh_van_chau') {
      // 1. White Spirit Cranes (Tiên Hạc) — near Hồ Sen & soaring over Thanh Vân Trấn!
      const cranes: Array<{ x: number; y: number; fly: boolean; phase: number }> = [
        { x: 2292, y: 2856, fly: false, phase: 0.4 },
        { x: 2188, y: 2898, fly: false, phase: 2.1 },
        { x: 2740, y: 2490, fly: true, phase: 1.2 },
        { x: 2940, y: 2340, fly: true, phase: 4.5 },
      ];
      cranes.forEach((c, idx) => {
        this.critters.push({
          id: `tv_crane_${idx}`,
          kind: 'crane',
          x: c.x,
          y: c.y,
          homeX: c.x,
          homeY: c.y,
          vx: c.fly ? 46 : 0,
          vy: c.fly ? -14 : 0,
          facingLeft: false,
          phase: c.phase,
          state: c.fly ? 'fly' : 'idle',
          stateTimer: 4 + idx * 1.8,
          altitude: c.fly ? 58 + idx * 10 : 0,
          accentColor: '#f8fafc',
          orbitRadius: 360,
        });
      });

      // 2. White Spirit Deer (Linh Lộc)
      const deerSpots: Array<[number, number]> = [
        [1880, 2320],
        [1820, 2780],
        [3520, 2340],
        [3490, 2820],
        [2440, 1980],
      ];
      deerSpots.forEach(([x, y], idx) => {
        this.critters.push({
          id: `tv_deer_${idx}`,
          kind: 'deer',
          x,
          y,
          homeX: x,
          homeY: y,
          vx: 0,
          vy: 0,
          facingLeft: idx % 2 === 1,
          phase: idx * 1.3,
          state: 'idle',
          stateTimer: 1.5 + idx * 0.7,
          altitude: 0,
          accentColor: '#f8fafc',
          orbitRadius: 150,
        });
      });

      // 3. Koi Fish inside Hồ Sen & eastern mountain stream
      const koiColors = ['#ef4444', '#fb923c', '#f8fafc', '#f43f5e', '#facc15', '#ef4444'];
      for (let i = 0; i < 4; i++) {
        this.critters.push({
          id: `tv_koi_pond_${i}`,
          kind: 'koi',
          x: 2236 + Math.cos(i * 1.6) * 14,
          y: 2834 + Math.sin(i * 1.6) * 6,
          homeX: 2236,
          homeY: 2834,
          vx: 0,
          vy: 0,
          facingLeft: false,
          phase: i * 1.57,
          state: 'wander',
          stateTimer: 99,
          altitude: 0,
          accentColor: koiColors[i],
          orbitRadius: 15,
        });
      }
      for (let i = 0; i < 2; i++) {
        this.critters.push({
          id: `tv_koi_stream_${i}`,
          kind: 'koi',
          x: 4544,
          y: 2490 + i * 130,
          homeX: 4544,
          homeY: 2490 + i * 130,
          vx: 0,
          vy: 0,
          facingLeft: false,
          phase: i * 2.5,
          state: 'wander',
          stateTimer: 99,
          altitude: 0,
          accentColor: koiColors[4 + i],
          orbitRadius: 22,
        });
      }

      // 4. Glowing Spirit Butterflies around Thanh Vân Trấn
      const butterflySpots: Array<[number, number, string]> = [
        [2310, 2170, '#f9a8d4'],
        [3130, 2170, '#5eead4'],
        [2720, 2540, '#fef08a'],
        [2980, 2450, '#5eead4'],
        [2460, 2740, '#fb923c'],
        [2980, 2760, '#fef08a'],
        [2120, 2810, '#f472b6'],
        [2580, 2440, '#67e8f9'],
      ];
      butterflySpots.forEach(([x, y, color], idx) => {
        this.critters.push({
          id: `tv_butterfly_${idx}`,
          kind: 'butterfly',
          x,
          y,
          homeX: x,
          homeY: y,
          vx: 0,
          vy: 0,
          facingLeft: false,
          phase: idx * 0.9,
          state: 'fly',
          stateTimer: 99,
          altitude: 16 + (idx % 3) * 6,
          accentColor: color,
          orbitRadius: 42,
        });
      });
    } else if (zoneId === 'huyen_bang_coc') {
      // Zone 2: Huyền Băng Cốc — Snow Foxes (Tuyết Hồ) & Snow Owls (Cú Tuyết)
      const foxSpots: Array<[number, number]> = [
        [1420, 2540],
        [1820, 2240],
        [2180, 2380],
        [3020, 1780],
        [3620, 2460],
        [4520, 2320],
      ];
      foxSpots.forEach(([x, y], idx) => {
        this.critters.push({
          id: `hb_fox_${idx}`,
          kind: 'snow_fox',
          x,
          y,
          homeX: x,
          homeY: y,
          vx: 0,
          vy: 0,
          facingLeft: idx % 2 === 0,
          phase: idx * 1.4,
          state: 'idle',
          stateTimer: 1.2 + idx * 0.5,
          altitude: 0,
          accentColor: '#f8fafc',
          orbitRadius: 130,
        });
      });

      const owlSpots: Array<[number, number]> = [
        [1460, 2220],
        [1710, 2225],
        [3040, 1525],
        [3200, 1525],
      ];
      owlSpots.forEach(([x, y], idx) => {
        this.critters.push({
          id: `hb_owl_${idx}`,
          kind: 'snow_owl',
          x,
          y,
          homeX: x,
          homeY: y,
          vx: 0,
          vy: 0,
          facingLeft: idx % 2 === 1,
          phase: idx * 1.9,
          state: 'idle',
          stateTimer: 2.5 + idx,
          altitude: 0,
          accentColor: '#e0f2fe',
          orbitRadius: 40,
        });
      });
    } else if (zoneId === 'xich_hoa_hoang_mac') {
      // Zone 3: Xích Hỏa Hoang Mạc — Soaring Hỏa Tước (Fire Birds) & Darting Thằn Lằn Lửa (Fire Lizards)
      const fireBirdSpots: Array<[number, number]> = [
        [1640, 2360],
        [2420, 2240],
        [3260, 1880],
        [4180, 2440],
        [3160, 1180],
      ];
      fireBirdSpots.forEach(([x, y], idx) => {
        this.critters.push({
          id: `xh_fire_bird_${idx}`,
          kind: 'fire_bird',
          x,
          y,
          homeX: x,
          homeY: y,
          vx: 54,
          vy: -12,
          facingLeft: false,
          phase: idx * 1.5,
          state: 'fly',
          stateTimer: 99,
          altitude: 56 + (idx % 3) * 12,
          accentColor: '#fb923c',
          orbitRadius: 340,
        });
      });

      const lizardSpots: Array<[number, number]> = [
        [1460, 2480],
        [1760, 2460],
        [2040, 2340],
        [2480, 2560],
        [3020, 2260],
        [3760, 2440],
        [4460, 2360],
        [3120, 1660],
      ];
      lizardSpots.forEach(([x, y], idx) => {
        this.critters.push({
          id: `xh_lizard_${idx}`,
          kind: 'fire_lizard',
          x,
          y,
          homeX: x,
          homeY: y,
          vx: 0,
          vy: 0,
          facingLeft: idx % 2 === 0,
          phase: idx * 1.1,
          state: 'idle',
          stateTimer: 1.0 + idx * 0.4,
          altitude: 0,
          accentColor: '#f97316',
          orbitRadius: 120,
        });
      });
    } else if (zoneId === 'van_doc_dam_lay') {
      // Zone 4: Vạn Độc Đầm Lầy — Hopping Cóc Linh (Spirit Toads) & Flitting Chuồn Chuồn Độc (Venom Dragonflies)
      const toadSpots: Array<[number, number]> = [
        [1460, 2470],
        [1740, 2460],
        [2080, 2360],
        [2460, 2580],
        [2960, 2320],
        [3740, 2440],
        [4440, 2380],
        [3140, 1620],
      ];
      toadSpots.forEach(([x, y], idx) => {
        this.critters.push({
          id: `vd_toad_${idx}`,
          kind: 'spirit_toad',
          x,
          y,
          homeX: x,
          homeY: y,
          vx: 0,
          vy: 0,
          facingLeft: idx % 2 === 1,
          phase: idx * 1.3,
          state: 'idle',
          stateTimer: 1.2 + idx * 0.5,
          altitude: 0,
          accentColor: '#4ade80',
          orbitRadius: 110,
        });
      });

      const dragonflySpots: Array<[number, number, string]> = [
        [1580, 2380, '#4ade80'],
        [1780, 2480, '#c084fc'],
        [2160, 2340, '#86efac'],
        [2580, 2540, '#a855f7'],
        [3160, 2400, '#4ade80'],
        [3860, 2420, '#c084fc'],
        [4480, 2440, '#4ade80'],
        [3160, 1460, '#a855f7'],
      ];
      dragonflySpots.forEach(([x, y, color], idx) => {
        this.critters.push({
          id: `vd_dragonfly_${idx}`,
          kind: 'venom_dragonfly',
          x,
          y,
          homeX: x,
          homeY: y,
          vx: 0,
          vy: 0,
          facingLeft: false,
          phase: idx * 0.9,
          state: 'fly',
          stateTimer: 99,
          altitude: 18 + (idx % 3) * 6,
          accentColor: color,
          orbitRadius: 56,
        });
      });
    } else if (zoneId === 'loi_minh_son_mach') {
      // Zone 5: Lôi Minh Sơn Mạch — Soaring Lôi Ưng (Thunder Eagles) & Swift Linh Hồ Lôi Điện (Thunder Foxes)
      const eagleSpots: Array<[number, number]> = [
        [1520, 2340],
        [2380, 2140],
        [3240, 1980],
        [4120, 2420],
        [3140, 1240],
      ];
      eagleSpots.forEach(([x, y], idx) => {
        this.critters.push({
          id: `lm_eagle_${idx}`,
          kind: 'thunder_eagle',
          x,
          y,
          homeX: x,
          homeY: y,
          vx: 58,
          vy: -14,
          facingLeft: false,
          phase: idx * 1.4,
          state: 'fly',
          stateTimer: 99,
          altitude: 62 + (idx % 3) * 14,
          accentColor: '#38bdf8',
          orbitRadius: 360,
        });
      });

      const foxSpots: Array<[number, number]> = [
        [1460, 2480],
        [1840, 2320],
        [2180, 2440],
        [2620, 2560],
        [3080, 2260],
        [3680, 2460],
        [4420, 2360],
        [3160, 1680],
      ];
      foxSpots.forEach(([x, y], idx) => {
        this.critters.push({
          id: `lm_fox_${idx}`,
          kind: 'thunder_fox',
          x,
          y,
          homeX: x,
          homeY: y,
          vx: 0,
          vy: 0,
          facingLeft: idx % 2 === 0,
          phase: idx * 1.2,
          state: 'idle',
          stateTimer: 1.0 + idx * 0.4,
          altitude: 0,
          accentColor: '#a78bfa',
          orbitRadius: 135,
        });
      });
    } else if (zoneId === 'u_minh_co_thanh') {
      // Zone 6: U Minh Cổ Thành — Perched Quạ Đêm (Night Crows that burst into flight!) & Bướm U Hỏa (Ghost Butterflies)
      const crowSpots: Array<[number, number]> = [
        [1470, 2440],
        [1760, 2420],
        [2060, 2340],
        [2320, 2500],
        [2840, 2380],
        [3420, 2440],
        [4240, 2380],
        [3080, 1660],
      ];
      crowSpots.forEach(([x, y], idx) => {
        this.critters.push({
          id: `um_crow_${idx}`,
          kind: 'night_crow',
          x,
          y,
          homeX: x,
          homeY: y,
          vx: 0,
          vy: 0,
          facingLeft: idx % 2 === 1,
          phase: idx * 1.5,
          state: 'idle',
          stateTimer: 2.2 + idx * 0.6,
          altitude: 0,
          accentColor: '#38bdf8',
          orbitRadius: 210,
        });
      });

      // Glowing cyan Ghost Butterflies fluttering around crimson Bỉ Ngạn Hoa along Sông Vong Xuyên
      const ghostButterflies: Array<[number, number, string]> = [
        [2580, 2120, '#38bdf8'],
        [2620, 2460, '#5eead4'],
        [2580, 2760, '#7dd3fc'],
        [3080, 2140, '#2dd4bf'],
        [3090, 2480, '#38bdf8'],
        [3080, 2780, '#67e8f9'],
        [1640, 2480, '#5eead4'],
        [3140, 1520, '#38bdf8'],
        [4120, 2360, '#2dd4bf'],
      ];
      ghostButterflies.forEach(([x, y, color], idx) => {
        this.critters.push({
          id: `um_butterfly_${idx}`,
          kind: 'ghost_butterfly',
          x,
          y,
          homeX: x,
          homeY: y,
          vx: 0,
          vy: 0,
          facingLeft: false,
          phase: idx * 0.85,
          state: 'fly',
          stateTimer: 99,
          altitude: 16 + (idx % 3) * 6,
          accentColor: color,
          orbitRadius: 54,
        });
      });
    }
  }

  public getZoneId(): PlayableZoneId {
    return this.zoneId;
  }

  public update(dt: number, playerX: number, playerY: number, time: number): void {
    const safeDt = Math.min(0.05, Math.max(0.001, dt));

    for (let i = 0; i < this.critters.length; i++) {
      const c = this.critters[i];
      c.phase += safeDt * 3.4;

      if (c.kind === 'koi') {
        const ang = time * 0.72 + c.phase * 0.28;
        const prevX = c.x;
        c.x = c.homeX + Math.cos(ang) * c.orbitRadius;
        c.y = c.homeY + Math.sin(ang * 1.35) * (c.orbitRadius * 0.44);
        c.facingLeft = c.x < prevX;
        continue;
      }

      if (c.kind === 'butterfly' || c.kind === 'venom_dragonfly' || c.kind === 'ghost_butterfly') {
        const speed = c.kind === 'venom_dragonfly' ? 1.65 : c.kind === 'ghost_butterfly' ? 1.25 : 1.15;
        const ang = time * speed + c.phase * 0.35;
        const prevX = c.x;
        c.x = c.homeX + Math.cos(ang) * c.orbitRadius * Math.cos(ang * 0.5);
        c.y = c.homeY + Math.sin(ang * 1.2) * (c.orbitRadius * 0.65);
        c.altitude = 16 + Math.sin(time * 5.0 + c.phase) * 5;
        c.facingLeft = c.x < prevX;
        continue;
      }

      if (c.kind === 'fire_bird' || c.kind === 'thunder_eagle') {
        const ang = time * (c.kind === 'thunder_eagle' ? 0.28 : 0.32) + c.phase * 0.25;
        const prevX = c.x;
        c.x = c.homeX + Math.cos(ang) * c.orbitRadius;
        c.y = c.homeY + Math.sin(ang * 0.85) * (c.orbitRadius * 0.58);
        c.altitude = (c.kind === 'thunder_eagle' ? 64 : 56) + Math.sin(time * 2.8 + c.phase) * 9;
        c.facingLeft = c.x < prevX;
        continue;
      }

      if (c.kind === 'night_crow') {
        const distP = Math.hypot(playerX - c.x, playerY - c.y);
        if (c.state !== 'fly' && distP < 128) {
          // Startled! Flaps up and flies away in an eerie arc
          const away = Math.atan2(c.y - playerY, c.x - playerX) + (i % 2 === 0 ? 0.35 : -0.35);
          c.state = 'fly';
          c.stateTimer = 3.2;
          c.vx = Math.cos(away) * 145;
          c.vy = Math.sin(away) * 145;
          c.facingLeft = c.vx < 0;
        }
        if (c.state === 'fly') {
          c.stateTimer -= safeDt;
          c.x += c.vx * safeDt;
          c.y += c.vy * safeDt;
          if (c.stateTimer > 1.2) {
            c.altitude = Math.min(54, c.altitude + safeDt * 68);
          } else {
            // Circle smoothly back toward home perch
            const dx = c.homeX - c.x;
            const dy = c.homeY - c.y;
            const d = Math.hypot(dx, dy);
            if (d > 14) {
              c.vx = (dx / d) * 115;
              c.vy = (dy / d) * 115;
              c.facingLeft = c.vx < 0;
            }
            c.altitude = Math.max(0, c.altitude - safeDt * 48);
            if (d < 22 && c.altitude <= 2) {
              c.state = 'idle';
              c.vx = 0;
              c.vy = 0;
              c.altitude = 0;
              c.stateTimer = 2.4;
            }
          }
        } else {
          c.stateTimer -= safeDt;
          if (c.stateTimer <= 0) {
            c.facingLeft = !c.facingLeft;
            c.stateTimer = 2.2 + (i % 3) * 0.8;
          }
        }
        continue;
      }

      if (c.kind === 'crane') {
        if (c.state === 'fly') {
          const ang = time * 0.24 + c.phase * 0.2;
          const prevX = c.x;
          c.x = c.homeX + Math.cos(ang) * c.orbitRadius;
          c.y = c.homeY + Math.sin(ang * 0.85) * (c.orbitRadius * 0.6);
          c.altitude = 56 + Math.sin(time * 2.2 + c.phase) * 8;
          c.facingLeft = c.x < prevX;
        } else {
          const distP = Math.hypot(playerX - c.x, playerY - c.y);
          c.stateTimer -= safeDt;
          if (distP < 72) {
            const ang = Math.atan2(c.y - playerY, c.x - playerX);
            c.vx = Math.cos(ang) * 56;
            c.vy = Math.sin(ang) * 56;
            c.x += c.vx * safeDt;
            c.y += c.vy * safeDt;
            c.altitude = Math.min(18, c.altitude + safeDt * 45);
            c.facingLeft = c.vx < 0;
          } else {
            c.altitude = Math.max(0, c.altitude - safeDt * 40);
            if (c.stateTimer <= 0) {
              const targetX = c.homeX + Math.cos(c.phase) * 28;
              const targetY = c.homeY + Math.sin(c.phase * 0.7) * 18;
              const dx = targetX - c.x;
              const dy = targetY - c.y;
              const d = Math.hypot(dx, dy);
              c.vx = d > 4 ? (dx / d) * 22 : 0;
              c.vy = d > 4 ? (dy / d) * 22 : 0;
              c.stateTimer = 2.4;
            }
            c.x += c.vx * safeDt;
            c.y += c.vy * safeDt;
            if (Math.abs(c.vx) > 2) c.facingLeft = c.vx < 0;
          }
        }
        continue;
      }

      if (
        c.kind === 'deer' ||
        c.kind === 'snow_fox' ||
        c.kind === 'fire_lizard' ||
        c.kind === 'spirit_toad' ||
        c.kind === 'thunder_fox'
      ) {
        const distP = Math.hypot(playerX - c.x, playerY - c.y);
        const fleeRadius = c.kind === 'deer' ? 118 : c.kind === 'thunder_fox' ? 112 : 96;
        const fleeSpeed =
          c.kind === 'thunder_fox'
            ? 148
            : c.kind === 'fire_lizard'
              ? 132
              : c.kind === 'deer'
                ? 105
                : c.kind === 'spirit_toad'
                  ? 84
                  : 96;

        if (distP < fleeRadius) {
          c.state = 'flee';
          c.stateTimer = 1.25;
          const awayAng = Math.atan2(c.y - playerY, c.x - playerX);
          c.vx = Math.cos(awayAng) * fleeSpeed;
          c.vy = Math.sin(awayAng) * fleeSpeed;
        } else {
          c.stateTimer -= safeDt;
          if (c.state === 'flee' && c.stateTimer <= 0) {
            c.state = 'idle';
            c.vx = 0;
            c.vy = 0;
            c.stateTimer = 1.8;
          } else if (c.state !== 'flee' && c.stateTimer <= 0) {
            const distHome = Math.hypot(c.homeX - c.x, c.homeY - c.y);
            if (distHome > c.orbitRadius) {
              const backAng = Math.atan2(c.homeY - c.y, c.homeX - c.x);
              c.state = 'wander';
              c.vx = Math.cos(backAng) * 38;
              c.vy = Math.sin(backAng) * 38;
              c.stateTimer = 2.2;
            } else if (c.state === 'idle') {
              const wanderAng = (c.phase * 1.7) % (Math.PI * 2);
              const spd = c.kind === 'fire_lizard' ? 54 : 30;
              c.state = 'wander';
              c.vx = Math.cos(wanderAng) * spd;
              c.vy = Math.sin(wanderAng) * spd;
              c.stateTimer = c.kind === 'spirit_toad' ? 0.9 : 1.6;
            } else {
              c.state = 'idle';
              c.vx = 0;
              c.vy = 0;
              c.stateTimer = 2.2;
            }
          }
        }

        c.x += c.vx * safeDt;
        c.y += c.vy * safeDt;
        if (Math.abs(c.vx) > 2) c.facingLeft = c.vx < 0;
        continue;
      }

      if (c.kind === 'snow_owl') {
        c.stateTimer -= safeDt;
        if (c.stateTimer <= 0) {
          c.facingLeft = !c.facingLeft;
          c.stateTimer = 2.6 + (i % 3) * 0.9;
        }
      }
    }
  }

  public drawWaterCritters(
    ctx: CanvasRenderingContext2D,
    time: number,
    filter: 'pond' | 'stream' | 'all' = 'all',
    camX = 0,
    camY = 0,
    viewW = 99999,
    viewH = 99999
  ): void {
    for (let i = 0; i < this.critters.length; i++) {
      const c = this.critters[i];
      if (c.kind !== 'koi') continue;
      if (filter === 'pond' && !c.id.includes('pond')) continue;
      if (filter === 'stream' && !c.id.includes('stream')) continue;
      if (!isInViewport(c.x, c.y, camX, camY, viewW, viewH, 160)) continue;

      const rx = Math.round(c.x);
      const ry = Math.round(c.y);
      const wiggle = Math.sin(time * 9 + c.phase) * 1.5;

      ctx.save();
      ctx.translate(rx, ry);
      if (c.facingLeft) ctx.scale(-1, 1);
      ctx.strokeStyle = 'rgba(224, 242, 254, 0.35)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.ellipse(0, 1, 7 + Math.sin(time * 4 + c.phase) * 1.5, 3, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = '#f8fafc';
      ctx.fillRect(-4, -2, 8, 4);
      ctx.fillStyle = c.accentColor;
      ctx.fillRect(-2, -2, 5, 3);
      ctx.fillStyle = c.accentColor;
      ctx.fillRect(-7, Math.round(-1 + wiggle), 3, 2);
      ctx.restore();
    }
  }

  public drawGroundCritter(ctx: CanvasRenderingContext2D, c: AmbientCritter, time: number): void {
    const rx = Math.round(c.x);
    const ry = Math.round(c.y);

    if (c.kind === 'crane') {
      ctx.fillStyle = 'rgba(0,0,0,0.22)';
      ctx.beginPath();
      ctx.ellipse(rx, ry + 2, 8, 3.5, 0, 0, Math.PI * 2);
      ctx.fill();

      const yOff = -Math.round(c.altitude);
      const wingFlap = c.altitude > 2 ? Math.sin(time * 13 + c.phase) * 4 : 0;
      ctx.save();
      ctx.translate(rx, ry + yOff);
      if (c.facingLeft) ctx.scale(-1, 1);
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(-2, -6, 1, 7);
      ctx.fillRect(2, -6, 1, 7);
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(-7, -11, 4, 4);
      ctx.fillStyle = '#f8fafc';
      ctx.fillRect(-5, -13, 11, 7);
      ctx.fillStyle = '#e2e8f0';
      ctx.fillRect(-4, Math.round(-13 - wingFlap), 8, 4);
      ctx.fillStyle = '#f8fafc';
      ctx.fillRect(4, -20, 3, 9);
      ctx.fillStyle = '#ef4444';
      ctx.fillRect(4, -21, 3, 2);
      ctx.fillStyle = '#facc15';
      ctx.fillRect(7, -19, 4, 2);
      ctx.restore();
      return;
    }

    if (c.kind === 'deer') {
      const moving = Math.hypot(c.vx, c.vy) > 5;
      const stride = moving ? Math.sin(time * (c.state === 'flee' ? 16 : 8) + c.phase) * 2.5 : 0;
      ctx.fillStyle = 'rgba(0,0,0,0.24)';
      ctx.beginPath();
      ctx.ellipse(rx, ry + 2, 11, 4.5, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.save();
      ctx.translate(rx, ry);
      if (c.facingLeft) ctx.scale(-1, 1);
      ctx.fillStyle = '#cbd5e1';
      ctx.fillRect(Math.round(-6 + stride), -6, 2, 7);
      ctx.fillRect(Math.round(-2 - stride), -6, 2, 7);
      ctx.fillRect(Math.round(3 + stride), -6, 2, 7);
      ctx.fillRect(Math.round(6 - stride), -6, 2, 7);
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(-8, -14, 16, 9);
      ctx.fillStyle = '#f8fafc';
      ctx.fillRect(-7, -13, 14, 7);
      ctx.fillStyle = '#ccfbf1';
      ctx.fillRect(-4, -12, 8, 3);
      ctx.fillStyle = '#f8fafc';
      ctx.fillRect(-9, -13, 2, 3);
      ctx.fillStyle = '#f8fafc';
      ctx.fillRect(5, -20, 4, 8);
      ctx.fillRect(6, -21, 6, 4);
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(9, -20, 1, 1);
      ctx.fillStyle = '#facc15';
      ctx.fillRect(6, -25, 2, 4);
      ctx.fillRect(4, -26, 2, 2);
      ctx.fillRect(8, -26, 2, 2);
      ctx.restore();
      return;
    }

    if (c.kind === 'snow_fox') {
      const moving = Math.hypot(c.vx, c.vy) > 4;
      const hop = moving ? Math.abs(Math.sin(time * 12 + c.phase)) * 4 : 0;
      ctx.fillStyle = 'rgba(15, 23, 42, 0.22)';
      ctx.beginPath();
      ctx.ellipse(rx, ry + 2, 8, 3, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.save();
      ctx.translate(rx, Math.round(ry - hop));
      if (c.facingLeft) ctx.scale(-1, 1);
      ctx.fillStyle = '#bae6fd';
      ctx.fillRect(-10, -8, 6, 4);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(-9, -7, 4, 2);
      ctx.fillStyle = '#e0f2fe';
      ctx.fillRect(-5, -8, 10, 6);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(-4, -7, 8, 4);
      ctx.fillStyle = '#94a3b8';
      ctx.fillRect(-4, -2, 2, 3);
      ctx.fillRect(3, -2, 2, 3);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(4, -11, 5, 5);
      ctx.fillRect(4, -13, 2, 2);
      ctx.fillRect(7, -13, 2, 2);
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(7, -9, 1, 1);
      ctx.fillRect(9, -8, 1, 1);
      ctx.restore();
      return;
    }

    if (c.kind === 'snow_owl') {
      const bob = Math.sin(time * 2.5 + c.phase) * 0.8;
      ctx.fillStyle = 'rgba(15, 23, 42, 0.22)';
      ctx.beginPath();
      ctx.ellipse(rx, ry + 1, 6, 2.5, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.save();
      ctx.translate(rx, Math.round(ry + bob));
      if (c.facingLeft) ctx.scale(-1, 1);
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(-5, -13, 10, 12);
      ctx.fillStyle = '#f8fafc';
      ctx.fillRect(-4, -12, 8, 10);
      ctx.fillStyle = '#cbd5e1';
      ctx.fillRect(-4, -8, 3, 5);
      ctx.fillRect(1, -8, 3, 5);
      ctx.fillStyle = '#facc15';
      ctx.fillRect(-3, -11, 2, 2);
      ctx.fillRect(1, -11, 2, 2);
      ctx.fillStyle = '#f97316';
      ctx.fillRect(-1, -9, 2, 2);
      ctx.restore();
      return;
    }

    if (c.kind === 'fire_lizard') {
      // Tiny glowing crimson-orange Fire Lizard (Thằn Lằn Lửa) darting over desert sand
      const moving = Math.hypot(c.vx, c.vy) > 4;
      const wiggle = moving ? Math.sin(time * 22 + c.phase) * 2 : 0;
      ctx.fillStyle = 'rgba(0,0,0,0.24)';
      ctx.beginPath();
      ctx.ellipse(rx, ry + 2, 8, 3, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.save();
      ctx.translate(rx, ry);
      if (c.facingLeft) ctx.scale(-1, 1);
      // Glowing flame-tip tail
      ctx.fillStyle = '#dc2626';
      ctx.fillRect(-10, Math.round(-4 + wiggle), 6, 3);
      ctx.fillStyle = '#fde047';
      ctx.fillRect(-12, Math.round(-5 + wiggle), 3, 3);
      // Body & legs
      ctx.fillStyle = '#7c2d12';
      ctx.fillRect(-5, -6, 10, 5);
      ctx.fillStyle = '#f97316';
      ctx.fillRect(-4, -5, 8, 3);
      ctx.fillStyle = '#fbbf24';
      ctx.fillRect(-2, -5, 4, 1);
      // Head & tiny bright eye
      ctx.fillStyle = '#ea580c';
      ctx.fillRect(4, -7, 5, 4);
      ctx.fillStyle = '#fef08a';
      ctx.fillRect(7, -6, 1, 1);
      ctx.restore();
      return;
    }

    if (c.kind === 'spirit_toad') {
      // Glowing emerald Spirit Toad (Cóc Linh) hopping near poison shorelines
      const moving = Math.hypot(c.vx, c.vy) > 4;
      const hop = moving ? Math.abs(Math.sin(time * 10 + c.phase)) * 7 : 0;
      ctx.fillStyle = 'rgba(0,0,0,0.26)';
      ctx.beginPath();
      ctx.ellipse(rx, ry + 2, 8, 3.5, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.save();
      ctx.translate(rx, Math.round(ry - hop));
      if (c.facingLeft) ctx.scale(-1, 1);
      ctx.fillStyle = '#064e3b';
      ctx.fillRect(-6, -8, 12, 8);
      ctx.fillStyle = '#16a34a';
      ctx.fillRect(-5, -7, 10, 6);
      // Bioluminescent dorsal spots
      ctx.fillStyle = '#86efac';
      ctx.fillRect(-3, -6, 3, 2);
      ctx.fillRect(1, -5, 2, 2);
      // Bulging golden toad eyes
      ctx.fillStyle = '#fde047';
      ctx.fillRect(2, -10, 3, 3);
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(3, -9, 1, 1);
      ctx.restore();
      return;
    }

    if (c.kind === 'thunder_fox') {
      // Agile violet-cyan Linh Hồ Lôi Điện darting around thunder pillars
      const moving = Math.hypot(c.vx, c.vy) > 4;
      const hop = moving ? Math.abs(Math.sin(time * 15 + c.phase)) * 4.5 : 0;
      ctx.fillStyle = 'rgba(15, 23, 42, 0.26)';
      ctx.beginPath();
      ctx.ellipse(rx, ry + 2, 8, 3, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.save();
      ctx.translate(rx, Math.round(ry - hop));
      if (c.facingLeft) ctx.scale(-1, 1);
      // Crackling electric tail
      ctx.fillStyle = '#7c3aed';
      ctx.fillRect(-11, -9, 7, 4);
      ctx.fillStyle = '#38bdf8';
      ctx.fillRect(-12, -8, 4, 2);
      // Sleek violet body
      ctx.fillStyle = '#4c1d95';
      ctx.fillRect(-5, -8, 10, 6);
      ctx.fillStyle = '#a78bfa';
      ctx.fillRect(-4, -7, 8, 4);
      ctx.fillStyle = '#38bdf8';
      ctx.fillRect(-4, -2, 2, 3);
      ctx.fillRect(3, -2, 2, 3);
      // Pointed ears & glowing cyan eyes
      ctx.fillStyle = '#c4b5fd';
      ctx.fillRect(4, -11, 5, 5);
      ctx.fillRect(4, -14, 2, 3);
      ctx.fillRect(7, -14, 2, 3);
      ctx.fillStyle = '#67e8f9';
      ctx.fillRect(7, -9, 2, 1);
      ctx.restore();
      return;
    }

    if (c.kind === 'night_crow' && c.state !== 'fly') {
      // Perched raven-black Quạ Đêm with eerie pale-cyan eye glint
      const bob = Math.sin(time * 3 + c.phase) * 0.8;
      ctx.fillStyle = 'rgba(0,0,0,0.28)';
      ctx.beginPath();
      ctx.ellipse(rx, ry + 1, 6, 2.5, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.save();
      ctx.translate(rx, Math.round(ry + bob));
      if (c.facingLeft) ctx.scale(-1, 1);
      ctx.fillStyle = '#090d14';
      ctx.fillRect(-5, -10, 10, 8);
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(-4, -9, 7, 5);
      ctx.fillStyle = '#090d14';
      ctx.fillRect(3, -13, 5, 5);
      ctx.fillStyle = '#64748b';
      ctx.fillRect(8, -11, 3, 2);
      ctx.fillStyle = '#38bdf8';
      ctx.fillRect(6, -12, 1, 1);
      ctx.restore();
    }
  }

  public drawSkyCritters(
    ctx: CanvasRenderingContext2D,
    time: number,
    camX = 0,
    camY = 0,
    viewW = 99999,
    viewH = 99999
  ): void {
    for (let i = 0; i < this.critters.length; i++) {
      const c = this.critters[i];
      if (!isInViewport(c.x, c.y, camX, camY, viewW, viewH, 240)) continue;

      if (c.kind === 'crane' && c.state === 'fly') {
        const rx = Math.round(c.x);
        const ry = Math.round(c.y);
        ctx.fillStyle = 'rgba(0, 0, 0, 0.16)';
        ctx.beginPath();
        ctx.ellipse(rx, ry + 12, 12, 5, 0, 0, Math.PI * 2);
        ctx.fill();

        const wingBeat = Math.sin(time * 7.5 + c.phase) * 6;
        ctx.save();
        ctx.translate(rx, Math.round(ry - c.altitude));
        if (c.facingLeft) ctx.scale(-1, 1);
        ctx.fillStyle = '#f8fafc';
        ctx.fillRect(-10, -2, 18, 4);
        ctx.fillRect(-5, Math.round(-8 - wingBeat), 8, Math.max(4, Math.round(7 + wingBeat)));
        ctx.fillRect(-4, Math.round(2), 7, Math.max(3, Math.round(6 - wingBeat * 0.6)));
        ctx.fillStyle = '#0f172a';
        ctx.fillRect(-6, Math.round(-9 - wingBeat), 5, 2);
        ctx.fillRect(-11, -1, 3, 2);
        ctx.fillStyle = '#ef4444';
        ctx.fillRect(6, -3, 2, 2);
        ctx.fillStyle = '#facc15';
        ctx.fillRect(8, -2, 4, 2);
        ctx.restore();
      } else if (c.kind === 'fire_bird') {
        // Soaring Hỏa Tước (Fire Bird) with flaming orange-gold tail plumes!
        const rx = Math.round(c.x);
        const ry = Math.round(c.y);
        ctx.fillStyle = 'rgba(0, 0, 0, 0.18)';
        ctx.beginPath();
        ctx.ellipse(rx, ry + 12, 11, 4.5, 0, 0, Math.PI * 2);
        ctx.fill();

        const wingBeat = Math.sin(time * 9.5 + c.phase) * 6;
        ctx.save();
        ctx.translate(rx, Math.round(ry - c.altitude));
        if (c.facingLeft) ctx.scale(-1, 1);
        // Trailing golden flame tail
        ctx.fillStyle = '#f97316';
        ctx.fillRect(-15, -1, 8, 3);
        ctx.fillStyle = '#fde047';
        ctx.fillRect(-19, 0, 5, 2);
        // Fiery wings & body
        ctx.fillStyle = '#dc2626';
        ctx.fillRect(-7, -2, 14, 4);
        ctx.fillStyle = '#fb923c';
        ctx.fillRect(-4, Math.round(-8 - wingBeat), 7, Math.max(4, Math.round(7 + wingBeat)));
        ctx.fillRect(-3, Math.round(2), 6, Math.max(3, Math.round(6 - wingBeat * 0.6)));
        ctx.fillStyle = '#fef08a';
        ctx.fillRect(6, -2, 4, 2);
        ctx.restore();
      } else if (c.kind === 'thunder_eagle') {
        // Soaring Lôi Ưng with electric-cyan wing edges + ground shadow!
        const rx = Math.round(c.x);
        const ry = Math.round(c.y);
        ctx.fillStyle = 'rgba(0, 0, 0, 0.20)';
        ctx.beginPath();
        ctx.ellipse(rx, ry + 14, 13, 5, 0, 0, Math.PI * 2);
        ctx.fill();

        const wingBeat = Math.sin(time * 8.2 + c.phase) * 6;
        ctx.save();
        ctx.translate(rx, Math.round(ry - c.altitude));
        if (c.facingLeft) ctx.scale(-1, 1);
        // Dark storm-violet body & wide swept wings
        ctx.fillStyle = '#1e1b4b';
        ctx.fillRect(-10, -2, 18, 4);
        ctx.fillStyle = '#4c1d95';
        ctx.fillRect(-5, Math.round(-9 - wingBeat), 9, Math.max(4, Math.round(8 + wingBeat)));
        ctx.fillRect(-4, 2, 8, Math.max(3, Math.round(6 - wingBeat * 0.6)));
        // Glowing electric-cyan wing outline & golden beak
        ctx.fillStyle = '#38bdf8';
        ctx.fillRect(-6, Math.round(-10 - wingBeat), 10, 2);
        ctx.fillRect(-12, -1, 4, 2);
        ctx.fillStyle = '#fde047';
        ctx.fillRect(8, -2, 4, 2);
        ctx.restore();
      } else if (c.kind === 'night_crow' && c.state === 'fly') {
        // Flapping Quạ Đêm soaring away from the player!
        const rx = Math.round(c.x);
        const ry = Math.round(c.y);
        ctx.fillStyle = 'rgba(0, 0, 0, 0.18)';
        ctx.beginPath();
        ctx.ellipse(rx, ry + 8, 8, 3.5, 0, 0, Math.PI * 2);
        ctx.fill();

        const wingBeat = Math.sin(time * 15 + c.phase) * 5;
        ctx.save();
        ctx.translate(rx, Math.round(ry - c.altitude));
        if (c.facingLeft) ctx.scale(-1, 1);
        ctx.fillStyle = '#090d14';
        ctx.fillRect(-6, -2, 12, 4);
        ctx.fillRect(-3, Math.round(-7 - wingBeat), 6, Math.max(3, Math.round(6 + wingBeat)));
        ctx.fillRect(-2, 2, 5, Math.max(2, Math.round(5 - wingBeat * 0.5)));
        ctx.fillStyle = '#38bdf8';
        ctx.fillRect(5, -2, 2, 1);
        ctx.restore();
      } else if (c.kind === 'butterfly' || c.kind === 'venom_dragonfly' || c.kind === 'ghost_butterfly') {
        const rx = Math.round(c.x);
        const ry = Math.round(c.y - c.altitude);
        const flutter = Math.abs(Math.sin(time * (c.kind === 'venom_dragonfly' ? 26 : 16) + c.phase));
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        ctx.fillStyle = c.accentColor;
        ctx.globalAlpha = c.kind === 'ghost_butterfly' ? 0.44 : 0.35;
        ctx.beginPath();
        ctx.arc(rx, ry, c.kind === 'ghost_butterfly' ? 6 : 5, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha = 0.95;
        const wingW = Math.max(1, Math.round(2 + flutter * (c.kind === 'venom_dragonfly' ? 4 : 2.5)));
        ctx.fillRect(rx - wingW, ry - 2, wingW, 2);
        ctx.fillRect(rx + 1, ry - 2, wingW, 2);
        ctx.fillStyle = c.kind === 'venom_dragonfly' ? '#bbf7d0' : '#ffffff';
        ctx.fillRect(rx, ry - 1, 1, c.kind === 'venom_dragonfly' ? 4 : 2);
        ctx.restore();
      }
    }
  }
}
