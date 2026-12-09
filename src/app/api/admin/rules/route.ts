import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { isAdminAuthenticated } from "@/lib/auth";
import { HeavenlyRuleUpdateSchema } from "@/lib/schemas";

export async function PATCH(req: Request) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  try {
    const json = (await req.json()) as { id?: string; code?: string; [k: string]: unknown };
    if (!json.id && !json.code) {
      return NextResponse.json({ error: "Missing rule id or code" }, { status: 400 });
    }
    const parsed = HeavenlyRuleUpdateSchema.safeParse(json);
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
    }
    const rule = await prisma.heavenlyRule.update({
      where: json.id ? { id: json.id } : { code: json.code },
      data: parsed.data,
    });
    return NextResponse.json({ rule });
  } catch (err) {
    return NextResponse.json({ error: String(err) }, { status: 500 });
  }
}
