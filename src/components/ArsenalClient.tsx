"use client";

import { useState } from "react";
import { CanonBadge } from "./CanonBadge";
import { ZoomableMedia } from "./ZoomableMedia";
import type { CharacterItem } from "./CharacterCodex";

export interface EquipmentItem {
  id: string;
  slug: string;
  nameTh: string;
  slot: string;
  rarity: string;
  realmSlug: string;
  color: string;
  atk: number;
  maxHp: number;
  maxSp: number;
  crit: number;
  dmgRed: number;
  cost: number;
  description: string;
  iconUrl: string;
  canonStatus: string;
}

const SLOT_FILTERS = [
  { key: "all", label: "ทั้งหมด" },
  { key: "weapon", label: "อาวุธ (Weapon)" },
  { key: "armor", label: "ชุดเกราะ (Armor)" },
  { key: "relic", label: "เครื่องราง (Relic)" },
  { key: "boots", label: "รองเท้า (Boots)" },
];

export function ArsenalClient({
  equipments,
  characters,
}: {
  equipments: EquipmentItem[];
  characters: CharacterItem[];
}) {
  const [slotFilter, setSlotFilter] = useState("all");
  const [tab, setTab] = useState<"equipment" | "skills">("equipment");

  const filteredEq =
    slotFilter === "all"
      ? equipments
      : equipments.filter((e) => e.slot === slotFilter);

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between mb-8">
        <div>
          <p className="font-mono text-xs uppercase tracking-widest text-[#962D2D]">
            EQUIPMENT ARSENAL & MARTIAL SKILLS
          </p>
          <h1 className="mt-1 font-serif text-3xl font-bold text-white">
            คลังศาสตราวุธ อุปกรณ์ และวรยุทธ์
          </h1>
        </div>

        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => setTab("equipment")}
            className={`rounded-xl px-4 py-2 text-sm font-medium border transition ${
              tab === "equipment"
                ? "border-[#962D2D] bg-[#962D2D]/30 text-white"
                : "border-white/10 bg-[#141419] text-zinc-400 hover:text-white"
            }`}
          >
            อุปกรณ์ ({equipments.length})
          </button>
          <button
            type="button"
            onClick={() => setTab("skills")}
            className={`rounded-xl px-4 py-2 text-sm font-medium border transition ${
              tab === "skills"
                ? "border-[#962D2D] bg-[#962D2D]/30 text-white"
                : "border-white/10 bg-[#141419] text-zinc-400 hover:text-white"
            }`}
          >
            สกิล & VFX ({characters.reduce((a, c) => a + c.skills.length, 0)})
          </button>
        </div>
      </div>

      {tab === "equipment" ? (
        <>
          <div className="flex flex-wrap gap-2 mb-6">
            {SLOT_FILTERS.map((f) => (
              <button
                key={f.key}
                type="button"
                onClick={() => setSlotFilter(f.key)}
                className={`rounded-lg px-3 py-1.5 text-xs font-medium border transition ${
                  slotFilter === f.key
                    ? "border-[#D4AF37]/60 bg-[#D4AF37]/15 text-[#D4AF37]"
                    : "border-white/10 bg-[#141419] text-zinc-400 hover:text-white"
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {filteredEq.map((item) => (
              <div key={item.id} className="ink-card rounded-xl p-4 flex gap-4 items-start">
                <ZoomableMedia
                  src={item.iconUrl}
                  alt={item.nameTh}
                  caption={`${item.nameTh} (${item.slot})`}
                  pixelated
                  wrapperClassName="h-16 w-16 shrink-0 rounded-xl border border-white/10 bg-[#0B0B0E] p-1.5 flex items-center justify-center"
                  className="h-full w-full object-contain"
                />
                <div className="flex-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="font-serif text-base font-bold text-white">{item.nameTh}</h3>
                    <CanonBadge status={item.canonStatus} />
                  </div>
                  <div className="mt-1 flex flex-wrap gap-2 text-[11px] font-mono text-zinc-400">
                    <span style={{ color: item.color }}>{item.rarity}</span>
                    <span>·</span>
                    <span className="uppercase">{item.slot}</span>
                    <span>·</span>
                    <span>{item.realmSlug}</span>
                  </div>
                  <p className="mt-2 text-xs text-zinc-300">{item.description}</p>
                </div>
              </div>
            ))}
          </div>
        </>
      ) : (
        <div className="space-y-6">
          {characters.map((char) => (
            <div key={char.id} className="ink-card rounded-2xl p-5">
              <div className="flex items-center gap-3 mb-4 border-b border-white/10 pb-3">
                <ZoomableMedia
                  src={char.portraitUrl}
                  alt={char.nameTh}
                  caption={char.nameTh}
                  pixelated
                  wrapperClassName="h-12 w-12 rounded-lg border border-white/10 bg-black"
                  className="h-12 w-12 object-contain"
                />
                <div>
                  <h2 className="font-serif text-lg font-bold text-white">{char.nameTh}</h2>
                  <p className="text-xs text-zinc-400">{char.title}</p>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                {char.skills.map((sk) => (
                  <div
                    key={sk.id}
                    className="rounded-xl border border-white/10 bg-[#0B0B0E]/80 p-3.5 flex flex-col gap-2"
                  >
                    <div className="flex items-center gap-3">
                      {sk.vfxUrl && (
                        <ZoomableMedia
                          src={sk.vfxUrl}
                          alt={sk.nameTh}
                          caption={`${char.nameTh} [${sk.keyBind}] ${sk.nameTh}`}
                          pixelated
                          wrapperClassName="h-12 w-12 shrink-0 rounded-lg border border-white/10 bg-black"
                          className="h-12 w-12 object-contain"
                        />
                      )}
                      <div>
                        <div className="flex items-center gap-1.5">
                          <span className="rounded bg-[#962D2D]/40 px-1.5 py-0.5 font-mono text-[10px] font-bold text-white">
                            {sk.keyBind}
                          </span>
                          <span className="text-sm font-semibold text-white">{sk.nameTh}</span>
                        </div>
                        <div className="mt-1 flex items-center gap-2 text-[11px] font-mono text-zinc-400">
                          <span>ธาตุ: {sk.element}</span>
                          <span>·</span>
                          <span>{sk.spCost} SP</span>
                        </div>
                      </div>
                    </div>
                    <p className="text-xs text-zinc-300">{sk.description}</p>
                    <div className="mt-auto pt-1">
                      <CanonBadge status={sk.canonStatus} />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
