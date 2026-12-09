import { createTwoFilesPatch } from "diff";
import fs from "node:fs";
import path from "node:path";
import { prisma } from "./prisma";

export interface TargetGameProject {
  id: string;
  name: string;
  engine: "Godot 4" | "TypeScript" | "Prototype";
  relativeDataPath: string;
}

export const TARGET_GAME_PROJECTS: TargetGameProject[] = [
  { id: "maha-dan-morta", name: "Maha Dan Morta (Desktop/iPad)", engine: "Godot 4", relativeDataPath: "maha-dan-morta/data/master_sync.json" },
  { id: "maha-dan-morta-mobile", name: "Maha Dan Morta Mobile", engine: "Godot 4", relativeDataPath: "maha-dan-morta-mobile/data/master_sync.json" },
  { id: "online-prototype", name: "Online Prototype (Web/TS)", engine: "TypeScript", relativeDataPath: "online-prototype/data/master_sync.json" },
  { id: "yulgang-rpg", name: "Yulgang RPG Prototype", engine: "Prototype", relativeDataPath: "yulgang-rpg/data/master_sync.json" },
  { id: "japan-rpg", name: "Japan RPG Prototype", engine: "Prototype", relativeDataPath: "japan-rpg/data/master_sync.json" },
  { id: "2d", name: "2D Sandbox Prototype", engine: "Prototype", relativeDataPath: "2d/data/master_sync.json" },
  { id: "immortals-inspired-demo", name: "Immortals Demo", engine: "Prototype", relativeDataPath: "immortals-inspired-demo/data/master_sync.json" },
];

export async function buildMasterExportPayload() {
  const [realms, characters, equipments, rules, conceptSheets, monsters] = await Promise.all([
    prisma.realm.findMany({ orderBy: { slug: "asc" } }),
    prisma.character.findMany({ include: { skills: { orderBy: { keyBind: "asc" } } }, orderBy: { slug: "asc" } }),
    prisma.equipment.findMany({ orderBy: { slug: "asc" } }),
    prisma.heavenlyRule.findMany({ orderBy: { code: "asc" } }),
    prisma.conceptSheet.findMany({ orderBy: { slug: "asc" } }),
    prisma.monster.findMany({ orderBy: [{ tier: "asc" }, { slug: "asc" }] }),
  ]);

  return {
    schemaVersion: "1.1.0",
    source: "maha-dan-hub",
    counts: {
      realms: realms.length,
      characters: characters.length,
      skills: characters.reduce((acc, c) => acc + c.skills.length, 0),
      equipments: equipments.length,
      rules: rules.length,
      conceptSheets: conceptSheets.length,
      monsters: monsters.length,
    },
    realms: realms.map((r) => ({
      slug: r.slug,
      nameTh: r.nameTh,
      nameZh: r.nameZh,
      setBonusName: r.setBonusName,
      setBonusDesc: r.setBonusDesc,
      setBonusStats: r.setBonusStats,
    })),
    characters: characters.map((c) => ({
      slug: c.slug,
      nameTh: c.nameTh,
      title: c.title,
      realmSlug: c.realmSlug,
      canonStatus: c.canonStatus,
      stats: { maxHp: c.maxHp, maxSp: c.maxSp, speed: c.speed, atk: c.atk, crit: c.crit, range: c.range, isRanged: c.isRanged },
      skills: c.skills.map((s) => ({
        keyBind: s.keyBind,
        nameTh: s.nameTh,
        spCost: s.spCost,
        cooldown: s.cooldown,
        element: s.element,
        description: s.description,
      })),
    })),
    equipments: equipments.map((e) => ({
      slug: e.slug,
      nameTh: e.nameTh,
      slot: e.slot,
      rarity: e.rarity,
      realmSlug: e.realmSlug,
      stats: { atk: e.atk, maxHp: e.maxHp, maxSp: e.maxSp, crit: e.crit, dmgRed: e.dmgRed },
      cost: e.cost,
      description: e.description,
    })),
    heavenlyRules: rules.map((rl) => ({
      code: rl.code,
      title: rl.title,
      status: rl.status,
      progressPct: rl.progressPct,
    })),
    conceptSheets: conceptSheets.map((cs) => ({
      slug: cs.slug,
      title: cs.title,
      category: cs.category,
      characterSlug: cs.characterSlug,
      imageUrl: cs.imageUrl,
      canonStatus: cs.canonStatus,
    })),
    monsters: monsters.map((m) => ({
      slug: m.slug,
      nameTh: m.nameTh,
      title: m.title,
      tier: m.tier,
      realmSlug: m.realmSlug,
      stats: { maxHp: m.maxHp, atk: m.atk },
      spriteUrl: m.spriteUrl,
      sheetUrl: m.sheetUrl,
      canonStatus: m.canonStatus,
    })),
  };
}

export function getRocgRoot(): string {
  return process.env.ROCG_ROOT_PATH || "/Users/jake/Downloads/rocg";
}

export function generateDiffForTarget(targetId: string, nextContent: string) {
  const target = TARGET_GAME_PROJECTS.find((t) => t.id === targetId);
  if (!target) {
    throw new Error(`Unknown target project: ${targetId}`);
  }
  const absPath = path.resolve(getRocgRoot(), target.relativeDataPath);
  const projectDir = path.resolve(getRocgRoot(), target.id);
  const projectExists = fs.existsSync(projectDir);
  const prevContent = fs.existsSync(absPath) ? fs.readFileSync(absPath, "utf8") : "";
  const patch = createTwoFilesPatch(
    `${target.relativeDataPath} (current)`,
    `${target.relativeDataPath} (new)`,
    prevContent,
    nextContent,
    "",
    "",
    { context: 3 }
  );

  return {
    targetId: target.id,
    name: target.name,
    engine: target.engine,
    relativeDataPath: target.relativeDataPath,
    absPath,
    projectExists,
    hasChanges: prevContent !== nextContent,
    patch,
  };
}
