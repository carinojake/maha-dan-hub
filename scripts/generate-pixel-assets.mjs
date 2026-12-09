import fs from "node:fs";
import path from "node:path";
import zlib from "node:zlib";

function crc32(buf) {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) {
    c ^= buf[i];
    for (let k = 0; k < 8; k++) {
      c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    }
  }
  return (c ^ 0xffffffff) >>> 0;
}

function makeChunk(type, data) {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length, 0);
  const typeBuf = Buffer.from(type, "ascii");
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(Buffer.concat([typeBuf, data])), 0);
  return Buffer.concat([len, typeBuf, data, crc]);
}

function encodePNG(width, height, rgba) {
  const sig = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 6; // RGBA
  ihdr[10] = 0;
  ihdr[11] = 0;
  ihdr[12] = 0;

  const raw = Buffer.alloc(height * (1 + width * 4));
  for (let y = 0; y < height; y++) {
    const rowStart = y * (1 + width * 4);
    raw[rowStart] = 0;
    for (let x = 0; x < width; x++) {
      const src = (y * width + x) * 4;
      const dst = rowStart + 1 + x * 4;
      raw[dst] = rgba[src];
      raw[dst + 1] = rgba[src + 1];
      raw[dst + 2] = rgba[src + 2];
      raw[dst + 3] = rgba[src + 3];
    }
  }

  const idat = zlib.deflateSync(raw);
  return Buffer.concat([sig, makeChunk("IHDR", ihdr), makeChunk("IDAT", idat), makeChunk("IEND", Buffer.alloc(0))]);
}

function hexToRgb(hex) {
  const clean = hex.replace("#", "");
  return [
    parseInt(clean.slice(0, 2), 16),
    parseInt(clean.slice(2, 4), 16),
    parseInt(clean.slice(4, 6), 16),
  ];
}

function drawEquipmentPng(outPath, slot, primaryHex) {
  const size = 32;
  const buf = new Uint8Array(size * size * 4);
  const [pr, pg, pb] = hexToRgb(primaryHex);

  const setPx = (x, y, r, g, b, a = 255) => {
    if (x < 0 || y < 0 || x >= size || y >= size) return;
    const i = (y * size + x) * 4;
    buf[i] = r;
    buf[i + 1] = g;
    buf[i + 2] = b;
    buf[i + 3] = a;
  };

  // Dark obsidian backdrop
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const border = x === 0 || y === 0 || x === size - 1 || y === size - 1;
      setPx(x, y, border ? 45 : 16, border ? 45 : 16, border ? 55 : 22, 255);
    }
  }

  if (slot === "weapon") {
    for (let i = 6; i < 25; i++) {
      setPx(i, 31 - i, pr, pg, pb);
      setPx(i + 1, 31 - i, 240, 240, 250);
    }
    for (let k = -2; k <= 2; k++) setPx(10 + k, 21 + k, 212, 175, 55);
    setPx(7, 24, 120, 75, 45);
    setPx(6, 25, 120, 75, 45);
  } else if (slot === "armor") {
    for (let y = 7; y < 25; y++) {
      for (let x = 9; x < 23; x++) {
        const edge = x === 9 || x === 22 || y === 7 || y === 24;
        setPx(x, y, edge ? 212 : pr, edge ? 175 : pg, edge ? 55 : pb);
      }
    }
    for (let x = 6; x < 9; x++) for (let y = 8; y < 14; y++) setPx(x, y, pr, pg, pb);
    for (let x = 23; x < 26; x++) for (let y = 8; y < 14; y++) setPx(x, y, pr, pg, pb);
  } else if (slot === "boots") {
    // 16-bit boot silhouette
    for (let y = 8; y < 22; y++) {
      for (let x = 10; x < 17; x++) {
        setPx(x, y, pr, pg, pb);
      }
    }
    for (let y = 18; y < 24; y++) {
      for (let x = 10; x < 24; x++) {
        const sole = y === 23;
        setPx(x, y, sole ? 212 : pr, sole ? 175 : pg, sole ? 55 : pb);
      }
    }
  } else {
    // relic / orb / talisman
    const cx = 16;
    const cy = 16;
    for (let y = 6; y < 26; y++) {
      for (let x = 6; x < 26; x++) {
        const d = Math.hypot(x - cx, y - cy);
        if (d < 8) setPx(x, y, pr, pg, pb);
        else if (d < 9.5) setPx(x, y, 212, 175, 55);
      }
    }
    setPx(13, 13, 255, 255, 255);
    setPx(14, 13, 255, 255, 255);
  }

  fs.mkdirSync(path.dirname(outPath), { recursive: true });
  fs.writeFileSync(outPath, encodePNG(size, size, buf));
}

function drawHeroBannerPng(outPath) {
  const w = 160;
  const h = 90;
  const buf = new Uint8Array(w * h * 4);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const i = (y * w + x) * 4;
      const dx = (x - 80) / 80;
      const dy = (y - 45) / 45;
      const glow = Math.max(0, 1 - Math.hypot(dx, dy));
      buf[i] = Math.min(255, Math.floor(11 + glow * 110));
      buf[i + 1] = Math.min(255, Math.floor(11 + glow * 22));
      buf[i + 2] = Math.min(255, Math.floor(14 + glow * 28));
      buf[i + 3] = 255;
    }
  }
  // Broken Heaven-Cleaving Sword diagonal + blood qi sparks
  for (let t = 22; t < 130; t++) {
    const x = t;
    const y = Math.floor(72 - (t - 22) * 0.48);
    for (let off = -2; off <= 2; off++) {
      if (t > 88 && t < 94) continue; // broken gap
      const idx = ((y + off) * w + x) * 4;
      if (idx >= 0 && idx + 3 < buf.length) {
        const isCore = Math.abs(off) <= 1;
        buf[idx] = isCore ? 225 : 150;
        buf[idx + 1] = isCore ? 225 : 45;
        buf[idx + 2] = isCore ? 235 : 45;
      }
    }
  }
  fs.mkdirSync(path.dirname(outPath), { recursive: true });
  fs.writeFileSync(outPath, encodePNG(w, h, buf));
}

const ITEMS = [
  ["jade_sword", "weapon", "#38bdf8"],
  ["thunder_spear", "weapon", "#fbbf24"],
  ["blood_blade", "weapon", "#f87171"],
  ["star_fan", "weapon", "#c084fc"],
  ["heaven_halberd", "weapon", "#fde047"],
  ["patched_hemp_robe", "armor", "#a3e635"],
  ["talisman_ward_vestment", "armor", "#60a5fa"],
  ["obsidian_copper_plate", "armor", "#fb923c"],
  ["frost_silk_robe", "armor", "#93c5fd"],
  ["golden_dragon_armor", "armor", "#facc15"],
  ["spirit_orb", "relic", "#34d399"],
  ["bagua_charm", "relic", "#22d3ee"],
  ["frost_jade", "relic", "#60a5fa"],
  ["demon_heart", "relic", "#fb7185"],
  ["immortal_pill", "relic", "#4ade80"],
  ["sword_default", "weapon", "#962d2d"],
  ["crimson_broken_sword", "weapon", "#dc2626"],
  ["jade_flying_sword", "weapon", "#38bdf8"],
  ["mustard_talisman_scroll", "weapon", "#eab308"],
  ["blood_thorn_chain", "weapon", "#a855f7"],
  ["sun_thunder_spear", "weapon", "#fbbf24"],
  ["hanfu_crimson_gold", "armor", "#f43f5e"],
  ["muted_green_elder_robe", "armor", "#4ade80"],
  ["white_fox_guardian", "relic", "#f8fafc"],
  ["soul_devouring_furnace", "relic", "#fb923c"],
  ["divine_golden_halo", "relic", "#facc15"],
  ["mortal_straw_sandals", "boots", "#a16207"],
  ["cloud_stepping_boots", "boots", "#38bdf8"],
  ["shadow_stride_greaves", "boots", "#a855f7"],
  ["celestial_lightning_boots", "boots", "#fbbf24"],
  ["spirit_petal_fan", "weapon", "#f472b6"],
  ["elder_alchemy_staff", "weapon", "#fb923c"],
  ["bagua_taoist_boots", "boots", "#facc15"],
  ["crimson_blossom_boots", "boots", "#f43f5e"],
  ["alchemy_hall_boots", "boots", "#4ade80"],
];

const publicDir = path.resolve(process.cwd(), "public/assets");
drawHeroBannerPng(path.join(publicDir, "hero_banner.png"));
for (const [slug, slot, color] of ITEMS) {
  drawEquipmentPng(path.join(publicDir, "equipment", `${slug}.png`), slot, color);
}
console.log(`Generated hero_banner.png and ${ITEMS.length} equipment PNGs.`);
