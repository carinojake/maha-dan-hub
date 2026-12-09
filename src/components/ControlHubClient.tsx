"use client";

import { useState } from "react";
import { CanonBadge } from "./CanonBadge";
import { Search, CheckCircle2, AlertCircle } from "lucide-react";

export interface HeavenlyRuleItem {
  id: string;
  code: string;
  title: string;
  category: string;
  status: string;
  progressPct: number;
  description: string;
  evidenceRef: string;
}

export interface GameProjectStatus {
  id: string;
  name: string;
  engine: string;
  relativeDataPath: string;
  exists: boolean;
  synced: boolean;
  lastModified: string | null;
}

export function ControlHubClient({
  rules,
  gameProjects,
}: {
  rules: HeavenlyRuleItem[];
  gameProjects: GameProjectStatus[];
}) {
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");

  const filtered = rules.filter((r) => {
    const matchesQuery =
      r.code.toLowerCase().includes(query.toLowerCase()) ||
      r.title.toLowerCase().includes(query.toLowerCase()) ||
      r.description.toLowerCase().includes(query.toLowerCase());
    const matchesStatus = statusFilter === "ALL" || r.status === statusFilter;
    return matchesQuery && matchesStatus;
  });

  const avgProgress =
    rules.length > 0
      ? Math.round(rules.reduce((a, r) => a + r.progressPct, 0) / rules.length)
      : 0;

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 space-y-10">
      <div>
        <p className="font-mono text-xs uppercase tracking-widest text-[#962D2D]">
          PROJECT CONTROL HUB · WORLD BIBLE v1.3 · C-001 TO C-023
        </p>
        <h1 className="mt-1 font-serif text-3xl font-bold text-white">
          ทำเนียบกฎสวรรค์และสถานะโปรเจกต์เกม
        </h1>
      </div>

      {/* Connected Game Builds */}
      <section>
        <h2 className="font-serif text-xl font-semibold text-white mb-4">
          โปรเจกต์เกมที่เชื่อมโยงกับเว็บแม่ ({gameProjects.length} โปรเจกต์)
        </h2>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {gameProjects.map((gp) => (
            <div key={gp.id} className="ink-card rounded-xl p-4">
              <div className="flex items-center justify-between">
                <span className="font-mono text-xs text-[#D4AF37]">{gp.engine}</span>
                {gp.synced ? (
                  <span className="inline-flex items-center gap-1 text-[11px] text-emerald-400">
                    <CheckCircle2 className="h-3.5 w-3.5" /> Synced
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 text-[11px] text-zinc-400">
                    <AlertCircle className="h-3.5 w-3.5" /> Pending Sync
                  </span>
                )}
              </div>
              <div className="mt-2 font-medium text-sm text-white">{gp.name}</div>
              <div className="mt-1 truncate font-mono text-[11px] text-zinc-500">
                {gp.relativeDataPath}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Rules Search & Progress */}
      <section className="space-y-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3">
            <h2 className="font-serif text-xl font-semibold text-white">
              กฎสวรรค์ C-001 – C-023
            </h2>
            <span className="rounded-full bg-[#962D2D]/25 border border-[#962D2D]/50 px-2.5 py-0.5 font-mono text-xs text-[#D4AF37]">
              เฉลี่ย {avgProgress}%
            </span>
          </div>

          <div className="flex flex-wrap gap-2">
            <div className="relative">
              <Search className="absolute left-3 top-2.5 h-4 w-4 text-zinc-500" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="ค้นหารหัส C-001 หรือคำสำคัญ..."
                className="rounded-lg border border-white/10 bg-[#141419] pl-9 pr-3 py-1.5 text-sm text-white placeholder:text-zinc-500 focus:border-[#962D2D] focus:outline-none"
              />
            </div>

            {["ALL", "PRESERVED", "APPROVED", "PROPOSED", "UNRESOLVED"].map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => setStatusFilter(st)}
                className={`rounded-lg px-2.5 py-1.5 font-mono text-xs border transition ${
                  statusFilter === st
                    ? "border-[#962D2D] bg-[#962D2D]/30 text-white"
                    : "border-white/10 bg-[#141419] text-zinc-400 hover:text-white"
                }`}
              >
                {st}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
          {filtered.map((rule) => (
            <div key={rule.id} className="ink-card rounded-xl p-4 space-y-2">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="rounded bg-[#962D2D]/30 px-2 py-0.5 font-mono text-xs font-bold text-[#D4AF37]">
                    {rule.code}
                  </span>
                  <h3 className="font-medium text-sm text-white">{rule.title}</h3>
                </div>
                <CanonBadge status={rule.status} />
              </div>

              <p className="text-xs leading-relaxed text-zinc-300">{rule.description}</p>

              <div className="pt-1">
                <div className="flex justify-between text-[11px] font-mono text-zinc-400 mb-1">
                  <span>Evidence: {rule.evidenceRef || "-"}</span>
                  <span>{rule.progressPct}%</span>
                </div>
                <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/10">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-[#962D2D] to-[#D4AF37]"
                    style={{ width: `${rule.progressPct}%` }}
                  />
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
