import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { authorizeRequest, recordAuditLog } from "@/lib/auth";
import { SkillInputSchema } from "@/lib/schemas";

export async function GET() {
  const skills = await prisma.skill.findMany({
    include: { character: { select: { slug: true, nameTh: true } } },
    orderBy: [{ characterId: "asc" }, { keyBind: "asc" }],
  });
  return NextResponse.json({ skills });
}

export async function POST(req: Request) {
  const auth = await authorizeRequest(req, "write");
  if (!auth.authorized) {
    await recordAuditLog(auth.actor, "write", "POST /api/admin/skills", "", "denied");
    return NextResponse.json({ error: auth.reason || "Unauthorized" }, { status: 401 });
  }
  try {
    const json = await req.json();
    const parsed = SkillInputSchema.safeParse(json);
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
    }
    const skill = await prisma.skill.upsert({
      where: {
        characterId_keyBind: {
          characterId: parsed.data.characterId,
          keyBind: parsed.data.keyBind,
        },
      },
      update: parsed.data,
      create: parsed.data,
    });
    await recordAuditLog(auth.actor, "write", "POST /api/admin/skills", `${skill.characterId}:${skill.keyBind}`, "allowed");
    return NextResponse.json({ skill }, { status: 201 });
  } catch (err) {
    return NextResponse.json({ error: String(err) }, { status: 500 });
  }
}
