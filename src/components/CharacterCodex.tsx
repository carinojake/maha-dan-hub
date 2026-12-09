"use client";

import { useState } from "react";
import { CanonBadge } from "./CanonBadge";
import { ZoomableMedia } from "./ZoomableMedia";
import { X, Swords, Heart, Sparkles, Crosshair } from "lucide-react";

export interface SkillItem {
  id: string;
  keyBind: string;
  nameTh: string;
  spCost: number;
  cooldown: number;
  element: string;
  description: string;
  vfxUrl: string;
  canonStatus: string;
}

export interface CharacterItem {
  id: string;
  slug: string;
  nameTh: string;
  title: string;
  altName: string;
  realmSlug: string;
  canonStatus: string;
  maxHp: number;
  maxSp: number;
  speed: number;
  atk: number;
  crit: number;
  range: number;
  isRanged: boolean;
  accentColor: string;
  portraitUrl: string;
  spriteUrl: string;
  loreSummary: string;
  canonNotes: string;
  skills: SkillItem[];
}

const REALM_FILTERS = [
  { slug: "all", label: "ทั้งหมด (7)" },
  { slug: "mortal", label: "แดนมนุษย์ 人" },
  { slug: "immortal", label: "แดนเซียน 仙" },
  { slug: "demon", label: "แดนมาร 魔" },
  { slug: "divine", label: "แดนเทพ 神" },
];

export function CharacterCodex({ characters }: { characters: CharacterItem[] }) {
  const [realmFilter, setRealmFilter] = useState<string>("all");
  const [selected, setSelected] = useState<CharacterItem | null>(null);

  const filtered =
    realmFilter === "all"
      ? characters
      : characters.filter((c) => c.realmSlug === realmFilter);

  return (
    <section id="characters" className="mx-auto max-w-7xl px-4 py-14 sm:px-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between mb-8">
        <div>
          <p className="font-mono text-xs uppercase tracking-widest text-[#962D2D]">
            FOUR REALMS & CHARACTER CODEX
          </p>
          <h2 className="mt-1 font-serif text-2xl font-bold text-white sm:text-3xl">
            ทำเนียบตัวละครหลักทั้ง 4 ภพภูมิ
          </h2>
        </div>

        <div className="flex flex-wrap gap-2">
          {REALM_FILTERS.map((f) => (
            <button
              key={f.slug}
              type="button"
              onClick={() => setRealmFilter(f.slug)}
              className={`rounded-lg px-3 py-1.5 text-xs font-medium transition border ${
                realmFilter === f.slug
                  ? "border-[#962D2D] bg-[#962D2D]/30 text-white"
                  : "border-white/10 bg-[#141419] text-zinc-400 hover:text-white"
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="ink-card rounded-xl p-8 text-center text-zinc-400">
          ยังไม่มีข้อมูลตัวละครในหมวดนี้ (กรุณาเชื่อมต่อ PostgreSQL และรัน Seed)
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {filtered.map((char) => (
            <button
              key={char.id}
              type="button"
              onClick={() => setSelected(char)}
              className="ink-card group flex flex-col overflow-hidden rounded-xl text-left transition hover:-translate-y-0.5"
            >
              <div className="relative h-48 w-full overflow-hidden bg-[#0B0B0E] border-b border-white/10">
                <img
                  src={char.portraitUrl}
                  alt={char.nameTh}
                  className="h-full w-full object-contain p-2 pixelated transition duration-300 group-hover:scale-105"
                />
                <div className="absolute top-3 right-3">
                  <CanonBadge status={char.canonStatus} />
                </div>
                <div
                  className="absolute bottom-0 left-0 right-0 h-1"
                  style={{ backgroundColor: char.accentColor }}
                />
              </div>

              <div className="flex flex-1 flex-col p-4">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h3 className="font-serif text-lg font-bold text-white group-hover:text-[#D4AF37] transition">
                      {char.nameTh}
                    </h3>
                    <p className="text-xs text-zinc-400">{char.title}</p>
                  </div>
                </div>

                <p className="mt-3 line-clamp-2 text-xs leading-relaxed text-zinc-300">
                  {char.loreSummary}
                </p>

                <div className="mt-auto pt-4 flex items-center justify-between border-t border-white/5 text-[11px] font-mono text-zinc-400">
                  <span>HP {char.maxHp}</span>
                  <span>ATK {char.atk}</span>
                  <span>CRIT {Math.round(char.crit * 100)}%</span>
                </div>
              </div>
            </button>
          ))}
        </div>
      )}

      {/* Character Detail Modal */}
      {selected && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
          onClick={() => setSelected(null)}
        >
          <div
            className="ink-card relative max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl p-6"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setSelected(null)}
              className="absolute top-4 right-4 rounded-lg border border-white/10 p-1.5 text-zinc-400 hover:bg-white/10 hover:text-white"
              aria-label="Close"
            >
              <X className="h-5 w-5" />
            </button>

            <div className="flex flex-col sm:flex-row gap-5 items-start">
              <div className="flex shrink-0 flex-col items-center gap-2 rounded-xl border border-white/10 bg-[#0B0B0E] p-3">
                <ZoomableMedia
                  src={selected.portraitUrl}
                  alt={selected.nameTh}
                  caption={`${selected.nameTh} — Portrait`}
                  pixelated
                  wrapperClassName="h-32 w-32 rounded-lg"
                  className="h-32 w-32 object-contain"
                />
                <ZoomableMedia
                  src={selected.spriteUrl}
                  alt={`${selected.nameTh} sprite`}
                  caption={`${selected.nameTh} — Sprite`}
                  pixelated
                  wrapperClassName="h-14 w-14 rounded-lg"
                  className="h-14 w-14 object-contain opacity-90"
                />
              </div>

              <div className="flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <CanonBadge status={selected.canonStatus} />
                  <span className="rounded border border-white/10 bg-white/5 px-2 py-0.5 font-mono text-[10px] uppercase text-zinc-300">
                    {selected.realmSlug}
                  </span>
                </div>
                <h3 className="mt-2 font-serif text-2xl font-bold text-white">
                  {selected.nameTh}
                </h3>
                <p className="text-sm text-[#D4AF37]">{selected.title}</p>
                <p className="mt-3 text-sm leading-relaxed text-zinc-300">
                  {selected.loreSummary}
                </p>
                {selected.canonNotes && (
                  <p className="mt-2 rounded-lg border border-white/10 bg-black/40 p-2.5 font-mono text-xs text-zinc-400">
                    {selected.canonNotes}
                  </p>
                )}

                <div className="mt-4 grid grid-cols-4 gap-2 text-center">
                  <div className="rounded-lg bg-white/5 p-2">
                    <Heart className="mx-auto h-3.5 w-3.5 text-rose-400" />
                    <div className="mt-1 font-mono text-xs font-bold text-white">{selected.maxHp}</div>
                    <div className="text-[10px] text-zinc-400">HP</div>
                  </div>
                  <div className="rounded-lg bg-white/5 p-2">
                    <Sparkles className="mx-auto h-3.5 w-3.5 text-sky-400" />
                    <div className="mt-1 font-mono text-xs font-bold text-white">{selected.maxSp}</div>
                    <div className="text-[10px] text-zinc-400">SP</div>
                  </div>
                  <div className="rounded-lg bg-white/5 p-2">
                    <Swords className="mx-auto h-3.5 w-3.5 text-amber-400" />
                    <div className="mt-1 font-mono text-xs font-bold text-white">{selected.atk}</div>
                    <div className="text-[10px] text-zinc-400">ATK</div>
                  </div>
                  <div className="rounded-lg bg-white/5 p-2">
                    <Crosshair className="mx-auto h-3.5 w-3.5 text-emerald-400" />
                    <div className="mt-1 font-mono text-xs font-bold text-white">
                      {Math.round(selected.crit * 100)}%
                    </div>
                    <div className="text-[10px] text-zinc-400">CRIT</div>
                  </div>
                </div>
              </div>
            </div>

            {/* Skills */}
            <div className="mt-6 border-t border-white/10 pt-4">
              <h4 className="font-serif text-base font-semibold text-white mb-3">
                วรยุทธ์และสกิลประจำตัว (Q / E / R)
              </h4>
              <div className="space-y-2.5">
                {selected.skills.map((sk) => (
                  <div
                    key={sk.id}
                    className="flex items-center gap-3 rounded-xl border border-white/10 bg-[#0B0B0E]/80 p-3"
                  >
                    {sk.vfxUrl ? (
                      <ZoomableMedia
                        src={sk.vfxUrl}
                        alt={sk.nameTh}
                        caption={`${selected.nameTh} [${sk.keyBind}] ${sk.nameTh}`}
                        pixelated
                        wrapperClassName="h-12 w-12 shrink-0 rounded-lg border border-white/10 bg-black"
                        className="h-12 w-12 object-contain"
                      />
                    ) : (
                      <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg border border-white/10 bg-black font-mono text-sm font-bold text-[#D4AF37]">
                        {sk.keyBind}
                      </div>
                    )}
                    <div className="flex-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="rounded bg-[#962D2D]/30 px-1.5 py-0.5 font-mono text-[10px] font-bold text-white">
                          [{sk.keyBind}]
                        </span>
                        <span className="font-medium text-sm text-white">{sk.nameTh}</span>
                        <CanonBadge status={sk.canonStatus} />
                      </div>
                      <p className="mt-1 text-xs text-zinc-400">{sk.description}</p>
                    </div>
                    <div className="text-right font-mono text-[11px] text-sky-300 shrink-0">
                      {sk.spCost} SP
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
