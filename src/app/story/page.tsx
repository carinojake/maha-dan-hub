import Link from "next/link";
import { Gamepad2 } from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { CanonBadge } from "@/components/CanonBadge";
import { getHubData } from "@/lib/data";
import { TEN_ACT_CAMPAIGN } from "@/lib/tenActCanon";

export default async function StoryPage() {
  const data = await getHubData();

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <main className="mx-auto w-full max-w-5xl px-4 py-10 sm:px-6 space-y-12">
        {/* Canonical Ten-Act Campaign (C-023) */}
        <section>
          <div className="flex flex-wrap items-center gap-2">
            <p className="font-mono text-xs uppercase tracking-widest text-[#962D2D]">
              WORLD BIBLE v1.3 · CANONICAL TEN-ACT CAMPAIGN &amp; REALM FLOW
            </p>
            <CanonBadge status="CANON C-023" />
          </div>
          <h1 className="mt-1 font-serif text-3xl font-bold text-white">
            โครงสร้างการดำเนินเรื่อง 10 บท (บทที่ 1–10)
          </h1>
          <p className="mt-1 text-sm text-zinc-400">
            เชื่อมโยงมิติภพภูมิผ่านประตูภพและรอยแยกมิติตามกฎ C-018 และรับรองเป็น Canon C-023 (Approved 2026-11-26)
          </p>

          <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2">
            {TEN_ACT_CAMPAIGN.map((act) => (
              <div key={act.act} className="ink-card rounded-2xl p-5 flex flex-col gap-2.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-xs text-[#D4AF37]">
                    ACT {act.act} · {act.realmName}
                  </span>
                  <CanonBadge status={act.canonStatus} />
                </div>
                <h2 className="font-serif text-lg font-bold text-white">{act.title}</h2>
                <div className="text-xs text-emerald-300/90">
                  <span className="font-semibold text-zinc-400">ประตูภพ/รอยแยก (C-018): </span>
                  {act.realmConnection}
                </div>
                <div className="text-xs text-zinc-300">
                  <span className="font-semibold text-zinc-400">พื้นที่หลัก: </span>
                  {act.mainArea}
                </div>
                <p className="text-xs leading-relaxed text-zinc-400">{act.summary}</p>
                <div className="mt-auto pt-2.5 border-t border-white/10 flex items-center justify-between gap-2">
                  <span className="text-[11px] font-mono text-[#D4AF37]">
                    BOSS: {act.bossName}
                  </span>
                  <Link
                    href={`/act${act.act}-slice`}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-[#962D2D]/60 bg-[#962D2D]/20 px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-[#962D2D]/40 transition shrink-0"
                  >
                    <Gamepad2 className="h-3.5 w-3.5 text-[#D4AF37]" />
                    ทดลองเล่นบทที่ {act.act}
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Story & Lore Reader */}
        <section>
          <p className="font-mono text-xs uppercase tracking-widest text-[#962D2D]">
            STORY &amp; LORE READER
          </p>
          <h2 className="mt-1 font-serif text-2xl font-bold text-white mb-6">
            บันทึกเรื่องราวและปฐมบทจักรวาล
          </h2>

        {data.chapters.length === 0 ? (
          <div className="ink-card rounded-2xl p-8 text-center text-zinc-400">
            ยังไม่มีข้อมูลเนื้อเรื่องในฐานข้อมูล (กรุณารัน Prisma Seed)
          </div>
        ) : (
          <div className="space-y-8">
            {data.chapters.map((ch) => (
              <article key={ch.id} className="ink-card rounded-2xl p-6 sm:p-8">
                <div className="flex flex-wrap items-center gap-2 mb-3">
                  <span className="font-mono text-xs text-[#D4AF37]">
                    CHAPTER {ch.chapterNumber}
                  </span>
                  <CanonBadge status={ch.canonStatus} />
                </div>
                <h2 className="font-serif text-2xl font-bold text-white">{ch.title}</h2>
                {ch.subtitle && <p className="mt-1 text-sm text-zinc-400">{ch.subtitle}</p>}
                <div className="mt-6 whitespace-pre-wrap border-t border-white/10 pt-6 text-sm leading-relaxed text-zinc-200 font-sans">
                  {ch.contentMd}
                </div>
              </article>
            ))}
          </div>
        )}
        </section>
      </main>
    </div>
  );
}
