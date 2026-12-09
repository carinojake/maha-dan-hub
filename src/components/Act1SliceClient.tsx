"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { RotateCcw, Sword, ShieldAlert, Sparkles, ArrowRight } from "lucide-react";

interface RectObstacle {
  x: number;
  y: number;
  w: number;
  h: number;
  kind: "house" | "fence" | "rock" | "water";
  label?: string;
}

interface BambooProp {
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

const WORLD_W = 3000;
const WORLD_H = 720;
const VIEW_W = 1040;
const VIEW_H = 560;

// Solid collision obstacles across the 3 zones
const OBSTACLES: RectObstacle[] = [
  // Zone 1: Border Village (Safe Zone)
  { x: 90, y: 120, w: 210, h: 145, kind: "house", label: "โรงตีเหล็ก" },
  { x: 430, y: 110, w: 190, h: 135, kind: "house", label: "เรือนชาวบ้าน" },
  { x: 140, y: 550, w: 180, h: 110, kind: "house", label: "โรงเก็บฟืน" },
  // Village wooden fences
  { x: 60, y: 310, w: 24, h: 210, kind: "fence" },
  { x: 340, y: 240, w: 150, h: 22, kind: "fence" },
  { x: 520, y: 520, w: 220, h: 24, kind: "fence" },
  // Stream blocking Zone 1 -> Zone 2 except the Stone Bridge (y: 330..470)
  { x: 810, y: 0, w: 120, h: 330, kind: "water" },
  { x: 810, y: 470, w: 120, h: 250, kind: "water" },

  // Zone 2: Bamboo Forest Path (Traversal boulders defining path)
  { x: 1080, y: 150, w: 95, h: 75, kind: "rock" },
  { x: 1230, y: 490, w: 110, h: 85, kind: "rock" },
  { x: 1460, y: 220, w: 105, h: 80, kind: "rock" },
  { x: 1640, y: 470, w: 120, h: 90, kind: "rock" },
  { x: 1840, y: 170, w: 95, h: 80, kind: "rock" },

  // Zone 3: Combat Arena perimeter rocks
  { x: 2120, y: 90, w: 100, h: 70, kind: "rock" },
  { x: 2650, y: 100, w: 110, h: 75, kind: "rock" },
  { x: 2200, y: 580, w: 115, h: 75, kind: "rock" },
  { x: 2680, y: 575, w: 105, h: 75, kind: "rock" },
];

const BAMBOO_PROPS: BambooProp[] = [
  // Back layer (behind actors)
  { x: 1030, y: 160, scale: 1.0, layer: "back", phase: 0.2 },
  { x: 1170, y: 130, scale: 1.15, layer: "back", phase: 1.1 },
  { x: 1350, y: 170, scale: 0.95, layer: "back", phase: 2.0 },
  { x: 1580, y: 150, scale: 1.1, layer: "back", phase: 0.7 },
  { x: 1760, y: 140, scale: 1.0, layer: "back", phase: 1.8 },
  { x: 1930, y: 170, scale: 1.15, layer: "back", phase: 2.5 },
  // Front layer (foreground canopy with depth sorting)
  { x: 1120, y: 600, scale: 1.2, layer: "front", phase: 0.5 },
  { x: 1380, y: 575, scale: 1.1, layer: "front", phase: 1.4 },
  { x: 1550, y: 615, scale: 1.25, layer: "front", phase: 2.3 },
  { x: 1790, y: 585, scale: 1.15, layer: "front", phase: 0.9 },
  { x: 1950, y: 610, scale: 1.1, layer: "front", phase: 1.7 },
  // Mid-path foreground bamboo stalks that Chen Xi can walk behind
  { x: 1320, y: 390, scale: 0.95, layer: "front", phase: 0.4 },
  { x: 1680, y: 365, scale: 0.95, layer: "front", phase: 1.9 },
];

function resolveCircleRect(cx: number, cy: number, r: number, rect: RectObstacle): { x: number; y: number } {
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

export function Act1SliceClient() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [zoneName, setZoneName] = useState("โซน 1: หมู่บ้านชายแดน (Safe Zone)");
  const [playerHp, setPlayerHp] = useState(560);
  const [enemyHp, setEnemyHp] = useState(240);
  const [enemyAlive, setEnemyAlive] = useState(true);
  const [cleared, setCleared] = useState(false);
  const [runKey, setRunKey] = useState(0);

  const controlsRef = useRef({
    keys: new Set<string>(),
    attackQueued: false,
    dashQueued: false,
  });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    // Load optional real sprites
    const chenXiImg = new Image();
    chenXiImg.src = "/assets/heroes/chen_xi/idle_front.png";
    const enemyImg = new Image();
    enemyImg.src = "/assets/monsters/mb_ch1.png";

    const state = {
      px: 195,
      py: 395,
      vx: 0,
      vy: 0,
      facing: 0, // radians
      hp: 560,
      maxHp: 560,
      attackCd: 0,
      attackAnim: 0,
      dashCd: 0,
      dashTimer: 0,
      dashAngle: 0,
      invuln: 0,

      enemy: {
        x: 2470,
        y: 380,
        hp: 240,
        maxHp: 240,
        alive: true,
        hitFlash: 0,
        attackCd: 1.2,
        windup: 0,
        vx: 0,
        vy: 0,
      },

      camX: 0,
      time: 0,
      cleared: false,
      slashes: [] as SlashArc[],
      particles: [] as Particle[],
      damages: [] as FloatingDmg[],
    };

    const spawnParticles = (x: number, y: number, color: string, count: number, speed = 150) => {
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

    const triggerAttack = () => {
      if (state.attackCd > 0 || state.cleared) return;
      state.attackCd = 0.28;
      state.attackAnim = 0.22;

      // Crimson Qi (#962D2D) slash arc per Canon C-006 & C-007
      state.slashes.push({
        x: state.px + Math.cos(state.facing) * 34,
        y: state.py + Math.sin(state.facing) * 34,
        angle: state.facing,
        life: 0.22,
        maxLife: 0.22,
      });
      spawnParticles(
        state.px + Math.cos(state.facing) * 42,
        state.py + Math.sin(state.facing) * 42,
        "#962D2D",
        10,
        170
      );

      // Hit check against Border Mutant Beast
      if (state.enemy.alive) {
        const dx = state.enemy.x - state.px;
        const dy = state.enemy.y - state.py;
        const dist = Math.hypot(dx, dy);
        if (dist <= 112) {
          const dmg = 58 + Math.floor(Math.random() * 14);
          state.enemy.hp = Math.max(0, state.enemy.hp - dmg);
          state.enemy.hitFlash = 0.14;
          const pushAngle = Math.atan2(dy, dx);
          state.enemy.vx = Math.cos(pushAngle) * 260;
          state.enemy.vy = Math.sin(pushAngle) * 260;

          state.damages.push({
            x: state.enemy.x,
            y: state.enemy.y - 36,
            text: `-${dmg}`,
            life: 0.75,
            color: "#f87171",
          });
          spawnParticles(state.enemy.x, state.enemy.y, "#dc2626", 14, 210);
          setEnemyHp(state.enemy.hp);

          if (state.enemy.hp <= 0) {
            state.enemy.alive = false;
            setEnemyAlive(false);
            spawnParticles(state.enemy.x, state.enemy.y, "#D4AF37", 26, 240);
            state.damages.push({
              x: state.enemy.x,
              y: state.enemy.y - 48,
              text: "กำจัดสำเร็จ! ทางออกเปิดแล้ว",
              life: 1.4,
              color: "#34d399",
            });
          }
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
      if (e.code === "ShiftLeft" || e.code === "ShiftRight" || e.code === "KeyK") {
        controlsRef.current.dashQueued = true;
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

      // Read input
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

      if (controlsRef.current.dashQueued) {
        controlsRef.current.dashQueued = false;
        if (state.dashCd <= 0 && !state.cleared) {
          state.dashCd = 0.75;
          state.dashTimer = 0.16;
          state.invuln = 0.22;
          state.dashAngle = len > 0 ? Math.atan2(iy, ix) : state.facing;
          spawnParticles(state.px, state.py, "#962D2D", 10, 130);
        }
      }

      state.attackCd = Math.max(0, state.attackCd - dt);
      state.attackAnim = Math.max(0, state.attackAnim - dt);
      state.dashCd = Math.max(0, state.dashCd - dt);
      state.invuln = Math.max(0, state.invuln - dt);

      if (!state.cleared) {
        if (state.dashTimer > 0) {
          state.dashTimer = Math.max(0, state.dashTimer - dt);
          state.vx = Math.cos(state.dashAngle) * 560;
          state.vy = Math.sin(state.dashAngle) * 560;
        } else {
          const speed = 250;
          state.vx = ix * speed;
          state.vy = iy * speed;
        }
        state.px += state.vx * dt;
        state.py += state.vy * dt;

        // World bounds
        state.px = Math.max(36, Math.min(WORLD_W - 36, state.px));
        state.py = Math.max(54, Math.min(WORLD_H - 36, state.py));

        // Obstacles collision
        for (const ob of OBSTACLES) {
          const res = resolveCircleRect(state.px, state.py, 20, ob);
          state.px = res.x;
          state.py = res.y;
        }
      }

      // Zone tracking
      if (state.px < 880) {
        setZoneName("โซน 1: หมู่บ้านชายแดน (Safe Zone)");
      } else if (state.px < 2000) {
        setZoneName("โซน 2: เส้นทางป่าไผ่ (Traversal)");
      } else {
        setZoneName("โซน 3: ลานหินชายป่า (Combat Arena)");
      }

      // Enemy AI (Zone 3)
      const en = state.enemy;
      if (en.alive && !state.cleared) {
        en.hitFlash = Math.max(0, en.hitFlash - dt);
        en.vx *= Math.exp(-10 * dt);
        en.vy *= Math.exp(-10 * dt);

        const edx = state.px - en.x;
        const edy = state.py - en.y;
        const edist = Math.hypot(edx, edy);

        if (state.px > 1950) {
          if (en.windup > 0) {
            en.windup -= dt;
            if (en.windup <= 0) {
              if (edist < 92 && state.invuln <= 0) {
                const hitDmg = 28;
                state.hp = Math.max(0, state.hp - hitDmg);
                state.invuln = 0.5;
                setPlayerHp(state.hp);
                state.damages.push({
                  x: state.px,
                  y: state.py - 34,
                  text: `-${hitDmg}`,
                  life: 0.7,
                  color: "#fbbf24",
                });
                spawnParticles(state.px, state.py, "#f59e0b", 10, 140);
              }
              en.attackCd = 1.6;
            }
          } else if (edist > 64) {
            const spd = 125;
            en.x += (edx / edist) * spd * dt;
            en.y += (edy / edist) * spd * dt;
          } else if (en.attackCd <= 0) {
            en.windup = 0.55;
          }
          en.attackCd = Math.max(0, en.attackCd - dt);
        }

        en.x = Math.max(2040, Math.min(WORLD_W - 60, en.x + en.vx * dt));
        en.y = Math.max(90, Math.min(WORLD_H - 60, en.y + en.vy * dt));
      }

      // Exit Portal check (Zone 3 right side)
      if (!en.alive && !state.cleared) {
        const portalDist = Math.hypot(state.px - 2820, state.py - 380);
        if (portalDist < 48) {
          state.cleared = true;
          setCleared(true);
        }
      }

      // Update slashes, particles, floating damage
      state.slashes = state.slashes.filter((s) => {
        s.life -= dt;
        return s.life > 0;
      });
      state.particles = state.particles.filter((p) => {
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.vx *= 0.94;
        p.vy *= 0.94;
        p.life -= dt;
        return p.life > 0;
      });
      state.damages = state.damages.filter((d) => {
        d.y -= 28 * dt;
        d.life -= dt;
        return d.life > 0;
      });

      // Smooth camera follow
      const targetCamX = Math.max(0, Math.min(WORLD_W - VIEW_W, state.px - VIEW_W * 0.45));
      state.camX += (targetCamX - state.camX) * (1 - Math.exp(-10 * dt));

      // ==================== RENDER ====================
      ctx.save();
      ctx.clearRect(0, 0, VIEW_W, VIEW_H);

      // Vertical scale factor to fit WORLD_H into VIEW_H
      const scaleY = VIEW_H / WORLD_H;
      ctx.scale(scaleY, scaleY);
      ctx.translate(-state.camX, 0);

      // Zone 1 Ground (Village Dirt & Cobble)
      ctx.fillStyle = "#1b1d19";
      ctx.fillRect(0, 0, 920, WORLD_H);
      // Village path
      ctx.fillStyle = "#2c2822";
      ctx.fillRect(40, 320, 820, 160);

      // Zone 2 Ground (Bamboo Forest Moss & Trail)
      ctx.fillStyle = "#101b16";
      ctx.fillRect(920, 0, 1080, WORLD_H);
      ctx.fillStyle = "#1c2b22";
      ctx.fillRect(920, 300, 1080, 180);

      // Zone 3 Ground (Forest-Edge Stone Arena)
      ctx.fillStyle = "#15161b";
      ctx.fillRect(2000, 0, 1000, WORLD_H);
      // Stone Arena Circle
      ctx.beginPath();
      ctx.arc(2480, 380, 290, 0, Math.PI * 2);
      ctx.fillStyle = "#22242c";
      ctx.fill();
      ctx.lineWidth = 4;
      ctx.strokeStyle = "rgba(212, 175, 55, 0.35)";
      ctx.stroke();

      // Stream & Waterwheel (Zone 1)
      ctx.fillStyle = "#163b4d";
      ctx.fillRect(810, 0, 120, WORLD_H);
      // Animated water ripples
      ctx.strokeStyle = "rgba(125, 211, 252, 0.35)";
      ctx.lineWidth = 2;
      for (let wy = 20; wy < WORLD_H; wy += 45) {
        const shift = ((state.time * 40 + wy) % 45) - 20;
        ctx.beginPath();
        ctx.moveTo(835, wy + shift);
        ctx.lineTo(875, wy + shift + 12);
        ctx.stroke();
      }

      // Stone Bridge across stream
      ctx.fillStyle = "#4b5563";
      ctx.fillRect(795, 330, 150, 140);
      ctx.strokeStyle = "#9ca3af";
      ctx.lineWidth = 3;
      ctx.strokeRect(795, 330, 150, 140);

      // Spinning Waterwheel next to Blacksmith & Stream
      ctx.save();
      ctx.translate(785, 250);
      ctx.rotate(state.time * 1.4);
      ctx.strokeStyle = "#854d0e";
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.arc(0, 0, 38, 0, Math.PI * 2);
      ctx.stroke();
      for (let i = 0; i < 6; i++) {
        const a = (i * Math.PI) / 3;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(Math.cos(a) * 38, Math.sin(a) * 38);
        ctx.stroke();
      }
      ctx.restore();

      // Draw Back Bamboo Layer
      for (const b of BAMBOO_PROPS) {
        if (b.layer !== "back") continue;
        drawBamboo(ctx, b.x, b.y, b.scale, state.time, b.phase, 1);
      }

      // Draw Obstacles (Houses, Fences, Rocks)
      for (const ob of OBSTACLES) {
        if (ob.kind === "water") continue;
        if (ob.kind === "house") {
          ctx.fillStyle = "#2b211b";
          ctx.fillRect(ob.x, ob.y, ob.w, ob.h);
          ctx.fillStyle = "#451a1a";
          ctx.fillRect(ob.x - 8, ob.y - 14, ob.w + 16, 36);
          ctx.strokeStyle = "#D4AF37";
          ctx.lineWidth = 1.5;
          ctx.strokeRect(ob.x, ob.y, ob.w, ob.h);
          if (ob.label) {
            ctx.fillStyle = "#fef08a";
            ctx.font = "bold 14px sans-serif";
            ctx.textAlign = "center";
            ctx.fillText(ob.label, ob.x + ob.w / 2, ob.y + ob.h / 2 + 12);
          }
        } else if (ob.kind === "fence") {
          ctx.fillStyle = "#5c4033";
          ctx.fillRect(ob.x, ob.y, ob.w, ob.h);
          ctx.strokeStyle = "#8c6239";
          ctx.lineWidth = 2;
          ctx.strokeRect(ob.x, ob.y, ob.w, ob.h);
        } else if (ob.kind === "rock") {
          ctx.beginPath();
          ctx.ellipse(ob.x + ob.w / 2, ob.y + ob.h / 2, ob.w / 2, ob.h / 2, 0, 0, Math.PI * 2);
          ctx.fillStyle = "#374151";
          ctx.fill();
          ctx.strokeStyle = "#6b7280";
          ctx.lineWidth = 2;
          ctx.stroke();
        }
      }

      // Exit Portal (Zone 3)
      const portalOpen = !en.alive;
      ctx.save();
      ctx.translate(2820, 380);
      ctx.beginPath();
      ctx.arc(0, 0, 42, 0, Math.PI * 2);
      ctx.fillStyle = portalOpen ? "rgba(16, 185, 129, 0.25)" : "rgba(100, 116, 139, 0.15)";
      ctx.fill();
      ctx.lineWidth = 4;
      ctx.strokeStyle = portalOpen ? "#34d399" : "#475569";
      ctx.stroke();
      ctx.fillStyle = portalOpen ? "#a7f3d0" : "#94a3b8";
      ctx.font = "bold 13px sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(portalOpen ? "ทางออก (เปิดแล้ว)" : "ทางออก (ล็อก)", 0, 58);
      ctx.restore();

      // Draw Border Mutant Beast (Zone 3)
      if (en.alive) {
        // Telegraph ring during windup
        if (en.windup > 0) {
          ctx.beginPath();
          ctx.arc(en.x, en.y, 76, 0, Math.PI * 2);
          ctx.fillStyle = "rgba(220, 38, 38, 0.22)";
          ctx.fill();
          ctx.strokeStyle = "#ef4444";
          ctx.lineWidth = 2.5;
          ctx.stroke();
        }
        // Contact shadow
        ctx.beginPath();
        ctx.ellipse(en.x, en.y + 24, 28, 10, 0, 0, Math.PI * 2);
        ctx.fillStyle = "rgba(0,0,0,0.55)";
        ctx.fill();

        if (enemyImg.complete && enemyImg.naturalWidth > 0) {
          ctx.save();
          if (en.hitFlash > 0) ctx.filter = "brightness(2.2)";
          ctx.drawImage(enemyImg, en.x - 36, en.y - 44, 72, 72);
          ctx.restore();
        } else {
          ctx.beginPath();
          ctx.arc(en.x, en.y, 26, 0, Math.PI * 2);
          ctx.fillStyle = en.hitFlash > 0 ? "#ffffff" : "#7f1d1d";
          ctx.fill();
        }

        // Enemy HP bar
        ctx.fillStyle = "#09090b";
        ctx.fillRect(en.x - 36, en.y - 56, 72, 8);
        ctx.fillStyle = "#ef4444";
        ctx.fillRect(en.x - 35, en.y - 55, 70 * (en.hp / en.maxHp), 6);
        ctx.fillStyle = "#fca5a5";
        ctx.font = "bold 11px sans-serif";
        ctx.textAlign = "center";
        ctx.fillText("อสูรกลายพันธุ์ชายแดน", en.x, en.y - 62);
      }

      // Draw Chen Xi (Player)
      ctx.beginPath();
      ctx.ellipse(state.px, state.py + 22, 22, 8, 0, 0, Math.PI * 2);
      ctx.fillStyle = "rgba(0,0,0,0.55)";
      ctx.fill();

      // Subtle crimson Qi aura (C-007)
      ctx.beginPath();
      ctx.arc(state.px, state.py, 26 + Math.sin(state.time * 5) * 2, 0, Math.PI * 2);
      ctx.strokeStyle = "rgba(150, 45, 45, 0.55)";
      ctx.lineWidth = 2;
      ctx.stroke();

      if (chenXiImg.complete && chenXiImg.naturalWidth > 0) {
        const frameCount =
          chenXiImg.naturalWidth > chenXiImg.naturalHeight * 1.5
            ? Math.max(1, Math.round(chenXiImg.naturalWidth / chenXiImg.naturalHeight))
            : 1;
        const frameW = chenXiImg.naturalWidth / frameCount;
        const animFrame =
          Math.hypot(state.vx, state.vy) > 10 ? Math.floor(state.time * 8) % frameCount : 0;
        ctx.save();
        ctx.translate(state.px, state.py);
        if (Math.cos(state.facing) < 0) ctx.scale(-1, 1);
        ctx.drawImage(
          chenXiImg,
          animFrame * frameW,
          0,
          frameW,
          chenXiImg.naturalHeight,
          -28,
          -44,
          56,
          68
        );
        ctx.restore();
      } else {
        ctx.beginPath();
        ctx.arc(state.px, state.py, 18, 0, Math.PI * 2);
        ctx.fillStyle = "#962D2D";
        ctx.fill();
      }

      // Broken Sword Slash Arcs (#962D2D Crimson Qi)
      for (const s of state.slashes) {
        const alpha = s.life / s.maxLife;
        ctx.save();
        ctx.translate(s.x, s.y);
        ctx.rotate(s.angle);
        ctx.beginPath();
        ctx.arc(0, 0, 56, -0.95, 0.95);
        ctx.strokeStyle = `rgba(150, 45, 45, ${alpha})`;
        ctx.lineWidth = 14;
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(0, 0, 60, -0.8, 0.8);
        ctx.strokeStyle = `rgba(248, 113, 113, ${alpha * 0.9})`;
        ctx.lineWidth = 4;
        ctx.stroke();
        ctx.restore();
      }

      // Draw Front Bamboo Layer (depth-sorted/transparent if player is near)
      for (const b of BAMBOO_PROPS) {
        if (b.layer !== "front") continue;
        const nearPlayer = Math.hypot(state.px - b.x, state.py - b.y) < 75;
        drawBamboo(ctx, b.x, b.y, b.scale, state.time, b.phase, nearPlayer ? 0.45 : 0.95);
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

      // Floating damage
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
  }, [runKey]);

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-2 text-xs font-mono text-[#D4AF37]">
            <span>ACT 1 VERTICAL SLICE PROTOTYPE</span>
            <span className="rounded border border-emerald-500/40 bg-emerald-500/15 px-2 py-0.5 text-emerald-300">
              [CANON C-006 / C-007 / C-021 / C-023]
            </span>
          </div>
          <h1 className="mt-1 font-serif text-2xl sm:text-3xl font-bold text-white">
            ฉากทดลองบทที่ 1: หมู่บ้านชายแดน → ป่าไผ่ → ลานหินชายป่า
          </h1>
        </div>

        <button
          type="button"
          onClick={() => {
            setPlayerHp(560);
            setEnemyHp(240);
            setEnemyAlive(true);
            setCleared(false);
            setRunKey((k) => k + 1);
          }}
          className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-white/5 px-4 py-2 text-xs font-semibold text-white hover:bg-white/10 cursor-pointer self-start"
        >
          <RotateCcw className="h-4 w-4 text-[#D4AF37]" />
          เริ่มฉากใหม่
        </button>
      </div>

      {/* Live HUD Bar */}
      <div className="ink-card rounded-2xl p-4 grid grid-cols-1 gap-3 sm:grid-cols-3 items-center text-xs">
        <div>
          <div className="text-zinc-400">พื้นที่ปัจจุบัน</div>
          <div className="mt-0.5 font-semibold text-[#D4AF37] text-sm">{zoneName}</div>
        </div>
        <div>
          <div className="flex justify-between text-zinc-300 mb-1">
            <span>เฉินซี (กระบี่หักสะบั้นสวรรค์)</span>
            <span className="font-mono">{playerHp}/560</span>
          </div>
          <div className="h-2 rounded-full bg-black/60 overflow-hidden border border-white/10">
            <div
              className="h-full bg-[#962D2D] transition-all"
              style={{ width: `${(playerHp / 560) * 100}%` }}
            />
          </div>
        </div>
        <div>
          <div className="flex justify-between text-zinc-300 mb-1">
            <span>เป้าหมาย: อสูรกลายพันธุ์ชายแดน</span>
            <span className="font-mono">{enemyAlive ? `${enemyHp}/240` : "กำจัดแล้ว ✓"}</span>
          </div>
          <div className="h-2 rounded-full bg-black/60 overflow-hidden border border-white/10">
            <div
              className="h-full bg-emerald-500 transition-all"
              style={{ width: `${enemyAlive ? (enemyHp / 240) * 100 : 100}%` }}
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
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/80 backdrop-blur-sm p-6 text-center">
            <Sparkles className="h-10 w-10 text-[#D4AF37] mb-3" />
            <h2 className="font-serif text-2xl sm:text-3xl font-bold text-white">
              ผ่านฉากทดลองบทที่ 1 สำเร็จ!
            </h2>
            <p className="mt-2 max-w-md text-sm text-zinc-300">
              เฉินซีฝ่าแนวป่าไผ่และกำจัดอสูรกลายพันธุ์ชายแดนด้วยปราณโลหิตสีแดงชาด (#962D2D) เปิดประตูสู่บทที่ 2 เรียบร้อยแล้ว
            </p>
            <div className="mt-5 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => {
                  setPlayerHp(560);
                  setEnemyHp(240);
                  setEnemyAlive(true);
                  setCleared(false);
                  setRunKey((k) => k + 1);
                }}
                className="inline-flex items-center gap-2 rounded-xl bg-[#962D2D] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#b23838] cursor-pointer"
              >
                <RotateCcw className="h-4 w-4" />
                เล่นฉากทดลองอีกครั้ง
              </button>
              <Link
                href="/story"
                className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-white/5 px-5 py-2.5 text-sm font-medium text-white hover:bg-white/10"
              >
                ดูโครงเรื่องบทที่ 1–10
                <ArrowRight className="h-4 w-4 text-[#D4AF37]" />
              </Link>
            </div>
          </div>
        )}
      </div>

      {/* Controls Legend */}
      <div className="ink-card rounded-xl p-4 flex flex-wrap items-center justify-between gap-4 text-xs text-zinc-300">
        <div className="flex flex-wrap items-center gap-4">
          <span className="inline-flex items-center gap-1.5">
            <kbd className="rounded bg-white/10 px-2 py-0.5 font-mono text-[#D4AF37]">WASD</kbd> หรือ{" "}
            <kbd className="rounded bg-white/10 px-2 py-0.5 font-mono text-[#D4AF37]">ลูกศร</kbd> เดิน
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Sword className="h-3.5 w-3.5 text-[#962D2D]" />
            <kbd className="rounded bg-white/10 px-2 py-0.5 font-mono text-[#D4AF37]">J / Space / คลิก</kbd> ฟันกระบี่หัก (ปราณโลหิต #962D2D)
          </span>
          <span className="inline-flex items-center gap-1.5">
            <ShieldAlert className="h-3.5 w-3.5 text-amber-400" />
            <kbd className="rounded bg-white/10 px-2 py-0.5 font-mono text-[#D4AF37]">Shift / K</kbd> พุ่งหลบ
          </span>
        </div>
        <div className="text-zinc-400">
          เดินขวาข้ามสะพานหิน → ฝ่าป่าไผ่ → กำจัดอสูรในลานหิน → เข้าทางออก
        </div>
      </div>
    </div>
  );
}

function drawBamboo(
  ctx: CanvasRenderingContext2D,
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
  const sway = Math.sin(time * 1.8 + phase) * 4;

  // Stalks
  for (const offsetX of [-10, 2, 12]) {
    ctx.strokeStyle = "#15803d";
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(offsetX, 0);
    ctx.quadraticCurveTo(offsetX + sway * 0.5, -55, offsetX + sway, -110);
    ctx.stroke();

    // Bamboo leaves
    ctx.fillStyle = "#22c55e";
    ctx.beginPath();
    ctx.ellipse(offsetX + sway - 8, -95, 14, 4, -0.4, 0, Math.PI * 2);
    ctx.ellipse(offsetX + sway + 10, -85, 14, 4, 0.35, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}
