"use client";

import { useState } from "react";
import { CanonBadge } from "./CanonBadge";
import { ZoomableMedia } from "./ZoomableMedia";
import { Skull, Layers } from "lucide-react";

export interface ConceptSheetItem {
  id: string;
  slug: string;
  title: string;
  category: string;
  characterSlug: string;
  imageUrl: string;
  description: string;
  canonStatus: string;
}

export interface MonsterItem {
  id: string;
  slug: string;
  nameTh: string;
  title: string;
  tier: string;
  realmSlug: string;
  maxHp: number;
  atk: number;
  description: string;
  spriteUrl: string;
  sheetUrl: string;
  canonStatus: string;
}

export function BestiaryClient({
  sheets,
  monsters,
}: {
  sheets: ConceptSheetItem[];
  monsters: MonsterItem[];
}) {
  const [tab, setTab] = useState<"sheets" | "monsters">("sheets");

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 space-y-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="font-mono text-xs uppercase tracking-widest text-[#962D2D]">
            CONCEPT SHEETS & MONSTER BESTIARY
          </p>
          <h1 className="mt-1 font-serif text-3xl font-bold text-white">
            คลังแผ่นออกแบบเต็มใบ และมอนสเตอร์ / บอส
          </h1>
          <p className="mt-1 text-xs text-zinc-400">
            แยกเก็บแผ่นออกแบบเต็มใบ (Concept Sheet) ออกจาก Portrait และ Sprite ประจำตัวละคร · คลิกที่ภาพเพื่อขยายใหญ่
          </p>
        </div>

        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => setTab("sheets")}
            className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-medium border transition ${
              tab === "sheets"
                ? "border-[#962D2D] bg-[#962D2D]/30 text-white"
                : "border-white/10 bg-[#141419] text-zinc-400 hover:text-white"
            }`}
          >
            <Layers className="h-4 w-4 text-[#D4AF37]" />
            แผ่นออกแบบ ({sheets.length})
          </button>
          <button
            type="button"
            onClick={() => setTab("monsters")}
            className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-medium border transition ${
              tab === "monsters"
                ? "border-[#962D2D] bg-[#962D2D]/30 text-white"
                : "border-white/10 bg-[#141419] text-zinc-400 hover:text-white"
            }`}
          >
            <Skull className="h-4 w-4 text-[#D4AF37]" />
            มอนสเตอร์ & บอส ({monsters.length})
          </button>
        </div>
      </div>

      {tab === "sheets" ? (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {sheets.map((s) => (
            <div key={s.id} className="ink-card overflow-hidden rounded-2xl flex flex-col">
              <ZoomableMedia
                src={s.imageUrl}
                alt={s.title}
                caption={s.title}
                wrapperClassName="h-56 w-full bg-[#0B0B0E] border-b border-white/10"
                className="h-full w-full object-cover"
              />
              <div className="p-4 space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-mono text-[11px] uppercase text-[#D4AF37]">
                    {s.category}
                    {s.characterSlug ? ` · ${s.characterSlug}` : ""}
                  </span>
                  <CanonBadge status={s.canonStatus} />
                </div>
                <h3 className="font-serif text-base font-bold text-white">{s.title}</h3>
                {s.description && <p className="text-xs text-zinc-300">{s.description}</p>}
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {monsters.map((m) => (
            <div key={m.id} className="ink-card rounded-2xl p-4 flex flex-col gap-3">
              <div className="flex items-start gap-4">
                <ZoomableMedia
                  src={m.spriteUrl}
                  alt={m.nameTh}
                  caption={`${m.nameTh} (${m.tier})`}
                  pixelated
                  wrapperClassName="h-24 w-24 shrink-0 rounded-xl border border-white/10 bg-[#0B0B0E] p-1"
                  className="h-full w-full object-contain"
                />
                <div className="flex-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="rounded bg-[#962D2D]/30 px-1.5 py-0.5 font-mono text-[10px] uppercase text-[#D4AF37]">
                      {m.tier}
                    </span>
                    <CanonBadge status={m.canonStatus} />
                  </div>
                  <h3 className="mt-1.5 font-serif text-lg font-bold text-white">{m.nameTh}</h3>
                  {m.title && <p className="text-xs text-zinc-400">{m.title}</p>}
                  <div className="mt-2 flex gap-3 font-mono text-[11px] text-zinc-300">
                    <span>HP {m.maxHp}</span>
                    <span>ATK {m.atk}</span>
                    <span>{m.realmSlug}</span>
                  </div>
                </div>
              </div>

              {m.description && <p className="text-xs text-zinc-300">{m.description}</p>}

              {m.sheetUrl && (
                <div className="mt-auto pt-2 border-t border-white/10 flex items-center justify-between">
                  <span className="text-[11px] font-mono text-zinc-400">แผ่นออกแบบบอส:</span>
                  <ZoomableMedia
                    src={m.sheetUrl}
                    alt={`${m.nameTh} sheet`}
                    caption={`${m.nameTh} — Concept Sheet`}
                    wrapperClassName="h-10 w-20 rounded border border-white/10 bg-black"
                    className="h-full w-full object-cover"
                  />
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
