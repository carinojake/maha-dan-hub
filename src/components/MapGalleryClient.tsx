"use client";

import { useRef, useState } from "react";
import { Map as MapIcon, Upload, Download, Trash2, ImagePlus } from "lucide-react";
import { ZoomableMedia } from "./ZoomableMedia";
import type { MapAssetItem } from "@/lib/maps";

const REALM_OPTIONS = [
  "แผนที่โลก",
  "แดนมนุษย์ (人界)",
  "แดนเซียน (仙界)",
  "แดนมาร (魔界)",
  "แดนเทพ (神界)",
  "สมรภูมิ / ห้องบอส",
];

export function MapGalleryClient({ initialMaps }: { initialMaps: MapAssetItem[] }) {
  const [maps, setMaps] = useState<MapAssetItem[]>(initialMaps);
  const [title, setTitle] = useState("");
  const [realm, setRealm] = useState(REALM_OPTIONS[0]);
  const [description, setDescription] = useState("");
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const [status, setStatus] = useState<{ type: "ok" | "err"; text: string } | null>(null);
  const fileRef = useRef<HTMLInputElement | null>(null);

  const handleFilePick = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] ?? null;
    setSelectedFile(file);
    if (file) {
      const url = URL.createObjectURL(file);
      setPreviewUrl(url);
      if (!title.trim()) {
        setTitle(file.name.replace(/\.[^.]+$/, ""));
      }
    } else {
      setPreviewUrl(null);
    }
  };

  const handleUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      setStatus({ type: "err", text: "กรุณาใส่ชื่อภาพแผนที่ก่อนอัปโหลด" });
      return;
    }
    if (!selectedFile) {
      setStatus({ type: "err", text: "กรุณาเลือกไฟล์รูปแผนที่" });
      return;
    }

    setUploading(true);
    setStatus(null);
    try {
      const fd = new FormData();
      fd.append("file", selectedFile);
      fd.append("title", title.trim());
      fd.append("realm", realm);
      fd.append("description", description.trim());

      const res = await fetch("/api/maps", { method: "POST", body: fd });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "อัปโหลดไม่สำเร็จ");
      }

      setMaps((prev) => [data.map, ...prev]);
      setTitle("");
      setDescription("");
      setSelectedFile(null);
      setPreviewUrl(null);
      if (fileRef.current) fileRef.current.value = "";
      setStatus({ type: "ok", text: `อัปโหลดแผนที่ "${data.map.title}" เรียบร้อยแล้ว` });
    } catch (err) {
      setStatus({
        type: "err",
        text: err instanceof Error ? err.message : "เกิดข้อผิดพลาดในการอัปโหลด",
      });
    } finally {
      setUploading(false);
    }
  };

  const handleDelete = async (item: MapAssetItem) => {
    try {
      const res = await fetch(`/api/maps?id=${encodeURIComponent(item.id)}`, {
        method: "DELETE",
      });
      if (!res.ok) return;
      setMaps((prev) => prev.filter((m) => m.id !== item.id));
    } catch {
      // ignore
    }
  };

  return (
    <section id="maps" className="border-b border-white/10 bg-[#0c0c10]">
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 space-y-6">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="font-mono text-xs uppercase tracking-widest text-[#962D2D]">
              WORLD &amp; ARENA MAPS · คลังแผนที่และสมรภูมิ
            </p>
            <h2 className="mt-1 font-serif text-xl font-bold text-white sm:text-2xl flex items-center gap-2">
              <MapIcon className="h-5 w-5 text-[#D4AF37]" />
              แผนที่จักรวาล &amp; อัปโหลดภาพแผนที่ ({maps.length})
            </h2>
          </div>
        </div>

        {/* Upload Form */}
        <form
          onSubmit={handleUpload}
          className="ink-card rounded-2xl p-5 grid grid-cols-1 gap-4 lg:grid-cols-12 items-start"
        >
          <div className="lg:col-span-4 space-y-3">
            <div>
              <label className="block text-xs font-medium text-zinc-300 mb-1">
                ชื่อภาพแผนที่ <span className="text-rose-400">*</span>
              </label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="เช่น แผนที่ป่าหมอกเขียว — บทที่ 1"
                className="w-full rounded-lg border border-white/15 bg-black/50 px-3 py-2 text-sm text-white placeholder:text-zinc-500 focus:border-[#D4AF37] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-zinc-300 mb-1">
                ภพภูมิ / หมวดหมู่
              </label>
              <select
                value={realm}
                onChange={(e) => setRealm(e.target.value)}
                className="w-full rounded-lg border border-white/15 bg-black/60 px-3 py-2 text-sm text-white focus:border-[#D4AF37] focus:outline-none"
              >
                {REALM_OPTIONS.map((opt) => (
                  <option key={opt} value={opt} className="bg-[#141419]">
                    {opt}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="lg:col-span-4 space-y-3">
            <div>
              <label className="block text-xs font-medium text-zinc-300 mb-1">
                คำอธิบายเพิ่มเติม (ไม่บังคับ)
              </label>
              <textarea
                rows={3}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="รายละเอียดโซน จุดเกิดบอส หรือทางลับ..."
                className="w-full rounded-lg border border-white/15 bg-black/50 px-3 py-2 text-sm text-white placeholder:text-zinc-500 focus:border-[#D4AF37] focus:outline-none"
              />
            </div>
          </div>

          <div className="lg:col-span-4 space-y-3">
            <label className="block text-xs font-medium text-zinc-300 mb-1">
              ไฟล์ภาพแผนที่ (.png, .jpg, .webp) <span className="text-rose-400">*</span>
            </label>
            <input
              ref={fileRef}
              type="file"
              accept=".png,.jpg,.jpeg,.webp,image/*"
              onChange={handleFilePick}
              className="hidden"
            />
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => fileRef.current?.click()}
                className="inline-flex items-center gap-2 rounded-lg border border-white/20 bg-white/5 px-3.5 py-2 text-xs font-medium text-white hover:bg-white/10 transition cursor-pointer"
              >
                <ImagePlus className="h-4 w-4 text-[#D4AF37]" />
                {selectedFile ? "เปลี่ยนไฟล์ภาพ" : "เลือกไฟล์แผนที่..."}
              </button>
              <button
                type="submit"
                disabled={uploading}
                className="inline-flex items-center gap-2 rounded-lg bg-[#962D2D] px-4 py-2 text-xs font-semibold text-white hover:bg-[#b23838] disabled:opacity-50 transition cursor-pointer"
              >
                <Upload className="h-4 w-4" />
                {uploading ? "กำลังอัปโหลด..." : "อัปโหลดแผนที่"}
              </button>
            </div>

            {previewUrl && (
              <div className="mt-2 flex items-center gap-3 rounded-lg border border-white/10 bg-black/40 p-2">
                <img
                  src={previewUrl}
                  alt="ตัวอย่างแผนที่"
                  className="h-12 w-20 rounded object-cover border border-white/10"
                />
                <span className="truncate text-xs text-zinc-300">{selectedFile?.name}</span>
              </div>
            )}

            {status && (
              <div
                className={`rounded-lg px-3 py-2 text-xs ${
                  status.type === "ok"
                    ? "border border-emerald-500/40 bg-emerald-500/15 text-emerald-200"
                    : "border border-rose-500/40 bg-rose-500/15 text-rose-200"
                }`}
              >
                {status.text}
              </div>
            )}
          </div>
        </form>

        {/* Uploaded Maps Grid */}
        {maps.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-white/15 bg-white/[0.02] py-10 text-center text-sm text-zinc-400">
            ยังไม่มีภาพแผนที่ที่อัปโหลด — เลือกไฟล์และใส่ชื่อภาพด้านบนเพื่อเพิ่มแผนที่แรกได้เลย
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {maps.map((m) => (
              <div key={m.id} className="ink-card overflow-hidden rounded-2xl flex flex-col">
                <ZoomableMedia
                  src={m.imageUrl}
                  alt={m.title}
                  caption={`${m.title} (${m.realm})`}
                  wrapperClassName="aspect-video w-full bg-black"
                  className="h-full w-full object-cover"
                />
                <div className="p-4 flex-1 flex flex-col gap-2">
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="font-serif text-base font-bold text-white leading-snug">
                      {m.title}
                    </h3>
                    <span className="shrink-0 rounded-full border border-[#D4AF37]/40 bg-[#D4AF37]/10 px-2 py-0.5 text-[10px] font-mono text-[#D4AF37]">
                      {m.realm}
                    </span>
                  </div>
                  {m.description && (
                    <p className="text-xs text-zinc-400 leading-relaxed">{m.description}</p>
                  )}
                  {m.id === "map_1795677456147" && (
                    <a
                      href="/scene-trials/cold-mist-valley.html"
                      className="mt-2 inline-flex items-center justify-center rounded-lg border border-[#D4AF37]/50 bg-[#D4AF37]/10 px-3 py-2 text-sm font-medium text-[#E8D395] hover:bg-[#D4AF37]/20"
                    >
                      เล่นฉากทดลองที่ 2 · หุบเขาหมอกเย็น
                    </a>
                  )}
                  <div className="mt-auto pt-2 flex items-center justify-between border-t border-white/10 text-xs">
                    <a
                      href={m.imageUrl}
                      download={m.fileName}
                      className="inline-flex items-center gap-1.5 text-[#D4AF37] hover:underline"
                    >
                      <Download className="h-3.5 w-3.5" />
                      ดาวน์โหลดภาพ
                    </a>
                    <button
                      type="button"
                      onClick={() => handleDelete(m)}
                      className="inline-flex items-center gap-1 text-zinc-500 hover:text-rose-400 transition cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      ลบ
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
