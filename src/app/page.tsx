import Link from "next/link";
import { Navbar } from "@/components/Navbar";
import { CharacterCodex } from "@/components/CharacterCodex";
import { MapGalleryClient } from "@/components/MapGalleryClient";
import { ZoomableMedia } from "@/components/ZoomableMedia";
import { getHubData } from "@/lib/data";
import { readMapManifest } from "@/lib/maps";
import { ArrowRight, Database, Shield, ScrollText, BookOpen } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const data = await getHubData();
  const maps = readMapManifest();

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />

      {!data.dbConnected && (
        <div className="border-b border-amber-500/40 bg-amber-500/10 px-4 py-3 text-center text-xs text-amber-200">
          <Database className="mr-1.5 inline h-4 w-4 text-amber-400" />
          ยังไม่ได้เชื่อมต่อ PostgreSQL (Docker Port 5432) — กรุณาเปิด Docker Desktop แล้วรัน{" "}
          <code className="rounded bg-black/40 px-1.5 py-0.5 font-mono">
            npx prisma migrate dev && npx prisma db seed
          </code>{" "}
          เพื่อโหลดข้อมูล Canon ทั้งหมด
        </div>
      )}

      {/* Hero Section */}
      <section className="relative overflow-hidden border-b border-white/10">
        <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-8 px-4 py-12 sm:px-6 lg:grid-cols-12 lg:py-16">
          <div className="lg:col-span-7 space-y-5">
            <div className="inline-flex items-center gap-2 rounded-full border border-[#962D2D]/50 bg-[#962D2D]/15 px-3 py-1 text-xs font-mono text-[#D4AF37]">
              <span>逆天改命</span>
              <span className="text-zinc-400">·</span>
              <span>SINGLE SOURCE OF TRUTH</span>
            </div>

            <h1 className="font-serif text-3xl font-bold leading-tight text-white sm:text-5xl">
              มหาแดนพันภพ
              <span className="block mt-1 text-xl font-normal text-[#D4AF37] sm:text-2xl">
                ผนึกกระบี่สะบั้นสวรรค์
              </span>
            </h1>

            <p className="max-w-2xl text-sm leading-relaxed text-zinc-300 sm:text-base">
              ศูนย์กลางข้อมูลจักรวาลและระบบควบคุมโครงการเกม (Hybrid Lore & Project Control Hub)
              ที่รวมข้อมูลตัวละคร อาวุธ สกิล เนื้อเรื่อง และกฎสวรรค์ C-001–C-023 (World Bible v1.3) ไว้ในที่เดียว
              พร้อมระบบส่งออกและ Sync ข้อมูลเข้าสู่โปรเจกต์เกมทุกเวอร์ชัน
            </p>

            <div className="flex flex-wrap gap-3 pt-2">
              <Link
                href="/arsenal"
                className="inline-flex items-center gap-2 rounded-xl bg-[#962D2D] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#b23838] transition"
              >
                <Shield className="h-4 w-4" />
                คลังอาวุธ & สกิล
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/story"
                className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-white/5 px-5 py-2.5 text-sm font-medium text-white hover:bg-white/10 transition"
              >
                <BookOpen className="h-4 w-4 text-[#D4AF37]" />
                อ่านเนื้อเรื่อง
              </Link>
              <Link
                href="/control-hub"
                className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-white/5 px-5 py-2.5 text-sm font-medium text-white hover:bg-white/10 transition"
              >
                <ScrollText className="h-4 w-4 text-[#D4AF37]" />
                ตรวจกฎสวรรค์ C-001–C-023
              </Link>
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="ink-card relative overflow-hidden rounded-2xl p-2">
              <div className="relative overflow-hidden rounded-xl">
                <ZoomableMedia
                  src="/assets/hero_banner.png"
                  alt="มหาแดนพันภพ 7 ตัวละครหลัก"
                  caption="《มหาแดนพันภพ: ผนึกกระบี่สะบั้นสวรรค์》 — 7 ตัวละครหลัก"
                  className="aspect-video w-full object-cover brightness-90 contrast-110"
                />
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#07070A]/80 via-transparent to-[#962D2D]/15" />
              </div>
              <div className="mt-2 flex items-center justify-between px-2 py-1 text-[11px] font-mono text-zinc-400">
                <span>C-006: มหาแดนพันภพ · 7 ตัวละครหลัก</span>
                <span className="text-[#D4AF37]">
                  {data.characters.length} ฮีโร่ · {data.equipments.length} อุปกรณ์ · {data.rules.length} กฎ
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 4 Realms Strip */}
      <section className="border-b border-white/10 bg-[#101015]">
        <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
          <div className="mb-6">
            <p className="font-mono text-xs uppercase tracking-widest text-[#962D2D]">
              C-004 & C-018 · SEPARATE DIMENSIONAL REALMS
            </p>
            <h2 className="mt-1 font-serif text-xl font-bold text-white sm:text-2xl">
              สี่ภพภูมิและโบนัสเซตประจำมิติ
            </h2>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {data.realms.map((realm) => (
              <div key={realm.id} className="ink-card rounded-xl p-4 flex flex-col gap-3">
                <div className="flex items-center gap-3">
                  <ZoomableMedia
                    src={realm.imageUrl}
                    alt={realm.nameTh}
                    caption={`${realm.nameTh} (${realm.nameZh})`}
                    pixelated
                    wrapperClassName="h-12 w-12 shrink-0 rounded-lg border border-white/10 bg-black"
                    className="h-12 w-12 object-cover"
                  />
                  <div>
                    <h3 className="font-serif text-base font-bold text-white">
                      {realm.nameTh}{" "}
                      <span className="text-xs font-normal text-[#D4AF37]">{realm.nameZh}</span>
                    </h3>
                    <div
                      className="mt-0.5 h-0.5 w-10 rounded"
                      style={{ backgroundColor: realm.color }}
                    />
                  </div>
                </div>
                <p className="text-xs leading-relaxed text-zinc-300">{realm.description}</p>
                <div className="mt-auto rounded-lg border border-white/10 bg-black/40 p-2.5">
                  <div className="text-[11px] font-semibold text-[#D4AF37]">
                    {realm.setBonusName}
                  </div>
                  <div className="mt-0.5 text-[11px] text-zinc-400">{realm.setBonusDesc}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Character Codex */}
      <CharacterCodex characters={data.characters} />

      {/* World & Arena Maps Gallery + Upload */}
      <MapGalleryClient initialMaps={maps} />

      <footer className="mt-auto border-t border-white/10 py-6 text-center text-xs text-zinc-500">
        《มหาแดนพันภพ: ผนึกกระบี่สะบั้นสวรรค์》 Master Hub · 逆天改命
      </footer>
    </div>
  );
}
