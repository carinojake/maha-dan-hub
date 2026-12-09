import fs from "node:fs";
import path from "node:path";

export interface MapAssetItem {
  id: string;
  title: string;
  realm: string;
  description: string;
  imageUrl: string;
  fileName: string;
  createdAt: string;
}

const MAPS_DIR = path.join(process.cwd(), "public", "assets", "uploads", "maps");
const MANIFEST_PATH = path.join(MAPS_DIR, "manifest.json");

export function ensureMapsDir(): string {
  fs.mkdirSync(MAPS_DIR, { recursive: true });
  return MAPS_DIR;
}

export function readMapManifest(): MapAssetItem[] {
  try {
    if (!fs.existsSync(MANIFEST_PATH)) return [];
    const raw = fs.readFileSync(MANIFEST_PATH, "utf-8");
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as MapAssetItem[]) : [];
  } catch {
    return [];
  }
}

export function writeMapManifest(items: MapAssetItem[]): void {
  ensureMapsDir();
  fs.writeFileSync(MANIFEST_PATH, JSON.stringify(items, null, 2), "utf-8");
}
