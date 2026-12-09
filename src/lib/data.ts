import { prisma } from "./prisma";
import { TARGET_GAME_PROJECTS } from "./sync";
import fs from "node:fs";
import path from "node:path";
import { connection } from "next/server";

export async function getHubData() {
  await connection();
  try {
    const [realms, characters, equipments, rules, chapters, syncLogs, conceptSheets, monsters, auditLogs] = await Promise.all([
      prisma.realm.findMany({ orderBy: { slug: "asc" } }),
      prisma.character.findMany({
        include: { skills: { orderBy: { keyBind: "asc" } } },
        orderBy: { slug: "asc" },
      }),
      prisma.equipment.findMany({ orderBy: [{ slot: "asc" }, { cost: "asc" }] }),
      prisma.heavenlyRule.findMany({ orderBy: { code: "asc" } }),
      prisma.storyChapter.findMany({ orderBy: { chapterNumber: "asc" } }),
      prisma.syncLog.findMany({ orderBy: { exportedAt: "desc" }, take: 15 }),
      prisma.conceptSheet.findMany({ orderBy: [{ category: "asc" }, { slug: "asc" }] }),
      prisma.monster.findMany({ orderBy: [{ tier: "asc" }, { slug: "asc" }] }),
      prisma.aiAuditLog.findMany({ orderBy: { createdAt: "desc" }, take: 25 }),
    ]);

    const rocgRoot = process.env.ROCG_ROOT_PATH || "/Users/jake/Downloads/rocg";
    const gameProjects = TARGET_GAME_PROJECTS.map((p) => {
      const syncFile = path.resolve(rocgRoot, p.relativeDataPath);
      const exists = fs.existsSync(path.resolve(rocgRoot, p.id));
      const synced = fs.existsSync(syncFile);
      return {
        ...p,
        exists,
        synced,
        lastModified: synced ? fs.statSync(syncFile).mtime.toISOString() : null,
      };
    });

    return {
      dbConnected: true,
      realms,
      characters,
      equipments,
      rules,
      chapters,
      syncLogs,
      conceptSheets,
      monsters,
      auditLogs,
      gameProjects,
    };
  } catch (err) {
    console.error("Database connection unavailable:", err);
    return {
      dbConnected: false,
      realms: [],
      characters: [],
      equipments: [],
      rules: [],
      chapters: [],
      syncLogs: [],
      conceptSheets: [],
      monsters: [],
      auditLogs: [],
      gameProjects: TARGET_GAME_PROJECTS.map((p) => ({
        ...p,
        exists: false,
        synced: false,
        lastModified: null,
      })),
    };
  }
}
