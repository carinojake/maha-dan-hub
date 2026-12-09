import { NextResponse } from "next/server";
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
    const previews = parsed.data.targets.map((id) => generateDiffForTarget(id, nextContent));
    return NextResponse.json({ previews, counts: payload.counts });
  } catch (err) {
    return NextResponse.json({ error: String(err) }, { status: 500 });
  }
}
