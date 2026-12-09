import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { authorizeRequest, recordAuditLog } from "@/lib/auth";
import { ConceptSheetInputSchema } from "@/lib/schemas";

export async function GET(req: Request) {
  const auth = await authorizeRequest(req, "read");
  if (!auth.authorized) {
    await recordAuditLog(auth.actor, "read", "GET /api/admin/concept-sheets", "", "denied");
    return NextResponse.json({ error: auth.reason || "Unauthorized" }, { status: 401 });
  }
  const sheets = await prisma.conceptSheet.findMany({ orderBy: [{ category: "asc" }, { slug: "asc" }] });
  return NextResponse.json({ sheets });
}

export async function POST(req: Request) {
  const auth = await authorizeRequest(req, "write");
  if (!auth.authorized) {
    await recordAuditLog(auth.actor, "write", "POST /api/admin/concept-sheets", "", "denied");
    return NextResponse.json({ error: auth.reason || "Unauthorized" }, { status: 401 });
  }
  try {
    const json = await req.json();
    const parsed = ConceptSheetInputSchema.safeParse(json);
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
    }
    const sheet = await prisma.conceptSheet.upsert({
      where: { slug: parsed.data.slug },
      update: parsed.data,
      create: parsed.data,
    });
    await recordAuditLog(auth.actor, "write", "POST /api/admin/concept-sheets", sheet.slug, "allowed");
    return NextResponse.json({ sheet }, { status: 201 });
  } catch (err) {
    return NextResponse.json({ error: String(err) }, { status: 500 });
  }
}

export async function DELETE(req: Request) {
  const auth = await authorizeRequest(req, "write");
  if (!auth.authorized) {
    await recordAuditLog(auth.actor, "write", "DELETE /api/admin/concept-sheets", "", "denied");
    return NextResponse.json({ error: auth.reason || "Unauthorized" }, { status: 401 });
  }
  const { searchParams } = new URL(req.url);
  const id = searchParams.get("id");
  if (!id) return NextResponse.json({ error: "Missing id" }, { status: 400 });
  await prisma.conceptSheet.delete({ where: { id } });
  await recordAuditLog(auth.actor, "write", "DELETE /api/admin/concept-sheets", id, "allowed");
  return NextResponse.json({ deleted: true });
}
