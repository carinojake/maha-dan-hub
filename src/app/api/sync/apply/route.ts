import { NextResponse } from "next/server";
import fs from "node:fs";
import path from "node:path";
import { prisma } from "@/lib/prisma";
import { isAdminAuthenticated } from "@/lib/auth";
import { SyncRequestSchema } from "@/lib/schemas";
import { buildMasterExportPayload, generateDiffForTarget } from "@/lib/sync";

export async function POST(req: Request) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  try {
    const json = await req.json();
    const parsed = SyncRequestSchema.safeParse(json);
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
    }

    const payload = await buildMasterExportPayload();
    const nextContent = JSON.stringify(payload, null, 2) + "\n";
    const results = [];

    for (const targetId of parsed.data.targets) {
      const preview = generateDiffForTarget(targetId, nextContent);
      if (!preview.projectExists) {
        results.push({ targetId, status: "skipped", reason: "Target directory not found" });
        continue;
      }
      fs.mkdirSync(path.dirname(preview.absPath), { recursive: true });
      fs.writeFileSync(preview.absPath, nextContent, "utf8");

      await prisma.syncLog.create({
        data: {
          targetProject: targetId,
          summary: `Synced ${payload.counts.characters} heroes, ${payload.counts.skills} skills, ${payload.counts.equipments} items`,
          diffSnapshot: preview.patch.slice(0, 4000),
        },
      });
      results.push({ targetId, status: "synced", path: preview.relativeDataPath });
    }

    return NextResponse.json({ results });
  } catch (err) {
    return NextResponse.json({ error: String(err) }, { status: 500 });
  }
}
