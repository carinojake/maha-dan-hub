import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { authorizeRequest, recordAuditLog } from "@/lib/auth";
import { EquipmentInputSchema } from "@/lib/schemas";

export async function GET() {
  const items = await prisma.equipment.findMany({ orderBy: [{ slot: "asc" }, { cost: "asc" }] });
  return NextResponse.json({ items });
}

export async function POST(req: Request) {
  const auth = await authorizeRequest(req, "write");
  if (!auth.authorized) {
    await recordAuditLog(auth.actor, "write", "POST /api/admin/equipment", "", "denied");
    return NextResponse.json({ error: auth.reason || "Unauthorized" }, { status: 401 });
  }
  try {
    const json = await req.json();
    const parsed = EquipmentInputSchema.safeParse(json);
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
    }
    const item = await prisma.equipment.upsert({
      where: { slug: parsed.data.slug },
      update: parsed.data,
      create: parsed.data,
    });
    await recordAuditLog(auth.actor, "write", "POST /api/admin/equipment", item.slug, "allowed");
    return NextResponse.json({ item }, { status: 201 });
  } catch (err) {
    return NextResponse.json({ error: String(err) }, { status: 500 });
  }
}

export async function PATCH(req: Request) {
  const auth = await authorizeRequest(req, "write");
  if (!auth.authorized) {
    await recordAuditLog(auth.actor, "write", "PATCH /api/admin/equipment", "", "denied");
    return NextResponse.json({ error: auth.reason || "Unauthorized" }, { status: 401 });
  }
  try {
    const json = (await req.json()) as { id?: string; iconUrl?: string; nameTh?: string; description?: string };
    if (!json.id) {
      return NextResponse.json({ error: "Missing equipment id" }, { status: 400 });
    }
    const data: Record<string, string> = {};
    if (json.iconUrl) data.iconUrl = json.iconUrl;
    if (json.nameTh) data.nameTh = json.nameTh;
    if (json.description) data.description = json.description;

    const item = await prisma.equipment.update({
      where: { id: json.id },
      data,
    });
    await recordAuditLog(auth.actor, "write", "PATCH /api/admin/equipment", item.slug, "allowed");
    return NextResponse.json({ item });
  } catch (err) {
    return NextResponse.json({ error: String(err) }, { status: 500 });
  }
}

export async function DELETE(req: Request) {
  const auth = await authorizeRequest(req, "write");
  if (!auth.authorized) {
    await recordAuditLog(auth.actor, "write", "DELETE /api/admin/equipment", "", "denied");
    return NextResponse.json({ error: auth.reason || "Unauthorized" }, { status: 401 });
  }
  const { searchParams } = new URL(req.url);
  const id = searchParams.get("id");
  if (!id) return NextResponse.json({ error: "Missing id" }, { status: 400 });
  await prisma.equipment.delete({ where: { id } });
  await recordAuditLog(auth.actor, "write", "DELETE /api/admin/equipment", id, "allowed");
  return NextResponse.json({ deleted: true });
}
