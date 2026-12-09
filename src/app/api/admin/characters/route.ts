import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { authorizeRequest, recordAuditLog } from "@/lib/auth";
import { CharacterUpdateSchema } from "@/lib/schemas";

export async function PATCH(req: Request) {
  const auth = await authorizeRequest(req, "write");
  if (!auth.authorized) {
    await recordAuditLog(auth.actor, "write", "PATCH /api/admin/characters", "", "denied");
    return NextResponse.json({ error: auth.reason || "Unauthorized" }, { status: 401 });
  }
  try {
    const json = (await req.json()) as { id?: string; [k: string]: unknown };
    if (!json.id) {
      return NextResponse.json({ error: "Missing character id" }, { status: 400 });
    }
    const parsed = CharacterUpdateSchema.safeParse(json);
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
    }
    const character = await prisma.character.update({
      where: { id: json.id },
      data: parsed.data,
    });
    await recordAuditLog(auth.actor, "write", "PATCH /api/admin/characters", character.slug, "allowed");
    return NextResponse.json({ character });
  } catch (err) {
    return NextResponse.json({ error: String(err) }, { status: 500 });
  }
}
