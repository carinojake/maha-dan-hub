import { NextResponse } from "next/server";
import fs from "node:fs";
import path from "node:path";
import { authorizeRequest, recordAuditLog } from "@/lib/auth";

const ALLOWED_IMAGE_EXTS = new Set([".png", ".jpg", ".jpeg", ".webp"]);
const ALLOWED_VIDEO_EXTS = new Set([".mp4", ".webm", ".mov"]);
const MAX_IMAGE_BYTES = 5 * 1024 * 1024;
const MAX_VIDEO_BYTES = 25 * 1024 * 1024;

export async function POST(req: Request) {
  const auth = await authorizeRequest(req, "upload");
  if (!auth.authorized) {
    await recordAuditLog(auth.actor, "upload", "POST /api/admin/upload", "", "denied");
    return NextResponse.json({ error: auth.reason || "Unauthorized" }, { status: 401 });
  }

  try {
    const formData = await req.formData();
    const file = formData.get("file");
    const category = String(formData.get("category") || "misc").replace(/[^a-z0-9_-]/gi, "");
    const slug = String(formData.get("slug") || "asset").replace(/[^a-z0-9_-]/gi, "");

    if (!(file instanceof File)) {
      return NextResponse.json({ error: "Missing file" }, { status: 400 });
    }

    const ext = path.extname(file.name).toLowerCase() || ".png";
    const isVideo = ALLOWED_VIDEO_EXTS.has(ext);
    if (!ALLOWED_IMAGE_EXTS.has(ext) && !isVideo) {
      return NextResponse.json(
        { error: "รองรับเฉพาะภาพ (.png, .jpg, .webp) หรือวิดีโอ (.mp4, .webm)" },
        { status: 400 }
      );
    }

    const maxBytes = isVideo ? MAX_VIDEO_BYTES : MAX_IMAGE_BYTES;
    if (file.size > maxBytes) {
      return NextResponse.json(
        { error: isVideo ? "วิดีโอใหญ่เกิน 25MB" : "ไฟล์ภาพใหญ่เกิน 5MB" },
        { status: 400 }
      );
    }

    const fileName = `${slug}_${Date.now()}${ext}`;
    const relUrl = `/api/uploads/${category}/${fileName}`;
    const absPath = path.join(process.cwd(), "public", "assets", "uploads", category, fileName);

    fs.mkdirSync(path.dirname(absPath), { recursive: true });
    const arrayBuf = await file.arrayBuffer();
    fs.writeFileSync(absPath, Buffer.from(arrayBuf));

    await recordAuditLog(auth.actor, "upload", "POST /api/admin/upload", relUrl, "allowed");
    return NextResponse.json({ url: relUrl }, { status: 201 });
  } catch (err) {
    return NextResponse.json({ error: String(err) }, { status: 500 });
  }
}
