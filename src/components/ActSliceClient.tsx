"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  RotateCcw,
  Sword,
  ShieldAlert,
  Sparkles,
  ArrowRight,
  ArrowLeft,
  CheckCircle2,
  Flame,
  FastForward,
  Compass,
  Trophy,
} from "lucide-react";
import { ACT_SLICE_CONFIGS, getActSliceConfig } from "@/lib/actSliceConfig";

interface RectObstacle {
  x: number;
  y: number;
  w: number;
  h: number;
  kind: "house" | "fence" | "rock" | "hazard";
  label?: string;
}

interface PropNode {
  x: number;
  y: number;
  scale: number;
  layer: "back" | "front";
  phase: number;
}

interface SlashArc {
  x: number;
  y: number;
  angle: number;
  life: number;
  maxLife: number;
  color: string;
  radius: number;
}

interface Shockwave {
  x: number;
  y: number;
  life: number;
  maxLife: number;
  color: string;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  color: string;
  size: number;
}

interface FloatingDmg {
  x: number;
  y: number;
  text: string;
  life: number;
  color: string;
}

interface EnemyEntity {
  id: "miniboss" | "boss";
  name: string;
  x: number;
  y: number;
  hp: number;
  maxHp: number;
  alive: boolean;
  hitFlash: number;
  attackCd: number;
  windup: number;
  vx: number;
  vy: number;
  dmg: number;
  aggroMinX: number;
  minX: number;
  maxX: number;
  radius: number;
  speed: number;
}

interface HeroPreset {
  id: string;
  name: string;
  weapon: string;
  sprite: string;
  qiColor: string;
  qiRgba: string;
  qiHighlight: string;
}

const HERO_PRESETS: HeroPreset[] = [
  {
    id: "chen_xi",
    name: "เฉินซี",
    weapon: "กระบี่หักสะบั้นสวรรค์",
    sprite: "/assets/heroes/chen_xi/idle_front.png",
    qiColor: "#962D2D",
    qiRgba: "150, 45, 45",
    qiHighlight: "248, 113, 113",
  },
  {
    id: "bai_yueling",
    name: "ไป๋เยว่หลิง",
    weapon: "กระบี่หยกเหมันต์",
    sprite: "/assets/heroes/bai_yueling/idle_front.png",
    qiColor: "#0284c7",
    qiRgba: "14, 165, 233",
    qiHighlight: "186, 230, 253",
  },
  {
    id: "ye_shangye",
    name: "เยี่ยซางเยี่ย",
    weapon: "คัมภีร์จอมมารเพลิงสุริยัน",
    sprite: "/assets/heroes/ye_shangye/idle_front.png",
    qiColor: "#b91c1c",
    qiRgba: "220, 38, 38",
    qiHighlight: "251, 191, 36",
  },
];

const WORLD_W = 3000;
const WORLD_H = 720;
const VIEW_W = 1040;
const VIEW_H = 560;
const STORAGE_KEY = "mahadan_cleared_acts_v1";

const PROPS: PropNode[] = [
  { x: 1030, y: 160, scale: 1.0, layer: "back", phase: 0.2 },
  { x: 1170, y: 130, scale: 1.15, layer: "back", phase: 1.1 },
  { x: 1350, y: 170, scale: 0.95, layer: "back", phase: 2.0 },
  { x: 1580, y: 150, scale: 1.1, layer: "back", phase: 0.7 },
  { x: 1760, y: 140, scale: 1.0, layer: "back", phase: 1.8 },
  { x: 1930, y: 170, scale: 1.15, layer: "back", phase: 2.5 },
  { x: 1120, y: 600, scale: 1.2, layer: "front", phase: 0.5 },
  { x: 1380, y: 575, scale: 1.1, layer: "front", phase: 1.4 },
  { x: 1550, y: 615, scale: 1.25, layer: "front", phase: 2.3 },
  { x: 1790, y: 585, scale: 1.15, layer: "front", phase: 0.9 },
  { x: 1950, y: 610, scale: 1.1, layer: "front", phase: 1.7 },
  { x: 1320, y: 390, scale: 0.95, layer: "front", phase: 0.4 },
  { x: 1680, y: 365, scale: 0.95, layer: "front", phase: 1.9 },
];

function buildObstacles(landmarks: [string, string, string]): RectObstacle[] {
  return [
    { x: 90, y: 120, w: 210, h: 145, kind: "house", label: landmarks[0] },
    { x: 430, y: 110, w: 190, h: 135, kind: "house", label: landmarks[1] },
    { x: 140, y: 550, w: 180, h: 110, kind: "house", label: landmarks[2] },
    { x: 60, y: 310, w: 24, h: 210, kind: "fence" },
    { x: 340, y: 240, w: 150, h: 22, kind: "fence" },
    { x: 520, y: 520, w: 220, h: 24, kind: "fence" },
    // Hazard gap separating Zone 1 -> Zone 2 except the Bridge (y: 330..470)
    { x: 810, y: 0, w: 120, h: 330, kind: "hazard" },
    { x: 810, y: 470, w: 120, h: 250, kind: "hazard" },
    // Zone 2 obstacles
    { x: 1080, y: 150, w: 95, h: 75, kind: "rock" },
    { x: 1230, y: 490, w: 110, h: 85, kind: "rock" },
    { x: 1460, y: 200, w: 100, h: 75, kind: "rock" },
    { x: 1640, y: 480, w: 120, h: 90, kind: "rock" },
    { x: 1840, y: 170, w: 95, h: 80, kind: "rock" },
    // Zone 3 arena perimeter
    { x: 2120, y: 90, w: 100, h: 70, kind: "rock" },
    { x: 2650, y: 100, w: 110, h: 75, kind: "rock" },
    { x: 2200, y: 580, w: 115, h: 75, kind: "rock" },
    { x: 2680, y: 575, w: 105, h: 75, kind: "rock" },
  ];
}

function resolveCircleRect(
  cx: number,
  cy: number,
  r: number,
  rect: RectObstacle
): { x: number; y: number } {
  const closestX = Math.max(rect.x, Math.min(cx, rect.x + rect.w));
  const closestY = Math.max(rect.y, Math.min(cy, rect.y + rect.h));
  const dx = cx - closestX;
  const dy = cy - closestY;
  const distSq = dx * dx + dy * dy;
  if (distSq >= r * r) return { x: cx, y: cy };
  const dist = Math.sqrt(distSq) || 0.001;
  const overlap = r - dist;
  return {
    x: cx + (dx / dist) * overlap,
    y: cy + (dy / dist) * overlap,
  };
}

function readClearedActs(): number[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((n) => typeof n === "number") : [];
  } catch {
    return [];
  }
}

function saveClearedAct(actNumber: number): number[] {
  const current = readClearedActs();
  if (!current.includes(actNumber)) {
    const updated = [...current, actNumber].sort((a, b) => a - b);
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
    } catch {
      // Ignore storage quota errors
    }
    return updated;
  }
  return current;
}

export function ActSliceClient({ actNumber }: { actNumber: number }) {
  const router = useRouter();
  const config = getActSliceConfig(actNumber);
  const prevConfig = actNumber > 1 ? getActSliceConfig(actNumber - 1) : null;
  const nextConfig = actNumber < 10 ? getActSliceConfig(actNumber + 1) : null;

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [heroId, setHeroId] = useState<string>("chen_xi");
  const hero = HERO_PRESETS.find((h) => h.id === heroId) ?? HERO_PRESETS[0];

  const [zoneName, setZoneName] = useState(config.zones[0]);
  const [playerHp, setPlayerHp] = useState(560);
  const [miniHp, setMiniHp] = useState(config.minibossHp);
  const [miniAlive, setMiniAlive] = useState(true);
  const [bossHp, setBossHp] = useState(config.bossHp);
  const [bossAlive, setBossAlive] = useState(true);
  const [cleared, setCleared] = useState(false);
  const [clearedActs, setClearedActs] = useState<number[]>([]);
  const [runKey, setRunKey] = useState(0);

  const controlsRef = useRef({
    keys: new Set<string>(),
    attackQueued: false,
    skillQueued: false,
    dashQueued: false,
    warpToArenaQueued: false,
  });

  useEffect(() => {
    setClearedActs(readClearedActs());
  }, [actNumber]);

  const resetRun = () => {
    setZoneName(config.zones[0]);
    setPlayerHp(560);
    setMiniHp(config.minibossHp);
    setMiniAlive(true);
    setBossHp(config.bossHp);
    setBossAlive(true);
    setCleared(false);
    setRunKey((k) => k + 1);
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const obstacles = buildObstacles(config.landmarks);

    const heroImg = new Image();
    heroImg.src = hero.sprite;
    const miniImg = new Image();
    miniImg.src = config.minibossSprite;
    const bossImg = new Image();
    bossImg.src = config.bossSprite;

    const state = {
      px: 195,
      py: 395,
      vx: 0,
      vy: 0,
      facing: 0,
      hp: 560,
      maxHp: 560,
      attackCd: 0,
      skillCd: 0,
      dashCd: 0,
      dashTimer: 0,
      dashAngle: 0,
      invuln: 0,

      enemies: [
        {
          id: "miniboss",
          name: config.minibossName,
          x: 1520,
          y: 380,
          hp: config.minibossHp,
          maxHp: config.minibossHp,
          alive: true,
          hitFlash: 0,
          attackCd: 1.1,
          windup: 0,
          vx: 0,
          vy: 0,
          dmg: Math.max(16, config.bossDmg - 8),
          aggroMinX: 980,
          minX: 1000,
          maxX: 1940,
          radius: 26,
          speed: 120,
        },
        {
          id: "boss",
          name: config.bossName,
          x: 2490,
          y: 380,
          hp: config.bossHp,
          maxHp: config.bossHp,
          alive: true,
          hitFlash: 0,
          attackCd: 1.2,
          windup: 0,
          vx: 0,
          vy: 0,
          dmg: config.bossDmg,
          aggroMinX: 1960,
          minX: 2040,
          maxX: WORLD_W - 80,
          radius: 34,
          speed: 132,
        },
      ] as EnemyEntity[],

      camX: 0,
      time: 0,
      cleared: false,
      slashes: [] as SlashArc[],
      shockwaves: [] as Shockwave[],
      particles: [] as Particle[],
      damages: [] as FloatingDmg[],
    };

    const spawnParticles = (
      x: number,
      y: number,
      color: string,
      count: number,
      speed = 150
    ) => {
      for (let i = 0; i < count; i++) {
        const a = Math.random() * Math.PI * 2;
        const sp = speed * (0.4 + Math.random() * 0.8);
        state.particles.push({
          x,
          y,
          vx: Math.cos(a) * sp,
          vy: Math.sin(a) * sp,
          life: 0.35 + Math.random() * 0.25,
          maxLife: 0.6,
          color,
          size: 2.5 + Math.random() * 3,
        });
      }
    };

    const damageEnemy = (en: EnemyEntity, dmg: number, pushForce: number) => {
      en.hp = Math.max(0, en.hp - dmg);
      en.hitFlash = 0.14;
      const pushAngle = Math.atan2(en.y - state.py, en.x - state.px);
      en.vx = Math.cos(pushAngle) * pushForce;
      en.vy = Math.sin(pushAngle) * pushForce;

      state.damages.push({
        x: en.x,
        y: en.y - 40,
        text: `-${dmg}`,
        life: 0.75,
        color: "#f87171",
      });
      spawnParticles(en.x, en.y, hero.qiColor, 14, 210);

      if (en.id === "miniboss") {
        setMiniHp(en.hp);
      } else {
        setBossHp(en.hp);
      }

      if (en.hp <= 0) {
        en.alive = false;
        if (en.id === "miniboss") {
          setMiniAlive(false);
          spawnParticles(en.x, en.y, "#38bdf8", 22, 220);
          state.damages.push({
            x: en.x,
            y: en.y - 52,
            text: "พิชิตมินิบอส! มุ่งสู่ลานบอส →",
            life: 1.4,
            color: "#38bdf8",
          });
        } else {
          setBossAlive(false);
          spawnParticles(en.x, en.y, "#D4AF37", 30, 260);
          state.damages.push({
            x: en.x,
            y: en.y - 54,
            text: "กำจัดบอสสำเร็จ! ประตูภพเปิดแล้ว",
            life: 1.6,
            color: "#34d399",
          });
        }
      }
    };

    const triggerAttack = () => {
      if (state.attackCd > 0 || state.cleared) return;
      state.attackCd = 0.26;
      state.slashes.push({
        x: state.px + Math.cos(state.facing) * 34,
        y: state.py + Math.sin(state.facing) * 34,
        angle: state.facing,
        life: 0.22,
        maxLife: 0.22,
        color: hero.qiRgba,
        radius: 58,
      });
      spawnParticles(
        state.px + Math.cos(state.facing) * 42,
        state.py + Math.sin(state.facing) * 42,
        hero.qiColor,
        10,
        170
      );

      for (const en of state.enemies) {
        if (!en.alive) continue;
        const dist = Math.hypot(en.x - state.px, en.y - state.py);
        if (dist <= 118 + en.radius * 0.4) {
          const dmg = 64 + Math.floor(Math.random() * 18);
          damageEnemy(en, dmg, 250);
        }
      }
    };

    const triggerSkill = () => {
      if (state.skillCd > 0 || state.cleared) return;
      state.skillCd = 2.4;
      state.shockwaves.push({
        x: state.px,
        y: state.py,
        life: 0.38,
        maxLife: 0.38,
        color: hero.qiColor,
      });
      spawnParticles(state.px, state.py, "#D4AF37", 24, 260);

      for (const en of state.enemies) {
        if (!en.alive) continue;
        const dist = Math.hypot(en.x - state.px, en.y - state.py);
        if (dist <= 195) {
          const dmg = 128 + Math.floor(Math.random() * 24);
          damageEnemy(en, dmg, 340);
        }
      }
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "Space"].includes(e.code)) {
        e.preventDefault();
      }
      controlsRef.current.keys.add(e.code);
      if (e.code === "KeyJ" || e.code === "Space") {
        controlsRef.current.attackQueued = true;
      }
      if (e.code === "KeyE" || e.code === "KeyQ") {
        controlsRef.current.skillQueued = true;
      }
      if (e.code === "ShiftLeft" || e.code === "ShiftRight" || e.code === "KeyK") {
        controlsRef.current.dashQueued = true;
      }
      if (e.code === "Enter" && state.cleared && nextConfig) {
        router.push(`/${nextConfig.slug}`);
      }
    };

    const onKeyUp = (e: KeyboardEvent) => {
      controlsRef.current.keys.delete(e.code);
    };

    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("keyup", onKeyUp);

    let lastMs = performance.now();
    let rafId = 0;

    const step = (now: number) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - lastMs) / 1000));
      lastMs = now;
      state.time += dt;

      if (controlsRef.current.warpToArenaQueued) {
        controlsRef.current.warpToArenaQueued = false;
        state.px = 2140;
        state.py = 380;
        spawnParticles(state.px, state.py, "#D4AF37", 18, 190);
      }

      const keys = controlsRef.current.keys;
      let ix = 0;
      let iy = 0;
      if (keys.has("KeyW") || keys.has("ArrowUp")) iy -= 1;
      if (keys.has("KeyS") || keys.has("ArrowDown")) iy += 1;
      if (keys.has("KeyA") || keys.has("ArrowLeft")) ix -= 1;
      if (keys.has("KeyD") || keys.has("ArrowRight")) ix += 1;
      const len = Math.hypot(ix, iy);
      if (len > 0) {
        ix /= len;
        iy /= len;
        state.facing = Math.atan2(iy, ix);
      }

      if (controlsRef.current.attackQueued) {
        controlsRef.current.attackQueued = false;
        triggerAttack();
      }

      if (controlsRef.current.skillQueued) {
        controlsRef.current.skillQueued = false;
        triggerSkill();
      }

      if (controlsRef.current.dashQueued) {
        controlsRef.current.dashQueued = false;
        if (state.dashCd <= 0 && !state.cleared) {
          state.dashCd = 0.7;
          state.dashTimer = 0.16;
          state.invuln = 0.24;
          state.dashAngle = len > 0 ? Math.atan2(iy, ix) : state.facing;
          spawnParticles(state.px, state.py, hero.qiColor, 10, 140);
        }
      }

      state.attackCd = Math.max(0, state.attackCd - dt);
      state.skillCd = Math.max(0, state.skillCd - dt);
      state.dashCd = Math.max(0, state.dashCd - dt);
      state.invuln = Math.max(0, state.invuln - dt);

      if (!state.cleared) {
        if (state.dashTimer > 0) {
          state.dashTimer = Math.max(0, state.dashTimer - dt);
          state.vx = Math.cos(state.dashAngle) * 580;
          state.vy = Math.sin(state.dashAngle) * 580;
        } else {
          const speed = 265;
          state.vx = ix * speed;
          state.vy = iy * speed;
        }
        state.px += state.vx * dt;
        state.py += state.vy * dt;

        state.px = Math.max(36, Math.min(WORLD_W - 36, state.px));
        state.py = Math.max(54, Math.min(WORLD_H - 36, state.py));

        for (const ob of obstacles) {
          const res = resolveCircleRect(state.px, state.py, 20, ob);
          state.px = res.x;
          state.py = res.y;
        }
      }

      if (state.px < 880) {
        setZoneName(config.zones[0]);
      } else if (state.px < 2000) {
        setZoneName(config.zones[1]);
      } else {
        setZoneName(config.zones[2]);
      }

      // Enemy AI loop
      for (const en of state.enemies) {
        if (!en.alive || state.cleared) continue;
        en.hitFlash = Math.max(0, en.hitFlash - dt);
        en.vx *= Math.exp(-10 * dt);
        en.vy *= Math.exp(-10 * dt);

        const edx = state.px - en.x;
        const edy = state.py - en.y;
        const edist = Math.hypot(edx, edy);

        if (state.px >= en.aggroMinX && edist < 560) {
          if (en.windup > 0) {
            en.windup -= dt;
            if (en.windup <= 0) {
              if (edist < 94 + en.radius * 0.4 && state.invuln <= 0) {
                state.hp = Math.max(0, state.hp - en.dmg);
                state.invuln = 0.55;
                setPlayerHp(state.hp);
                state.damages.push({
                  x: state.px,
                  y: state.py - 34,
                  text: `-${en.dmg}`,
                  life: 0.7,
                  color: "#fbbf24",
                });
                spawnParticles(state.px, state.py, "#f59e0b", 10, 140);
                // Auto-revive in mockup mode if HP hits 0 so demo never stalls
                if (state.hp <= 0) {
                  state.hp = state.maxHp;
                  setPlayerHp(state.maxHp);
                  state.damages.push({
                    x: state.px,
                    y: state.py - 56,
                    text: "ปราณฟื้นคืน (Demo Mode)",
                    life: 1.2,
                    color: "#34d399",
                  });
                }
              }
              en.attackCd = 1.5;
            }
          } else if (edist > 68) {
            en.x += (edx / edist) * en.speed * dt;
            en.y += (edy / edist) * en.speed * dt;
          } else if (en.attackCd <= 0) {
            en.windup = 0.52;
          }
          en.attackCd = Math.max(0, en.attackCd - dt);
        }

        en.x = Math.max(en.minX, Math.min(en.maxX, en.x + en.vx * dt));
        en.y = Math.max(90, Math.min(WORLD_H - 60, en.y + en.vy * dt));
      }

      // Dimensional Rift Exit Portal check (Zone 3 right side)
      const bossEntity = state.enemies[1];
      if (!bossEntity.alive && !state.cleared) {
        const portalDist = Math.hypot(state.px - 2820, state.py - 380);
        if (portalDist < 54) {
          state.cleared = true;
          setCleared(true);
          const updated = saveClearedAct(actNumber);
          setClearedActs(updated);
        }
      }

      // Ambient particles
      if (Math.random() < 0.25) {
        state.particles.push({
          x: state.camX + Math.random() * VIEW_W * (WORLD_H / VIEW_H),
          y: Math.random() * WORLD_H,
          vx: -18 + Math.random() * 36,
          vy: -22 + Math.random() * 14,
          life: 1.4,
          maxLife: 1.4,
          color: config.palette.particleColor,
          size: 1.8 + Math.random() * 2,
        });
      }

      state.slashes = state.slashes.filter((s) => {
        s.life -= dt;
        return s.life > 0;
      });
      state.shockwaves = state.shockwaves.filter((sw) => {
        sw.life -= dt;
        return sw.life > 0;
      });
      state.particles = state.particles.filter((p) => {
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.vx *= 0.95;
        p.vy *= 0.95;
        p.life -= dt;
        return p.life > 0;
      });
      state.damages = state.damages.filter((d) => {
        d.y -= 28 * dt;
        d.life -= dt;
        return d.life > 0;
      });

      const targetCamX = Math.max(
        0,
        Math.min(WORLD_W - VIEW_W, state.px - VIEW_W * 0.45)
      );
      state.camX += (targetCamX - state.camX) * (1 - Math.exp(-10 * dt));

      // ==================== RENDER ====================
      ctx.save();
      ctx.clearRect(0, 0, VIEW_W, VIEW_H);

      const scaleY = VIEW_H / WORLD_H;
      ctx.scale(scaleY, scaleY);
      ctx.translate(-state.camX, 0);

      const pal = config.palette;

      // Zone 1 Ground
      ctx.fillStyle = pal.zone1Bg;
      ctx.fillRect(0, 0, 920, WORLD_H);
      ctx.fillStyle = pal.zone1Path;
      ctx.fillRect(40, 320, 820, 160);

      // Zone 2 Ground
      ctx.fillStyle = pal.zone2Bg;
      ctx.fillRect(920, 0, 1080, WORLD_H);
      ctx.fillStyle = pal.zone2Path;
      ctx.fillRect(920, 300, 1080, 180);

      // Zone 3 Ground & Arena Circle
      ctx.fillStyle = pal.zone3Bg;
      ctx.fillRect(2000, 0, 1000, WORLD_H);

      ctx.beginPath();
      ctx.arc(2480, 380, 290, 0, Math.PI * 2);
      ctx.fillStyle = pal.arenaFill;
      ctx.fill();
      ctx.lineWidth = 4;
      ctx.strokeStyle = pal.arenaStroke;
      ctx.stroke();

      // Special Center Emblem in Zone 3 for Act 6 (Clockwork) & Act 10 (Fate Wheel)
      if (config.theme === "clockwork_tower" || config.theme === "fate_nexus") {
        ctx.save();
        ctx.translate(2480, 380);
        ctx.rotate(state.time * (config.theme === "fate_nexus" ? 0.35 : 0.6));
        ctx.strokeStyle =
          config.theme === "fate_nexus"
            ? "rgba(212, 175, 55, 0.35)"
            : "rgba(56, 189, 248, 0.28)";
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(0, 0, 170, 0, Math.PI * 2);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(0, 0, 110, 0, Math.PI * 2);
        ctx.stroke();
        for (let i = 0; i < 8; i++) {
          const a = (i * Math.PI) / 4;
          ctx.beginPath();
          ctx.moveTo(Math.cos(a) * 110, Math.sin(a) * 110);
          ctx.lineTo(Math.cos(a) * 170, Math.sin(a) * 170);
          ctx.stroke();
        }
        ctx.restore();
      }

      // Zone 1->2 Hazard Channel (Stream / Poison / Magma / Cloud Chasm)
      ctx.fillStyle = pal.hazardColor;
      ctx.fillRect(810, 0, 120, WORLD_H);
      ctx.strokeStyle = "rgba(255, 255, 255, 0.22)";
      ctx.lineWidth = 2;
      for (let wy = 20; wy < WORLD_H; wy += 45) {
        const shift = ((state.time * 42 + wy) % 45) - 20;
        ctx.beginPath();
        ctx.moveTo(835, wy + shift);
        ctx.lineTo(875, wy + shift + 12);
        ctx.stroke();
      }

      // Bridge connecting Zone 1 -> Zone 2
      ctx.fillStyle = pal.bridgeColor;
      ctx.fillRect(795, 330, 150, 140);
      ctx.strokeStyle = pal.accent;
      ctx.lineWidth = 2.5;
      ctx.strokeRect(795, 330, 150, 140);

      // Act 1 Waterwheel or Themed Landmark Wheel
      ctx.save();
      ctx.translate(785, 250);
      ctx.rotate(state.time * 1.3);
      ctx.strokeStyle = config.act === 1 ? "#854d0e" : pal.accent;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(0, 0, 34, 0, Math.PI * 2);
      ctx.stroke();
      for (let i = 0; i < 6; i++) {
        const a = (i * Math.PI) / 3;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(Math.cos(a) * 34, Math.sin(a) * 34);
        ctx.stroke();
      }
      ctx.restore();

      // Back Props Layer
      for (const p of PROPS) {
        if (p.layer !== "back") continue;
        drawThemedProp(ctx, config.theme, pal.accent, p.x, p.y, p.scale, state.time, p.phase, 0.95);
      }

      // Obstacles
      for (const ob of obstacles) {
        if (ob.kind === "hazard") continue;
        if (ob.kind === "house") {
          ctx.fillStyle = "#241d1a";
          ctx.fillRect(ob.x, ob.y, ob.w, ob.h);
          ctx.fillStyle = config.act >= 8 ? "#78350f" : "#451a1a";
          ctx.fillRect(ob.x - 8, ob.y - 14, ob.w + 16, 36);
          ctx.strokeStyle = pal.accent;
          ctx.lineWidth = 1.5;
          ctx.strokeRect(ob.x, ob.y, ob.w, ob.h);
          if (ob.label) {
            ctx.fillStyle = "#fef08a";
            ctx.font = "bold 13px sans-serif";
            ctx.textAlign = "center";
            ctx.fillText(ob.label, ob.x + ob.w / 2, ob.y + ob.h / 2 + 12);
          }
        } else if (ob.kind === "fence") {
          ctx.fillStyle = "#4b3832";
          ctx.fillRect(ob.x, ob.y, ob.w, ob.h);
          ctx.strokeStyle = pal.accent;
          ctx.lineWidth = 1.2;
          ctx.strokeRect(ob.x, ob.y, ob.w, ob.h);
        } else if (ob.kind === "rock") {
          ctx.beginPath();
          ctx.ellipse(
            ob.x + ob.w / 2,
            ob.y + ob.h / 2,
            ob.w / 2,
            ob.h / 2,
            0,
            0,
            Math.PI * 2
          );
          ctx.fillStyle = "#333945";
          ctx.fill();
          ctx.strokeStyle = "rgba(255,255,255,0.22)";
          ctx.lineWidth = 2;
          ctx.stroke();
        }
      }

      // Exit Dimensional Rift Portal (Zone 3 right edge)
      const portalOpen = !bossEntity.alive;
      ctx.save();
      ctx.translate(2820, 380);
      if (portalOpen) {
        ctx.rotate(state.time * 1.4);
      }
      ctx.beginPath();
      ctx.arc(0, 0, 44, 0, Math.PI * 2);
      ctx.fillStyle = portalOpen
        ? "rgba(212, 175, 55, 0.25)"
        : "rgba(100, 116, 139, 0.15)";
      ctx.fill();
      ctx.lineWidth = 4;
      ctx.strokeStyle = portalOpen ? "#D4AF37" : "#475569";
      ctx.setLineDash(portalOpen ? [10, 6] : []);
      ctx.stroke();
      ctx.restore();

      ctx.fillStyle = portalOpen ? "#fef08a" : "#94a3b8";
      ctx.font = "bold 12px sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(
        portalOpen ? config.portalLabel : "ประตูภพ (กำจัดบอสเพื่อเปิด)",
        2820,
        444
      );

      // Draw Enemies (Mini-Boss & Act Boss)
      for (const en of state.enemies) {
        if (!en.alive) continue;
        const img = en.id === "miniboss" ? miniImg : bossImg;
        const drawSize = en.id === "boss" ? 94 : 74;

        if (en.windup > 0) {
          ctx.beginPath();
          ctx.arc(en.x, en.y, 78 + (en.id === "boss" ? 16 : 0), 0, Math.PI * 2);
          ctx.fillStyle = "rgba(220, 38, 38, 0.22)";
          ctx.fill();
          ctx.strokeStyle = "#ef4444";
          ctx.lineWidth = 2.5;
          ctx.stroke();
        }

        ctx.beginPath();
        ctx.ellipse(en.x, en.y + 28, en.radius + 4, 11, 0, 0, Math.PI * 2);
        ctx.fillStyle = "rgba(0,0,0,0.55)";
        ctx.fill();

        if (img.complete && img.naturalWidth > 0) {
          ctx.save();
          if (en.hitFlash > 0) ctx.filter = "brightness(2.2)";
          ctx.drawImage(
            img,
            en.x - drawSize / 2,
            en.y - drawSize * 0.62,
            drawSize,
            drawSize
          );
          ctx.restore();
        } else {
          ctx.beginPath();
          ctx.arc(en.x, en.y, en.radius, 0, Math.PI * 2);
          ctx.fillStyle = en.hitFlash > 0 ? "#ffffff" : "#7f1d1d";
          ctx.fill();
        }

        const barW = en.id === "boss" ? 96 : 74;
        ctx.fillStyle = "#09090b";
        ctx.fillRect(en.x - barW / 2, en.y - drawSize * 0.72, barW, 8);
        ctx.fillStyle = en.id === "boss" ? "#D4AF37" : "#ef4444";
        ctx.fillRect(
          en.x - barW / 2 + 1,
          en.y - drawSize * 0.72 + 1,
          (barW - 2) * (en.hp / en.maxHp),
          6
        );
        ctx.fillStyle = en.id === "boss" ? "#fde68a" : "#fca5a5";
        ctx.font = "bold 11px sans-serif";
        ctx.textAlign = "center";
        ctx.fillText(
          `${en.id === "boss" ? "BOSS: " : ""}${en.name}`,
          en.x,
          en.y - drawSize * 0.72 - 6
        );
      }

      // Draw Player
      ctx.beginPath();
      ctx.ellipse(state.px, state.py + 22, 22, 8, 0, 0, Math.PI * 2);
      ctx.fillStyle = "rgba(0,0,0,0.55)";
      ctx.fill();

      ctx.beginPath();
      ctx.arc(state.px, state.py, 26 + Math.sin(state.time * 5) * 2, 0, Math.PI * 2);
      ctx.strokeStyle = `rgba(${hero.qiRgba}, 0.6)`;
      ctx.lineWidth = 2;
      ctx.stroke();

      if (heroImg.complete && heroImg.naturalWidth > 0) {
        const frameCount =
          heroImg.naturalWidth > heroImg.naturalHeight * 1.5
            ? Math.max(1, Math.round(heroImg.naturalWidth / heroImg.naturalHeight))
            : 1;
        const frameW = heroImg.naturalWidth / frameCount;
        const animFrame =
          Math.hypot(state.vx, state.vy) > 10
            ? Math.floor(state.time * 8) % frameCount
            : 0;
        ctx.save();
        ctx.translate(state.px, state.py);
        if (Math.cos(state.facing) < 0) ctx.scale(-1, 1);
        ctx.drawImage(
          heroImg,
          animFrame * frameW,
          0,
          frameW,
          heroImg.naturalHeight,
          -28,
          -44,
          56,
          68
        );
        ctx.restore();
      } else {
        ctx.beginPath();
        ctx.arc(state.px, state.py, 18, 0, Math.PI * 2);
        ctx.fillStyle = hero.qiColor;
        ctx.fill();
      }

      // Slash Arcs
      for (const s of state.slashes) {
        const alpha = s.life / s.maxLife;
        ctx.save();
        ctx.translate(s.x, s.y);
        ctx.rotate(s.angle);
        ctx.beginPath();
        ctx.arc(0, 0, s.radius, -0.95, 0.95);
        ctx.strokeStyle = `rgba(${s.color}, ${alpha})`;
        ctx.lineWidth = 14;
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(0, 0, s.radius + 4, -0.8, 0.8);
        ctx.strokeStyle = `rgba(${hero.qiHighlight}, ${alpha * 0.9})`;
        ctx.lineWidth = 4;
        ctx.stroke();
        ctx.restore();
      }

      // Qi Burst Shockwaves
      for (const sw of state.shockwaves) {
        const progress = 1 - sw.life / sw.maxLife;
        const r = 30 + progress * 175;
        ctx.save();
        ctx.globalAlpha = Math.max(0, sw.life / sw.maxLife);
        ctx.beginPath();
        ctx.arc(sw.x, sw.y, r, 0, Math.PI * 2);
        ctx.strokeStyle = sw.color;
        ctx.lineWidth = 10 * (1 - progress) + 2;
        ctx.stroke();
        ctx.restore();
      }

      // Front Props Layer
      for (const p of PROPS) {
        if (p.layer !== "front") continue;
        const nearPlayer = Math.hypot(state.px - p.x, state.py - p.y) < 75;
        drawThemedProp(
          ctx,
          config.theme,
          pal.accent,
          p.x,
          p.y,
          p.scale,
          state.time,
          p.phase,
          nearPlayer ? 0.42 : 0.92
        );
      }

      // Particles
      for (const p of state.particles) {
        ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      // Floating Damage
      for (const d of state.damages) {
        ctx.fillStyle = d.color;
        ctx.font = "bold 16px sans-serif";
        ctx.textAlign = "center";
        ctx.fillText(d.text, d.x, d.y);
      }

      ctx.restore();
      rafId = requestAnimationFrame(step);
    };

    rafId = requestAnimationFrame(step);
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("keyup", onKeyUp);
    };
  }, [actNumber, config, hero, nextConfig, router, runKey]);

  return (
    <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 space-y-5">
      {/* Connected 10-Act Campaign Stepper */}
      <div className="ink-card rounded-2xl p-4">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
          <div className="flex items-center gap-2 text-xs font-mono text-[#D4AF37]">
            <Compass className="h-4 w-4" />
            <span>CAMPAIGN SLICE FLOW · ACT 1 → ACT 10 (เชื่อมต่อครบทั้ง 10 บท)</span>
          </div>
          <div className="text-xs font-mono text-emerald-300">
            ความคืบหน้าเดโม: {clearedActs.length}/10 บท
          </div>
        </div>
        <div className="grid grid-cols-5 gap-2 sm:grid-cols-10">
          {ACT_SLICE_CONFIGS.map((item) => {
            const isCurrent = item.act === actNumber;
            const isCleared = clearedActs.includes(item.act);
            return (
              <Link
                key={item.act}
                href={`/${item.slug}`}
                title={`${item.title} (${item.realmName})`}
                className={`relative flex flex-col items-center justify-center rounded-xl border px-2 py-2 text-center transition ${
                  isCurrent
                    ? "border-[#D4AF37] bg-[#962D2D]/35 text-white shadow-lg shadow-[#962D2D]/20"
                    : isCleared
                    ? "border-emerald-500/40 bg-emerald-500/10 text-emerald-200 hover:bg-emerald-500/20"
                    : "border-white/10 bg-white/5 text-zinc-400 hover:border-white/25 hover:text-white"
                }`}
              >
                <span className="font-mono text-[11px] font-bold">ACT {item.act}</span>
                <span className="mt-0.5 text-[10px] truncate max-w-full opacity-80">
                  บทที่ {item.act}
                </span>
                {isCleared && (
                  <CheckCircle2 className="absolute -top-1.5 -right-1.5 h-3.5 w-3.5 text-emerald-400 bg-[#0B0B0E] rounded-full" />
                )}
              </Link>
            );
          })}
        </div>
      </div>

      {/* Header & Prev/Next Controls */}
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-2 text-xs font-mono text-[#D4AF37]">
            <span>ACT {config.act} / 10 VERTICAL SLICE MOCKUP</span>
            <span className="rounded border border-emerald-500/40 bg-emerald-500/15 px-2 py-0.5 text-emerald-300">
              [{config.canonStatus}]
            </span>
            <span className="text-zinc-400">· {config.realmName}</span>
          </div>
          <h1 className="mt-1 font-serif text-2xl sm:text-3xl font-bold text-white">
            {config.title}
          </h1>
          <p className="mt-1 text-xs text-zinc-400">{config.realmConnection}</p>
        </div>

        <div className="flex flex-wrap items-center gap-2 self-start lg:self-auto">
          {prevConfig && (
            <Link
              href={`/${prevConfig.slug}`}
              className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/5 px-3 py-2 text-xs font-medium text-zinc-200 hover:bg-white/10"
            >
              <ArrowLeft className="h-3.5 w-3.5 text-[#D4AF37]" />
              บทที่ {prevConfig.act}
            </Link>
          )}
          <button
            type="button"
            onClick={() => {
              controlsRef.current.warpToArenaQueued = true;
            }}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#D4AF37]/40 bg-[#D4AF37]/10 px-3 py-2 text-xs font-semibold text-[#D4AF37] hover:bg-[#D4AF37]/20 cursor-pointer"
          >
            <FastForward className="h-3.5 w-3.5" />
            วาร์ปไปลานบอส
          </button>
          <button
            type="button"
            onClick={resetRun}
            className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/5 px-3 py-2 text-xs font-semibold text-white hover:bg-white/10 cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5 text-[#D4AF37]" />
            เริ่มใหม่
          </button>
          {nextConfig && (
            <Link
              href={`/${nextConfig.slug}`}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#962D2D] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#b23838]"
            >
              บทที่ {nextConfig.act}
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          )}
        </div>
      </div>

      {/* Live HUD Bar + Hero Switcher */}
      <div className="ink-card rounded-2xl p-4 grid grid-cols-1 gap-3 md:grid-cols-4 items-center text-xs">
        <div>
          <div className="text-zinc-400">พื้นที่ปัจจุบัน</div>
          <div className="mt-0.5 font-semibold text-[#D4AF37] text-sm">{zoneName}</div>
          <div className="mt-2 flex flex-wrap gap-1">
            {HERO_PRESETS.map((h) => (
              <button
                key={h.id}
                type="button"
                onClick={() => setHeroId(h.id)}
                className={`rounded-lg px-2 py-0.5 text-[11px] font-medium transition cursor-pointer ${
                  heroId === h.id
                    ? "bg-[#962D2D] text-white"
                    : "bg-white/5 text-zinc-400 hover:bg-white/10 hover:text-white"
                }`}
              >
                {h.name}
              </button>
            ))}
          </div>
        </div>

        <div>
          <div className="flex justify-between text-zinc-300 mb-1">
            <span>
              {hero.name} ({hero.weapon})
            </span>
            <span className="font-mono">{playerHp}/560</span>
          </div>
          <div className="h-2 rounded-full bg-black/60 overflow-hidden border border-white/10">
            <div
              className="h-full transition-all"
              style={{
                width: `${(playerHp / 560) * 100}%`,
                backgroundColor: hero.qiColor,
              }}
            />
          </div>
        </div>

        <div>
          <div className="flex justify-between text-zinc-300 mb-1">
            <span className="truncate pr-2">มินิบอส: {config.minibossName}</span>
            <span className="font-mono shrink-0">
              {miniAlive ? `${miniHp}/${config.minibossHp}` : "พิชิตแล้ว ✓"}
            </span>
          </div>
          <div className="h-2 rounded-full bg-black/60 overflow-hidden border border-white/10">
            <div
              className="h-full bg-sky-400 transition-all"
              style={{
                width: `${miniAlive ? (miniHp / config.minibossHp) * 100 : 100}%`,
              }}
            />
          </div>
        </div>

        <div>
          <div className="flex justify-between text-zinc-300 mb-1">
            <span className="truncate pr-2">บอส: {config.bossName}</span>
            <span className="font-mono shrink-0">
              {bossAlive ? `${bossHp}/${config.bossHp}` : "พิชิตแล้ว ✓"}
            </span>
          </div>
          <div className="h-2 rounded-full bg-black/60 overflow-hidden border border-white/10">
            <div
              className="h-full bg-emerald-500 transition-all"
              style={{
                width: `${bossAlive ? (bossHp / config.bossHp) * 100 : 100}%`,
              }}
            />
          </div>
        </div>
      </div>

      {/* Playable Canvas */}
      <div className="relative overflow-hidden rounded-2xl border border-[#962D2D]/50 bg-[#07070A] shadow-2xl">
        <canvas
          ref={canvasRef}
          width={VIEW_W}
          height={VIEW_H}
          onMouseDown={() => {
            controlsRef.current.attackQueued = true;
          }}
          className="w-full h-auto block cursor-crosshair"
        />

        {cleared && (
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/85 backdrop-blur-sm p-6 text-center">
            {nextConfig ? (
              <Sparkles className="h-10 w-10 text-[#D4AF37] mb-3" />
            ) : (
              <Trophy className="h-12 w-12 text-[#D4AF37] mb-3" />
            )}
            <div className="text-xs font-mono text-emerald-300 uppercase tracking-widest">
              {nextConfig ? `ACT ${config.act} CLEARED · PORTAL OPENED` : "ALL 10 ACTS COMPLETED · 逆天改命"}
            </div>
            <h2 className="mt-1 font-serif text-2xl sm:text-3xl font-bold text-white">
              {nextConfig
                ? `ผ่านบทที่ ${config.act} สำเร็จ!`
                : "พิชิตมหาแดนพันภพครบทั้ง 10 บทแล้ว!"}
            </h2>
            <p className="mt-2 max-w-lg text-sm text-zinc-300">{config.clearFlavor}</p>

            {nextConfig && (
              <div className="mt-4 rounded-xl border border-[#D4AF37]/30 bg-white/5 px-4 py-3 text-left max-w-md w-full">
                <div className="text-[11px] font-mono text-[#D4AF37]">
                  ด่านถัดไป · {nextConfig.realmName}
                </div>
                <div className="font-serif text-base font-bold text-white mt-0.5">
                  {nextConfig.title}
                </div>
                <div className="text-xs text-zinc-400 mt-0.5">
                  บอสประจำบท: {nextConfig.bossName}
                </div>
              </div>
            )}

            <div className="mt-5 flex flex-wrap justify-center gap-3">
              {nextConfig ? (
                <Link
                  href={`/${nextConfig.slug}`}
                  className="inline-flex items-center gap-2 rounded-xl bg-[#962D2D] px-6 py-2.5 text-sm font-semibold text-white hover:bg-[#b23838]"
                >
                  ข้ามประตูภพ → บทที่ {nextConfig.act}
                  <ArrowRight className="h-4 w-4 text-[#D4AF37]" />
                </Link>
              ) : (
                <Link
                  href="/act1-slice"
                  className="inline-flex items-center gap-2 rounded-xl bg-[#962D2D] px-6 py-2.5 text-sm font-semibold text-white hover:bg-[#b23838]"
                >
                  เริ่มผจญภัยใหม่ตั้งแต่บทที่ 1
                  <ArrowRight className="h-4 w-4 text-[#D4AF37]" />
                </Link>
              )}
              <button
                type="button"
                onClick={resetRun}
                className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-white/5 px-4 py-2.5 text-sm font-medium text-white hover:bg-white/10 cursor-pointer"
              >
                <RotateCcw className="h-4 w-4" />
                เล่นบทนี้อีกครั้ง
              </button>
              <Link
                href="/story"
                className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-white/5 px-4 py-2.5 text-sm font-medium text-white hover:bg-white/10"
              >
                อ่านโครงเรื่อง 10 บท
              </Link>
            </div>
          </div>
        )}
      </div>

      {/* Controls Legend & Quick Skill Buttons */}
      <div className="ink-card rounded-xl p-4 flex flex-wrap items-center justify-between gap-4 text-xs text-zinc-300">
        <div className="flex flex-wrap items-center gap-4">
          <span className="inline-flex items-center gap-1.5">
            <kbd className="rounded bg-white/10 px-2 py-0.5 font-mono text-[#D4AF37]">WASD</kbd> /{" "}
            <kbd className="rounded bg-white/10 px-2 py-0.5 font-mono text-[#D4AF37]">ลูกศร</kbd> เดิน
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Sword className="h-3.5 w-3.5 text-[#962D2D]" />
            <kbd className="rounded bg-white/10 px-2 py-0.5 font-mono text-[#D4AF37]">J / Space / คลิก</kbd> ฟันกระบี่
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Flame className="h-3.5 w-3.5 text-amber-400" />
            <kbd className="rounded bg-white/10 px-2 py-0.5 font-mono text-[#D4AF37]">E / Q</kbd> ระเบิดปราณ AoE
          </span>
          <span className="inline-flex items-center gap-1.5">
            <ShieldAlert className="h-3.5 w-3.5 text-sky-400" />
            <kbd className="rounded bg-white/10 px-2 py-0.5 font-mono text-[#D4AF37]">Shift / K</kbd> พุ่งหลบ
          </span>
        </div>
        <div className="text-zinc-400">
          เดินขวาข้ามสะพาน → ปะทะมินิบอส → กำจัดบอส → เข้าประตูภพสู่บทถัดไป
        </div>
      </div>

      {/* Act Story & Connection Brief for Stakeholders */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <div className="ink-card rounded-2xl p-4 md:col-span-2 space-y-2">
          <div className="text-xs font-mono text-[#D4AF37]">
            LORE &amp; FLOW BRIEF · พื้นที่หลัก: {config.mainArea}
          </div>
          <p className="text-sm leading-relaxed text-zinc-200">{config.summary}</p>
          <div className="pt-2 border-t border-white/10 flex flex-wrap items-center gap-4 text-xs text-zinc-400">
            <span>มินิบอสโซน 2: <strong className="text-sky-300">{config.minibossName}</strong></span>
            <span>บอสโซน 3: <strong className="text-[#D4AF37]">{config.bossName}</strong></span>
          </div>
        </div>

        <div className="ink-card rounded-2xl p-4 flex flex-col justify-between">
          {nextConfig ? (
            <>
              <div>
                <div className="text-[11px] font-mono text-emerald-300">
                  NEXT CONNECTED ACT →
                </div>
                <div className="mt-1 font-serif text-base font-bold text-white">
                  {nextConfig.title}
                </div>
                <div className="mt-0.5 text-xs text-zinc-400">{nextConfig.realmName}</div>
              </div>
              <Link
                href={`/${nextConfig.slug}`}
                className="mt-3 inline-flex items-center justify-center gap-2 rounded-xl border border-[#D4AF37]/40 bg-[#D4AF37]/10 px-3 py-2 text-xs font-semibold text-[#D4AF37] hover:bg-[#D4AF37]/20"
              >
                ไปยังบทที่ {nextConfig.act} ทันที
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </>
          ) : (
            <>
              <div>
                <div className="text-[11px] font-mono text-[#D4AF37]">FINAL ACT · บทสรุป</div>
                <div className="mt-1 font-serif text-base font-bold text-white">
                  บทสรุปมหาแดนพันภพ
                </div>
                <div className="mt-0.5 text-xs text-zinc-400">
                  เชื่อมโยงครบทั้ง 4 ภพภูมิ (มนุษย์ · เซียน · มาร · เทพ)
                </div>
              </div>
              <Link
                href="/act1-slice"
                className="mt-3 inline-flex items-center justify-center gap-2 rounded-xl border border-white/15 bg-white/5 px-3 py-2 text-xs font-semibold text-white hover:bg-white/10"
              >
                ย้อนกลับไปบทที่ 1
                <ArrowRight className="h-3.5 w-3.5 text-[#D4AF37]" />
              </Link>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

function drawThemedProp(
  ctx: CanvasRenderingContext2D,
  theme: string,
  accent: string,
  x: number,
  y: number,
  scale: number,
  time: number,
  phase: number,
  alpha: number
) {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.translate(x, y);
  ctx.scale(scale, scale);

  if (theme === "village_bamboo") {
    const sway = Math.sin(time * 1.8 + phase) * 4;
    for (const offsetX of [-10, 2, 12]) {
      ctx.strokeStyle = "#15803d";
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.moveTo(offsetX, 0);
      ctx.quadraticCurveTo(offsetX + sway * 0.5, -55, offsetX + sway, -110);
      ctx.stroke();

      ctx.fillStyle = "#22c55e";
      ctx.beginPath();
      ctx.ellipse(offsetX + sway - 8, -95, 14, 4, -0.4, 0, Math.PI * 2);
      ctx.ellipse(offsetX + sway + 10, -85, 14, 4, 0.35, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (theme === "alchemy_crypt") {
    // Glowing Alchemy Cauldron Pillar
    ctx.fillStyle = "#1f2937";
    ctx.fillRect(-14, -46, 28, 46);
    ctx.beginPath();
    ctx.arc(0, -52, 16, 0, Math.PI * 2);
    ctx.fillStyle = "#064e3b";
    ctx.fill();
    ctx.strokeStyle = accent;
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(0, -68 + Math.sin(time * 3 + phase) * 4, 7, 0, Math.PI * 2);
    ctx.fillStyle = "rgba(52, 211, 153, 0.65)";
    ctx.fill();
  } else if (theme === "demon_ancestral" || theme === "primal_furnace") {
    // Burning Brazier
    ctx.fillStyle = "#292524";
    ctx.fillRect(-12, -48, 24, 48);
    ctx.fillStyle = "#7f1d1d";
    ctx.fillRect(-18, -56, 36, 12);
    const flicker = Math.sin(time * 8 + phase) * 4;
    ctx.beginPath();
    ctx.moveTo(-12, -56);
    ctx.quadraticCurveTo(0, -96 + flicker, 12, -56);
    ctx.fillStyle = theme === "primal_furnace" ? "#fb923c" : "#ef4444";
    ctx.fill();
  } else if (theme === "azure_peak") {
    // Floating Ice/Sword Monolith
    const floatY = Math.sin(time * 2 + phase) * 5;
    ctx.fillStyle = "#0f172a";
    ctx.beginPath();
    ctx.moveTo(0, -105 + floatY);
    ctx.lineTo(14, -45 + floatY);
    ctx.lineTo(0, -15 + floatY);
    ctx.lineTo(-14, -45 + floatY);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = "#38bdf8";
    ctx.lineWidth = 2;
    ctx.stroke();
  } else if (theme === "clockwork_tower") {
    // Rotating Brass Gear Pillar
    ctx.fillStyle = "#292524";
    ctx.fillRect(-8, -58, 16, 58);
    ctx.save();
    ctx.translate(0, -62);
    ctx.rotate(time * 1.2 + phase);
    ctx.strokeStyle = "#facc15";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(0, 0, 18, 0, Math.PI * 2);
    ctx.stroke();
    for (let i = 0; i < 6; i++) {
      const a = (i * Math.PI) / 3;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(Math.cos(a) * 22, Math.sin(a) * 22);
      ctx.stroke();
    }
    ctx.restore();
  } else {
    // Celestial / Abyssal / Fate Pillar with glowing orb
    ctx.fillStyle = "#1e1b2e";
    ctx.fillRect(-12, -72, 24, 72);
    ctx.strokeStyle = accent;
    ctx.lineWidth = 2;
    ctx.strokeRect(-12, -72, 24, 72);
    ctx.beginPath();
    ctx.arc(0, -84 + Math.sin(time * 2.5 + phase) * 4, 9, 0, Math.PI * 2);
    ctx.fillStyle = accent;
    ctx.fill();
  }

  ctx.restore();
}
