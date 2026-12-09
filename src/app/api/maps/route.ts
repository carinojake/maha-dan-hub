import { NextResponse } from "next/server";
import fs from "node:fs";
import path from "node:path";
import { ensureMapsDir, readMapManifest, writeMapManifest, MapAssetItem } from "@/lib/maps";

const ALLOWED_IMAGE_EXTS = new Set([".png", ".jpg", ".jpeg", ".webp"]);
const MAX_IMAGE_BYTES = 10 * 1024 * 1024;

export async function GET() {
  const maps = readMapManifest();
  return NextResponse.json({ maps });
}

export async function POST(req: Request) {
  try {
    const formData = await req.formData();
    const file = formData.get("file");
    const title = String(formData.get("title") || "").trim();
    const realm = String(formData.get("realm") || "แผนที่โลก").trim();
    const description = String(formData.get("description") || "").trim();

    if (!title) {
      return NextResponse.json({ error: "กรุณาระบุชื่อภาพแผนที่" }, { status: 400 });
    }
    if (!(file instanceof File)) {
      return NextResponse.json({ error: "กรุณาเลือกไฟล์ภาพแผนที่" }, { status: 400 });
    }

    const ext = path.extname(file.name).toLowerCase() || ".png";
    if (!ALLOWED_IMAGE_EXTS.has(ext)) {
      return NextResponse.json(
        { error: "รองรับเฉพาะไฟล์ภาพ (.png, .jpg, .jpeg, .webp)" },
        { status: 400 }
      );
    }
    if (file.size > MAX_IMAGE_BYTES) {
      return NextResponse.json({ error: "ไฟล์ภาพใหญ่เกิน 10MB" }, { status: 400 });
    }

    const mapsDir = ensureMapsDir();
    const id = `map_${Date.now()}`;
    const safeBase = title
      .toLowerCase()
      .replace(/[^a-z0-9_-]/g, "_")
      .replace(/_+/g, "_")
      .slice(0, 40) || "map";
    const fileName = `${safeBase}_${Date.now()}${ext}`;
    const absPath = path.join(mapsDir, fileName);

    const buf = Buffer.from(await file.arrayBuffer());
    fs.writeFileSync(absPath, buf);

    const newItem: MapAssetItem = {
      id,
      title,
      realm,
      description,
      imageUrl: `/api/uploads/maps/${fileName}`,
      fileName,
      createdAt: new Date().toISOString(),
    };

    const items = readMapManifest();
    items.unshift(newItem);
    writeMapManifest(items);

    return NextResponse.json({ map: newItem }, { status: 201 });
  } catch (err) {
    return NextResponse.json({ error: String(err) }, { status: 500 });
  }
}

export async function DELETE(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");
    if (!id) {
      return NextResponse.json({ error: "Missing map id" }, { status: 400 });
    }

    const items = readMapManifest();
    const target = items.find((m) => m.id === id);
    if (!target) {
      return NextResponse.json({ error: "Map not found" }, { status: 404 });
    }

    const mapsDir = ensureMapsDir();
    const absPath = path.join(mapsDir, path.basename(target.fileName));
    if (fs.existsSync(absPath)) {
      fs.unlinkSync(absPath);
    }

    writeMapManifest(items.filter((m) => m.id !== id));
    return NextResponse.json({ deleted: true });
  } catch (err) {
    return NextResponse.json({ error: String(err) }, { status: 500 });
  }
}
