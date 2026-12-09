"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Lock, LogOut, Plus, RefreshCw, CheckCircle2, FileDiff, Download, Trash2, Sparkles, Send, Upload } from "lucide-react";
import { ZoomableMedia } from "./ZoomableMedia";
import type { CharacterItem } from "./CharacterCodex";
import type { EquipmentItem } from "./ArsenalClient";
import type { HeavenlyRuleItem, GameProjectStatus } from "./ControlHubClient";
import type { ConceptSheetItem, MonsterItem } from "./BestiaryClient";

interface AuditLogItem {
  id: string;
  actor: string;
  scope: string;
  action: string;
  target: string;
  status: string;
  createdAt: string;
}

interface DiffPreviewItem {
  targetId: string;
  name: string;
  engine: string;
  relativeDataPath: string;
  projectExists: boolean;
  hasChanges: boolean;
  patch: string;
}

export function AdminLoginForm() {
  const [passcode, setPasscode] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");
    const res = await fetch("/api/admin/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ passcode }),
    });
    setLoading(false);
    if (!res.ok) {
      setError("รหัสผ่านไม่ถูกต้อง (ค่าเริ่มต้นใน .env คือ 8888)");
      return;
    }
    router.refresh();
  }

  return (
    <div className="mx-auto max-w-md px-4 py-20">
      <form onSubmit={handleSubmit} className="ink-card rounded-2xl p-6 space-y-4">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#962D2D]/25 border border-[#962D2D]/50">
            <Lock className="h-5 w-5 text-[#D4AF37]" />
          </div>
          <div>
            <h1 className="font-serif text-xl font-bold text-white">เข้าสู่ระบบ Admin เว็บแม่</h1>
            <p className="text-xs text-zinc-400">สำหรับพี่แจ็คและน้องฟ้า (Passcode / PIN)</p>
          </div>
        </div>

        <input
          type="password"
          value={passcode}
          onChange={(e) => setPasscode(e.target.value)}
          placeholder="กรอก Passcode..."
          className="w-full rounded-xl border border-white/10 bg-[#0B0B0E] px-4 py-2.5 text-sm text-white focus:border-[#962D2D] focus:outline-none"
          required
        />

        {error && <p className="text-xs text-rose-400">{error}</p>}

        <button
          type="submit"
          disabled={loading}
          className="w-full rounded-xl bg-[#962D2D] py-2.5 text-sm font-semibold text-white hover:bg-[#b23838] transition disabled:opacity-50"
        >
          {loading ? "กำลังตรวจสอบ..." : "เข้าสู่ระบบ"}
        </button>
      </form>
    </div>
  );
}

export function AdminDashboardClient({
  characters,
  equipments,
  rules,
  gameProjects,
  conceptSheets,
  monsters,
  auditLogs,
  dbConnected,
}: {
  characters: CharacterItem[];
  equipments: EquipmentItem[];
  rules: HeavenlyRuleItem[];
  gameProjects: GameProjectStatus[];
  conceptSheets: ConceptSheetItem[];
  monsters: MonsterItem[];
  auditLogs: AuditLogItem[];
  dbConnected: boolean;
}) {
  const router = useRouter();
  const [tab, setTab] = useState<"sync" | "ai" | "characters" | "bestiary" | "equipment" | "skills" | "rules" | "audit">("ai");
  const [message, setMessage] = useState("");

  // ConceptSheet & Monster form states
  const [sheetForm, setSheetForm] = useState({
    slug: "",
    title: "",
    category: "character",
    characterSlug: "",
    imageUrl: "",
    description: "",
  });
  const [monsterForm, setMonsterForm] = useState({
    slug: "",
    nameTh: "",
    title: "",
    tier: "mob",
    realmSlug: "demon",
    maxHp: 200,
    atk: 20,
    description: "",
    spriteUrl: "",
    sheetUrl: "",
  });

  // AI Assistant state
  const [aiPrompt, setAiPrompt] = useState("");
  const [aiLoading, setAiLoading] = useState(false);
  const [aiProposal, setAiProposal] = useState<{
    action: string;
    summary: string;
    code?: string;
    reply?: string;
    payload?: Record<string, unknown>;
  } | null>(null);

  // Sync state
  const [selectedTargets, setSelectedTargets] = useState<string[]>(
    gameProjects.filter((p) => p.exists).map((p) => p.id)
  );
  const [previews, setPreviews] = useState<DiffPreviewItem[]>([]);
  const [syncLoading, setSyncLoading] = useState(false);

  // Equipment form state
  const [eqForm, setEqForm] = useState({
    slug: "",
    nameTh: "",
    slot: "weapon",
    rarity: "เซียน",
    realmSlug: "mortal",
    atk: 20,
    maxHp: 0,
    maxSp: 0,
    crit: 0.05,
    cost: 80,
    description: "",
  });

  // Skill form state
  const [skForm, setSkForm] = useState({
    characterId: characters[0]?.id || "",
    keyBind: "Q",
    nameTh: "",
    spCost: 18,
    cooldown: 4,
    element: "ปราณ",
    description: "",
    vfxUrl: "",
  });

  async function handleLogout() {
    await fetch("/api/admin/login", { method: "DELETE" });
    router.refresh();
  }

  async function handlePreviewDiff() {
    if (selectedTargets.length === 0) return;
    setSyncLoading(true);
    setMessage("");
    const res = await fetch("/api/sync/preview", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ targets: selectedTargets }),
    });
    const data = await res.json();
    setSyncLoading(false);
    if (res.ok) {
      setPreviews(data.previews || []);
    } else {
      setMessage(`Preview error: ${JSON.stringify(data.error)}`);
    }
  }

  async function handleApplySync() {
    if (selectedTargets.length === 0) return;
    setSyncLoading(true);
    setMessage("");
    const res = await fetch("/api/sync/apply", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ targets: selectedTargets }),
    });
    const data = await res.json();
    setSyncLoading(false);
    if (res.ok) {
      setMessage(`Sync สำเร็จ: ${JSON.stringify(data.results)}`);
      setPreviews([]);
      router.refresh();
    } else {
      setMessage(`Sync error: ${JSON.stringify(data.error)}`);
    }
  }

  async function handleCreateEquipment(e: React.FormEvent) {
    e.preventDefault();
    setMessage("");
    const res = await fetch("/api/admin/equipment", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(eqForm),
    });
    if (res.ok) {
      setMessage(`บันทึกอุปกรณ์ "${eqForm.nameTh}" เรียบร้อยแล้ว`);
      setEqForm({ ...eqForm, slug: "", nameTh: "", description: "" });
      router.refresh();
    } else {
      const err = await res.json();
      setMessage(`Error: ${JSON.stringify(err.error)}`);
    }
  }

  async function handleDeleteEquipment(id: string) {
    const res = await fetch(`/api/admin/equipment?id=${encodeURIComponent(id)}`, {
      method: "DELETE",
    });
    if (res.ok) {
      setMessage("ลบอุปกรณ์เรียบร้อยแล้ว");
      router.refresh();
    }
  }

  async function handleUpsertSkill(e: React.FormEvent) {
    e.preventDefault();
    setMessage("");
    const res = await fetch("/api/admin/skills", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(skForm),
    });
    if (res.ok) {
      setMessage(`บันทึกสกิล "${skForm.nameTh}" เรียบร้อยแล้ว`);
      setSkForm({ ...skForm, nameTh: "", description: "", vfxUrl: "" });
      router.refresh();
    } else {
      const err = await res.json();
      setMessage(`Error: ${JSON.stringify(err.error)}`);
    }
  }

  async function handleUpdateRuleProgress(id: string, progressPct: number) {
    const res = await fetch("/api/admin/rules", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, progressPct }),
    });
    if (res.ok) {
      setMessage("อัปเดตความคืบหน้ากฎสวรรค์แล้ว");
      router.refresh();
    }
  }

  async function handleAskAi(e: React.FormEvent) {
    e.preventDefault();
    if (!aiPrompt.trim()) return;
    setAiLoading(true);
    setMessage("");
    setAiProposal(null);
    const res = await fetch("/api/admin/ai", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ prompt: aiPrompt }),
    });
    const data = await res.json();
    setAiLoading(false);
    if (!res.ok) {
      setMessage(`AI Error: ${data.error || "Unknown error"}`);
      return;
    }
    setAiProposal(data.proposal);
  }

  async function handleApplyAiProposal() {
    if (!aiProposal) return;
    setAiLoading(true);
    let res: Response | null = null;
    if (aiProposal.action === "upsert_equipment") {
      res = await fetch("/api/admin/equipment", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(aiProposal.payload),
      });
    } else if (aiProposal.action === "upsert_skill") {
      res = await fetch("/api/admin/skills", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(aiProposal.payload),
      });
    } else if (aiProposal.action === "update_rule") {
      res = await fetch("/api/admin/rules", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code: aiProposal.code, ...aiProposal.payload }),
      });
    }
    setAiLoading(false);
    if (res && res.ok) {
      setMessage(`น้องฟ้าดำเนินการสำเร็จ: ${aiProposal.summary}`);
      setAiProposal(null);
      setAiPrompt("");
      router.refresh();
    } else if (res) {
      const err = await res.json();
      setMessage(`Apply Error: ${JSON.stringify(err.error)}`);
    }
  }

  async function uploadImageFile(file: File, category: "characters" | "equipment" | "skills" | "sheets" | "monsters", slug: string) {
    const fd = new FormData();
    fd.append("file", file);
    fd.append("category", category);
    fd.append("slug", slug);
    const res = await fetch("/api/admin/upload", { method: "POST", body: fd });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || "Upload failed");
    return data.url as string;
  }

  async function handleChangeEquipmentImage(item: EquipmentItem, file: File) {
    try {
      const url = await uploadImageFile(file, "equipment", item.slug);
      const res = await fetch("/api/admin/equipment", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: item.id, iconUrl: url }),
      });
      if (res.ok) {
        setMessage(`อัปเดตรูป "${item.nameTh}" เรียบร้อยแล้ว`);
        router.refresh();
      }
    } catch (err) {
      setMessage(`Upload Error: ${String(err)}`);
    }
  }

  async function handleCreateSheet(e: React.FormEvent) {
    e.preventDefault();
    setMessage("");
    const res = await fetch("/api/admin/concept-sheets", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(sheetForm),
    });
    if (res.ok) {
      setMessage(`บันทึกแผ่นออกแบบ "${sheetForm.title}" เรียบร้อยแล้ว`);
      setSheetForm({ slug: "", title: "", category: "character", characterSlug: "", imageUrl: "", description: "" });
      router.refresh();
    } else {
      const err = await res.json();
      setMessage(`Error: ${JSON.stringify(err.error)}`);
    }
  }

  async function handleCreateMonster(e: React.FormEvent) {
    e.preventDefault();
    setMessage("");
    const res = await fetch("/api/admin/monsters", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(monsterForm),
    });
    if (res.ok) {
      setMessage(`บันทึกมอนสเตอร์ "${monsterForm.nameTh}" เรียบร้อยแล้ว`);
      setMonsterForm({ slug: "", nameTh: "", title: "", tier: "mob", realmSlug: "demon", maxHp: 200, atk: 20, description: "", spriteUrl: "", sheetUrl: "" });
      router.refresh();
    } else {
      const err = await res.json();
      setMessage(`Error: ${JSON.stringify(err.error)}`);
    }
  }

  async function handleChangeCharacterImage(
    char: CharacterItem,
    field: "portraitUrl" | "spriteUrl",
    file: File
  ) {
    try {
      const url = await uploadImageFile(file, "characters", `${char.slug}_${field}`);
      const res = await fetch("/api/admin/characters", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: char.id, [field]: url }),
      });
      if (res.ok) {
        setMessage(`อัปเดตรูป ${field} ของ "${char.nameTh}" เรียบร้อยแล้ว`);
        router.refresh();
      }
    } catch (err) {
      setMessage(`Upload Error: ${String(err)}`);
    }
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between border-b border-white/10 pb-4">
        <div>
          <p className="font-mono text-xs text-[#962D2D] uppercase tracking-widest">
            MASTER HUB ADMIN & SYNC ENGINE
          </p>
          <h1 className="font-serif text-2xl font-bold text-white">
            ศูนย์ควบคุมข้อมูลเว็บแม่ & ส่งออกเข้าตัวเกม
          </h1>
        </div>
        <div className="flex items-center gap-2">
          <a
            href="/api/export/canon.json"
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-white/5 px-3 py-2 text-xs font-medium text-white hover:bg-white/10"
          >
            <Download className="h-3.5 w-3.5 text-[#D4AF37]" />
            Export JSON
          </a>
          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex items-center gap-1.5 rounded-lg border border-rose-500/40 bg-rose-500/10 px-3 py-2 text-xs font-medium text-rose-300 hover:bg-rose-500/20"
          >
            <LogOut className="h-3.5 w-3.5" />
            ออกจากระบบ
          </button>
        </div>
      </div>

      {!dbConnected && (
        <div className="rounded-xl border border-amber-500/40 bg-amber-500/10 p-4 text-sm text-amber-200">
          PostgreSQL ยังไม่ได้เชื่อมต่อ — กรุณาเปิด Docker Desktop (Port 5432) แล้วรัน{" "}
          <code>npx prisma migrate dev && npx prisma db seed</code>
        </div>
      )}

      {message && (
        <div className="rounded-xl border border-emerald-500/40 bg-emerald-500/10 p-3 text-xs text-emerald-200 font-mono">
          {message}
        </div>
      )}

      {/* Tabs */}
      <div className="flex flex-wrap gap-2">
        {[
          { key: "ai", label: "ผู้ช่วยน้องฟ้า (AI)" },
          { key: "characters", label: `จัดการตัวละคร (${characters.length})` },
          { key: "bestiary", label: `แผ่นออกแบบ (${conceptSheets.length}) & มอนสเตอร์ (${monsters.length})` },
          { key: "equipment", label: `จัดการอาวุธ/อุปกรณ์ (${equipments.length})` },
          { key: "skills", label: "จัดการสกิลตัวละคร" },
          { key: "rules", label: `กฎสวรรค์ (${rules.length})` },
          { key: "sync", label: "Diff-Preview Game Sync" },
          { key: "audit", label: `AI Audit Log (${auditLogs.length})` },
        ].map((t) => (
          <button
            key={t.key}
            type="button"
            onClick={() => setTab(t.key as typeof tab)}
            className={`rounded-xl px-4 py-2 text-sm font-medium border transition ${
              tab === t.key
                ? "border-[#962D2D] bg-[#962D2D]/30 text-white"
                : "border-white/10 bg-[#141419] text-zinc-400 hover:text-white"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* Tab 0: AI Assistant */}
      {tab === "ai" && (
        <div className="space-y-4">
          <form onSubmit={handleAskAi} className="ink-card rounded-2xl p-5 space-y-4">
            <div className="flex items-center gap-2.5">
              <Sparkles className="h-5 w-5 text-[#D4AF37]" />
              <div>
                <h2 className="font-serif text-lg font-bold text-white">
                  ผู้ช่วยน้องฟ้า (Gemini AI Admin)
                </h2>
                <p className="text-xs text-zinc-400">
                  พิมพ์คำสั่งภาษาไทยเพื่อเพิ่มอาวุธ สกิล หรืออัปเดตกฎสวรรค์ ระบบจะแสดงตัวอย่างให้กดยืนยันก่อนบันทึกจริง
                </p>
              </div>
            </div>

            <div className="flex flex-wrap gap-2">
              {[
                "เพิ่มรองเท้าสายเซียนชื่อ รองเท้าเมฆาเหินฟ้า ความเร็วและ HP +40 ราคา 75",
                "อัปเดตกฎ C-022 เป็น 85%",
                "เพิ่มสกิล PASSIVE ให้เฉินซี ชื่อ กายาไร้รากวิญญาณ",
              ].map((sample) => (
                <button
                  key={sample}
                  type="button"
                  onClick={() => setAiPrompt(sample)}
                  className="rounded-lg border border-white/10 bg-[#0B0B0E] px-2.5 py-1 text-[11px] text-zinc-300 hover:border-[#962D2D]"
                >
                  {sample}
                </button>
              ))}
            </div>

            <div className="flex gap-2">
              <input
                type="text"
                value={aiPrompt}
                onChange={(e) => setAiPrompt(e.target.value)}
                placeholder="พิมพ์คำสั่งให้น้องฟ้า..."
                className="flex-1 rounded-xl border border-white/10 bg-[#0B0B0E] px-4 py-2.5 text-sm text-white focus:border-[#962D2D] focus:outline-none"
              />
              <button
                type="submit"
                disabled={aiLoading || !dbConnected}
                className="inline-flex items-center gap-2 rounded-xl bg-[#962D2D] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#b23838] disabled:opacity-50"
              >
                <Send className="h-4 w-4" />
                {aiLoading ? "กำลังคิด..." : "สั่งงาน"}
              </button>
            </div>
          </form>

          {aiProposal && (
            <div className="ink-card rounded-2xl p-5 space-y-3 border-[#D4AF37]/40">
              <div className="flex items-center justify-between">
                <span className="font-mono text-xs text-[#D4AF37] uppercase">
                  PROPOSED ACTION: {aiProposal.action}
                </span>
                {aiProposal.action !== "answer_only" && (
                  <button
                    type="button"
                    onClick={handleApplyAiProposal}
                    disabled={aiLoading}
                    className="rounded-xl bg-emerald-600 px-4 py-1.5 text-xs font-semibold text-white hover:bg-emerald-500"
                  >
                    ยืนยันบันทึกลง Database
                  </button>
                )}
              </div>
              <p className="text-sm text-white">{aiProposal.summary}</p>
              {aiProposal.reply && (
                <p className="rounded-xl bg-black/50 p-3 text-sm text-zinc-200">{aiProposal.reply}</p>
              )}
              {aiProposal.payload && (
                <pre className="max-h-60 overflow-auto rounded-xl bg-black/70 p-3 font-mono text-xs text-zinc-300">
                  {JSON.stringify(
                    aiProposal.code ? { code: aiProposal.code, ...aiProposal.payload } : aiProposal.payload,
                    null,
                    2
                  )}
                </pre>
              )}
            </div>
          )}
        </div>
      )}

      {/* Tab: Characters Image & Profile */}
      {tab === "characters" && (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {characters.map((char) => (
            <div key={char.id} className="ink-card rounded-2xl p-4 flex flex-col gap-4">
              <div className="flex items-start gap-4">
                <div className="flex gap-2 shrink-0">
                  <div className="text-center">
                    <ZoomableMedia
                      src={char.portraitUrl}
                      alt={char.nameTh}
                      caption={`${char.nameTh} — Portrait`}
                      pixelated
                      wrapperClassName="h-20 w-20 rounded-xl border border-white/10 bg-[#0B0B0E]"
                      className="h-20 w-20 object-contain"
                    />
                    <span className="text-[10px] font-mono text-zinc-500">Portrait</span>
                  </div>
                  <div className="text-center">
                    <ZoomableMedia
                      src={char.spriteUrl}
                      alt={`${char.nameTh} sprite`}
                      caption={`${char.nameTh} — Sprite`}
                      pixelated
                      wrapperClassName="h-20 w-20 rounded-xl border border-white/10 bg-[#0B0B0E]"
                      className="h-20 w-20 object-contain"
                    />
                    <span className="text-[10px] font-mono text-zinc-500">Sprite</span>
                  </div>
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="font-serif text-base font-bold text-white">{char.nameTh}</h3>
                  <p className="text-xs text-[#D4AF37]">{char.title}</p>
                  <p className="mt-1 line-clamp-2 text-xs text-zinc-400">{char.loreSummary}</p>
                </div>
              </div>

              <div className="flex flex-wrap gap-2 border-t border-white/10 pt-3">
                <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-white/15 bg-white/5 px-3 py-1.5 text-xs text-white hover:border-[#962D2D]">
                  <Upload className="h-3.5 w-3.5 text-[#D4AF37]" />
                  เปลี่ยนรูป Portrait
                  <input
                    type="file"
                    accept="image/png,image/jpeg,image/webp"
                    className="hidden"
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      if (f) handleChangeCharacterImage(char, "portraitUrl", f);
                    }}
                  />
                </label>
                <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-white/15 bg-white/5 px-3 py-1.5 text-xs text-white hover:border-[#962D2D]">
                  <Upload className="h-3.5 w-3.5 text-sky-400" />
                  เปลี่ยนรูป Sprite
                  <input
                    type="file"
                    accept="image/png,image/jpeg,image/webp"
                    className="hidden"
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      if (f) handleChangeCharacterImage(char, "spriteUrl", f);
                    }}
                  />
                </label>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Tab: Bestiary & Concept Sheets */}
      {tab === "bestiary" && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <form onSubmit={handleCreateSheet} className="ink-card rounded-2xl p-5 space-y-3">
            <h2 className="font-serif text-lg font-bold text-white flex items-center gap-2">
              <Plus className="h-4 w-4 text-[#D4AF37]" /> เพิ่มแผ่นออกแบบเต็มใบ (Concept Sheet)
            </h2>
            <input
              type="text"
              placeholder="slug (เช่น chen_xi_sheet)"
              value={sheetForm.slug}
              onChange={(e) => setSheetForm({ ...sheetForm, slug: e.target.value })}
              className="w-full rounded-lg border border-white/10 bg-[#0B0B0E] px-3 py-2 text-sm text-white"
              required
            />
            <input
              type="text"
              placeholder="ชื่อแผ่นออกแบบ"
              value={sheetForm.title}
              onChange={(e) => setSheetForm({ ...sheetForm, title: e.target.value })}
              className="w-full rounded-lg border border-white/10 bg-[#0B0B0E] px-3 py-2 text-sm text-white"
              required
            />
            <div className="grid grid-cols-2 gap-2">
              <select
                value={sheetForm.category}
                onChange={(e) => setSheetForm({ ...sheetForm, category: e.target.value })}
                className="rounded-lg border border-white/10 bg-[#0B0B0E] px-3 py-2 text-sm text-white"
              >
                <option value="character">character</option>
                <option value="monster">monster</option>
                <option value="boss">boss</option>
                <option value="world">world</option>
              </select>
              <input
                type="text"
                placeholder="characterSlug (ถ้ามี เช่น chen_xi)"
                value={sheetForm.characterSlug}
                onChange={(e) => setSheetForm({ ...sheetForm, characterSlug: e.target.value })}
                className="rounded-lg border border-white/10 bg-[#0B0B0E] px-3 py-2 text-sm text-white"
              />
            </div>
            <div className="flex items-center gap-2">
              <input
                type="text"
                placeholder="URL ภาพแผ่นออกแบบ"
                value={sheetForm.imageUrl}
                onChange={(e) => setSheetForm({ ...sheetForm, imageUrl: e.target.value })}
                className="flex-1 rounded-lg border border-white/10 bg-[#0B0B0E] px-3 py-2 text-xs font-mono text-white"
                required
              />
              <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-white/15 bg-white/5 px-3 py-2 text-xs text-white hover:border-[#962D2D]">
                <Upload className="h-3.5 w-3.5 text-[#D4AF37]" />
                อัปโหลด
                <input
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  className="hidden"
                  onChange={async (e) => {
                    const f = e.target.files?.[0];
                    if (!f) return;
                    const url = await uploadImageFile(f, "sheets", sheetForm.slug || "sheet");
                    setSheetForm((p) => ({ ...p, imageUrl: url }));
                  }}
                />
              </label>
            </div>
            <textarea
              placeholder="รายละเอียด..."
              value={sheetForm.description}
              onChange={(e) => setSheetForm({ ...sheetForm, description: e.target.value })}
              className="w-full rounded-lg border border-white/10 bg-[#0B0B0E] px-3 py-2 text-sm text-white"
              rows={2}
            />
            <button
              type="submit"
              className="w-full rounded-xl bg-[#962D2D] py-2 text-sm font-semibold text-white hover:bg-[#b23838]"
            >
              บันทึกแผ่นออกแบบ
            </button>
          </form>

          <form onSubmit={handleCreateMonster} className="ink-card rounded-2xl p-5 space-y-3">
            <h2 className="font-serif text-lg font-bold text-white flex items-center gap-2">
              <Plus className="h-4 w-4 text-[#D4AF37]" /> เพิ่มมอนสเตอร์ / บอส
            </h2>
            <input
              type="text"
              placeholder="slug (เช่น furnace_guardian)"
              value={monsterForm.slug}
              onChange={(e) => setMonsterForm({ ...monsterForm, slug: e.target.value })}
              className="w-full rounded-lg border border-white/10 bg-[#0B0B0E] px-3 py-2 text-sm text-white"
              required
            />
            <input
              type="text"
              placeholder="ชื่อภาษาไทย"
              value={monsterForm.nameTh}
              onChange={(e) => setMonsterForm({ ...monsterForm, nameTh: e.target.value })}
              className="w-full rounded-lg border border-white/10 bg-[#0B0B0E] px-3 py-2 text-sm text-white"
              required
            />
            <div className="grid grid-cols-3 gap-2">
              <select
                value={monsterForm.tier}
                onChange={(e) => setMonsterForm({ ...monsterForm, tier: e.target.value })}
                className="rounded-lg border border-white/10 bg-[#0B0B0E] px-3 py-2 text-sm text-white"
              >
                <option value="mob">mob</option>
                <option value="miniboss">miniboss</option>
                <option value="boss">boss</option>
              </select>
              <input
                type="number"
                placeholder="HP"
                value={monsterForm.maxHp}
                onChange={(e) => setMonsterForm({ ...monsterForm, maxHp: Number(e.target.value) })}
                className="rounded-lg border border-white/10 bg-[#0B0B0E] px-3 py-2 text-sm text-white"
              />
              <input
                type="number"
                placeholder="ATK"
                value={monsterForm.atk}
                onChange={(e) => setMonsterForm({ ...monsterForm, atk: Number(e.target.value) })}
                className="rounded-lg border border-white/10 bg-[#0B0B0E] px-3 py-2 text-sm text-white"
              />
            </div>
            <div className="flex items-center gap-2">
              <input
                type="text"
                placeholder="URL ภาพ Sprite มอนสเตอร์"
                value={monsterForm.spriteUrl}
                onChange={(e) => setMonsterForm({ ...monsterForm, spriteUrl: e.target.value })}
                className="flex-1 rounded-lg border border-white/10 bg-[#0B0B0E] px-3 py-2 text-xs font-mono text-white"
                required
              />
              <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-white/15 bg-white/5 px-3 py-2 text-xs text-white hover:border-[#962D2D]">
                <Upload className="h-3.5 w-3.5 text-[#D4AF37]" />
                อัปโหลด
                <input
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  className="hidden"
                  onChange={async (e) => {
                    const f = e.target.files?.[0];
                    if (!f) return;
                    const url = await uploadImageFile(f, "monsters", monsterForm.slug || "monster");
                    setMonsterForm((p) => ({ ...p, spriteUrl: url }));
                  }}
                />
              </label>
            </div>
            <textarea
              placeholder="คำอธิบาย..."
              value={monsterForm.description}
              onChange={(e) => setMonsterForm({ ...monsterForm, description: e.target.value })}
              className="w-full rounded-lg border border-white/10 bg-[#0B0B0E] px-3 py-2 text-sm text-white"
              rows={2}
            />
            <button
              type="submit"
              className="w-full rounded-xl bg-[#962D2D] py-2 text-sm font-semibold text-white hover:bg-[#b23838]"
            >
              บันทึกมอนสเตอร์
            </button>
          </form>
        </div>
      )}

      {/* Tab: Audit Log */}
      {tab === "audit" && (
        <div className="ink-card rounded-2xl p-5 space-y-3">
          <h2 className="font-serif text-lg font-bold text-white">
            บันทึกการเข้าถึงและแก้ไขจาก AI & Admin (Audit Log)
          </h2>
          <div className="space-y-2">
            {auditLogs.length === 0 ? (
              <p className="text-xs text-zinc-400">ยังไม่มีประวัติการเรียกใช้งาน API</p>
            ) : (
              auditLogs.map((log) => (
                <div
                  key={log.id}
                  className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-white/10 bg-[#0B0B0E] px-3 py-2 font-mono text-xs"
                >
                  <div className="flex items-center gap-2">
                    <span
                      className={`rounded px-1.5 py-0.5 text-[10px] uppercase ${
                        log.status === "allowed"
                          ? "bg-emerald-500/20 text-emerald-300"
                          : "bg-rose-500/20 text-rose-300"
                      }`}
                    >
                      {log.status}
                    </span>
                    <span className="text-[#D4AF37]">{log.actor}</span>
                    <span className="text-zinc-400">[{log.scope}]</span>
                    <span className="text-white">{log.action}</span>
                    {log.target && <span className="text-zinc-400">→ {log.target}</span>}
                  </div>
                  <span className="text-[10px] text-zinc-500">
                    {new Date(log.createdAt).toLocaleString("th-TH")}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* Tab 1: Sync */}
      {tab === "sync" && (
        <div className="space-y-6">
          <div className="ink-card rounded-2xl p-5 space-y-4">
            <h2 className="font-serif text-lg font-bold text-white">
              เลือกโปรเจกต์เกมปลายทางที่ต้องการ Sync (`data/master_sync.json`)
            </h2>
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
              {gameProjects.map((gp) => {
                const checked = selectedTargets.includes(gp.id);
                return (
                  <label
                    key={gp.id}
                    className={`flex items-start gap-3 rounded-xl border p-3 cursor-pointer transition ${
                      checked
                        ? "border-[#962D2D] bg-[#962D2D]/15"
                        : "border-white/10 bg-[#0B0B0E]"
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={(e) => {
                        setSelectedTargets((prev) =>
                          e.target.checked
                            ? [...prev, gp.id]
                            : prev.filter((id) => id !== gp.id)
                        );
                      }}
                      className="mt-1 accent-[#962D2D]"
                    />
                    <div className="min-w-0">
                      <div className="text-sm font-medium text-white">{gp.name}</div>
                      <div className="font-mono text-[11px] text-zinc-400 truncate">
                        {gp.relativeDataPath}
                      </div>
                      <div className="mt-1 text-[10px] font-mono">
                        {gp.exists ? (
                          <span className="text-emerald-400">Directory Found</span>
                        ) : (
                          <span className="text-rose-400">Missing Directory</span>
                        )}
                      </div>
                    </div>
                  </label>
                );
              })}
            </div>

            <div className="flex flex-wrap gap-3 pt-2">
              <button
                type="button"
                onClick={handlePreviewDiff}
                disabled={syncLoading || !dbConnected}
                className="inline-flex items-center gap-2 rounded-xl border border-[#D4AF37]/50 bg-[#D4AF37]/15 px-4 py-2 text-sm font-medium text-[#D4AF37] hover:bg-[#D4AF37]/25 disabled:opacity-50"
              >
                <FileDiff className="h-4 w-4" />
                {syncLoading ? "กำลังคำนวณ Diff..." : "Preview Diff ก่อนเขียนจริง"}
              </button>

              {previews.length > 0 && (
                <button
                  type="button"
                  onClick={handleApplySync}
                  disabled={syncLoading}
                  className="inline-flex items-center gap-2 rounded-xl bg-[#962D2D] px-5 py-2 text-sm font-semibold text-white hover:bg-[#b23838] disabled:opacity-50"
                >
                  <RefreshCw className="h-4 w-4" />
                  Confirm & Write Sync ({previews.filter((p) => p.projectExists).length} โปรเจกต์)
                </button>
              )}
            </div>
          </div>

          {previews.map((p) => (
            <div key={p.targetId} className="ink-card rounded-2xl p-4 space-y-2">
              <div className="flex items-center justify-between">
                <div className="font-medium text-sm text-white">
                  {p.name}{" "}
                  <span className="font-mono text-xs text-zinc-400">({p.relativeDataPath})</span>
                </div>
                {p.hasChanges ? (
                  <span className="rounded bg-amber-500/20 px-2 py-0.5 font-mono text-[11px] text-amber-300">
                    CHANGED
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 font-mono text-[11px] text-emerald-400">
                    <CheckCircle2 className="h-3.5 w-3.5" /> UP TO DATE
                  </span>
                )}
              </div>
              <pre className="max-h-64 overflow-auto rounded-xl bg-black/70 p-3 font-mono text-[11px] text-zinc-300">
                {p.patch}
              </pre>
            </div>
          ))}
        </div>
      )}

      {/* Tab 2: Equipment CRUD */}
      {tab === "equipment" && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <form onSubmit={handleCreateEquipment} className="ink-card lg:col-span-5 rounded-2xl p-5 space-y-3">
            <h2 className="font-serif text-lg font-bold text-white flex items-center gap-2">
              <Plus className="h-4 w-4 text-[#D4AF37]" /> เพิ่ม/แก้ไข อาวุธหรืออุปกรณ์
            </h2>
            <input
              type="text"
              placeholder="slug (เช่น crimson_broken_sword)"
              value={eqForm.slug}
              onChange={(e) => setEqForm({ ...eqForm, slug: e.target.value })}
              className="w-full rounded-lg border border-white/10 bg-[#0B0B0E] px-3 py-2 text-sm text-white"
              required
            />
            <input
              type="text"
              placeholder="ชื่อภาษาไทย (เช่น กระบี่หักปราณโลหิต)"
              value={eqForm.nameTh}
              onChange={(e) => setEqForm({ ...eqForm, nameTh: e.target.value })}
              className="w-full rounded-lg border border-white/10 bg-[#0B0B0E] px-3 py-2 text-sm text-white"
              required
            />
            <div className="grid grid-cols-2 gap-2">
              <select
                value={eqForm.slot}
                onChange={(e) => setEqForm({ ...eqForm, slot: e.target.value })}
                className="rounded-lg border border-white/10 bg-[#0B0B0E] px-3 py-2 text-sm text-white"
              >
                <option value="weapon">weapon</option>
                <option value="armor">armor</option>
                <option value="relic">relic</option>
                <option value="boots">boots</option>
              </select>
              <select
                value={eqForm.realmSlug}
                onChange={(e) => setEqForm({ ...eqForm, realmSlug: e.target.value })}
                className="rounded-lg border border-white/10 bg-[#0B0B0E] px-3 py-2 text-sm text-white"
              >
                <option value="mortal">mortal (มนุษย์)</option>
                <option value="immortal">immortal (เซียน)</option>
                <option value="demon">demon (มาร)</option>
                <option value="divine">divine (เทพ)</option>
              </select>
            </div>
            <div className="grid grid-cols-3 gap-2">
              <input
                type="number"
                placeholder="ATK"
                value={eqForm.atk}
                onChange={(e) => setEqForm({ ...eqForm, atk: Number(e.target.value) })}
                className="rounded-lg border border-white/10 bg-[#0B0B0E] px-3 py-2 text-sm text-white"
              />
              <input
                type="number"
                placeholder="Max HP"
                value={eqForm.maxHp}
                onChange={(e) => setEqForm({ ...eqForm, maxHp: Number(e.target.value) })}
                className="rounded-lg border border-white/10 bg-[#0B0B0E] px-3 py-2 text-sm text-white"
              />
              <input
                type="number"
                placeholder="Cost"
                value={eqForm.cost}
                onChange={(e) => setEqForm({ ...eqForm, cost: Number(e.target.value) })}
                className="rounded-lg border border-white/10 bg-[#0B0B0E] px-3 py-2 text-sm text-white"
              />
            </div>
            <textarea
              placeholder="คำอธิบายเอฟเฟกต์..."
              value={eqForm.description}
              onChange={(e) => setEqForm({ ...eqForm, description: e.target.value })}
              className="w-full rounded-lg border border-white/10 bg-[#0B0B0E] px-3 py-2 text-sm text-white"
              rows={2}
              required
            />
            <button
              type="submit"
              disabled={!dbConnected}
              className="w-full rounded-xl bg-[#962D2D] py-2 text-sm font-semibold text-white hover:bg-[#b23838] disabled:opacity-50"
            >
              บันทึกเข้า Master Database
            </button>
          </form>

          <div className="lg:col-span-7 space-y-2">
            {equipments.map((eq) => (
              <div key={eq.id} className="ink-card flex items-center justify-between rounded-xl p-3">
                <div className="flex items-center gap-3">
                  <ZoomableMedia
                    src={eq.iconUrl}
                    alt={eq.nameTh}
                    caption={eq.nameTh}
                    pixelated
                    wrapperClassName="h-10 w-10 rounded bg-black"
                    className="h-10 w-10 object-contain"
                  />
                  <div>
                    <div className="text-sm font-medium text-white">{eq.nameTh}</div>
                    <div className="font-mono text-[11px] text-zinc-400">
                      {eq.slug} · {eq.slot} · {eq.realmSlug} · ATK {eq.atk}
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <label className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-white/10 bg-white/5 px-2.5 py-1.5 text-[11px] text-zinc-200 hover:border-[#962D2D]">
                    <Upload className="h-3 w-3 text-[#D4AF37]" />
                    เปลี่ยนรูป
                    <input
                      type="file"
                      accept="image/png,image/jpeg,image/webp"
                      className="hidden"
                      onChange={(e) => {
                        const f = e.target.files?.[0];
                        if (f) handleChangeEquipmentImage(eq, f);
                      }}
                    />
                  </label>
                  <button
                    type="button"
                    onClick={() => handleDeleteEquipment(eq.id)}
                    className="rounded-lg p-2 text-zinc-400 hover:bg-rose-500/20 hover:text-rose-300"
                    aria-label="Delete"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Tab 3: Skills CRUD */}
      {tab === "skills" && (
        <form onSubmit={handleUpsertSkill} className="ink-card max-w-xl rounded-2xl p-5 space-y-3">
          <h2 className="font-serif text-lg font-bold text-white">เพิ่ม/อัปเดตสกิลตัวละคร</h2>
          <select
            value={skForm.characterId}
            onChange={(e) => setSkForm({ ...skForm, characterId: e.target.value })}
            className="w-full rounded-lg border border-white/10 bg-[#0B0B0E] px-3 py-2 text-sm text-white"
          >
            {characters.map((c) => (
              <option key={c.id} value={c.id}>
                {c.nameTh} ({c.slug})
              </option>
            ))}
          </select>
          <div className="grid grid-cols-3 gap-2">
            <select
              value={skForm.keyBind}
              onChange={(e) => setSkForm({ ...skForm, keyBind: e.target.value })}
              className="rounded-lg border border-white/10 bg-[#0B0B0E] px-3 py-2 text-sm text-white"
            >
              <option value="Q">Q</option>
              <option value="E">E</option>
              <option value="R">R</option>
              <option value="PASSIVE">PASSIVE</option>
            </select>
            <input
              type="number"
              placeholder="SP Cost"
              value={skForm.spCost}
              onChange={(e) => setSkForm({ ...skForm, spCost: Number(e.target.value) })}
              className="rounded-lg border border-white/10 bg-[#0B0B0E] px-3 py-2 text-sm text-white"
            />
            <input
              type="text"
              placeholder="ธาตุ"
              value={skForm.element}
              onChange={(e) => setSkForm({ ...skForm, element: e.target.value })}
              className="rounded-lg border border-white/10 bg-[#0B0B0E] px-3 py-2 text-sm text-white"
            />
          </div>
          <input
            type="text"
            placeholder="ชื่อสกิล..."
            value={skForm.nameTh}
            onChange={(e) => setSkForm({ ...skForm, nameTh: e.target.value })}
            className="w-full rounded-lg border border-white/10 bg-[#0B0B0E] px-3 py-2 text-sm text-white"
            required
          />
          <textarea
            placeholder="รายละเอียดสกิล..."
            value={skForm.description}
            onChange={(e) => setSkForm({ ...skForm, description: e.target.value })}
            className="w-full rounded-lg border border-white/10 bg-[#0B0B0E] px-3 py-2 text-sm text-white"
            rows={2}
            required
          />
          <div className="flex items-center gap-2">
            <input
              type="text"
              placeholder="URL ภาพ/วิดีโอ VFX (.png / .mp4)"
              value={skForm.vfxUrl}
              onChange={(e) => setSkForm({ ...skForm, vfxUrl: e.target.value })}
              className="flex-1 rounded-lg border border-white/10 bg-[#0B0B0E] px-3 py-2 text-xs text-white font-mono"
            />
            <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-white/15 bg-white/5 px-3 py-2 text-xs text-white hover:border-[#962D2D] shrink-0">
              <Upload className="h-3.5 w-3.5 text-[#D4AF37]" />
              อัปโหลดภาพ/วิดีโอ
              <input
                type="file"
                accept="image/png,image/jpeg,image/webp,video/mp4,video/webm"
                className="hidden"
                onChange={async (e) => {
                  const f = e.target.files?.[0];
                  if (!f) return;
                  try {
                    const url = await uploadImageFile(f, "skills", `skill_${skForm.keyBind}`);
                    setSkForm((prev) => ({ ...prev, vfxUrl: url }));
                    setMessage("อัปโหลดไฟล์ VFX สกิลเรียบร้อยแล้ว กดบันทึกสกิลเพื่อยืนยัน");
                  } catch (err) {
                    setMessage(`Upload Error: ${String(err)}`);
                  }
                }}
              />
            </label>
          </div>
          <button
            type="submit"
            disabled={!dbConnected}
            className="w-full rounded-xl bg-[#962D2D] py-2 text-sm font-semibold text-white hover:bg-[#b23838] disabled:opacity-50"
          >
            บันทึกสกิล
          </button>
        </form>
      )}

      {/* Tab 4: Rules Progress */}
      {tab === "rules" && (
        <div className="space-y-2">
          {rules.map((r) => (
            <div key={r.id} className="ink-card flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-xl p-3">
              <div>
                <span className="font-mono text-xs font-bold text-[#D4AF37] mr-2">{r.code}</span>
                <span className="text-sm font-medium text-white">{r.title}</span>
                <p className="text-xs text-zinc-400">{r.description}</p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <input
                  type="range"
                  min={0}
                  max={100}
                  defaultValue={r.progressPct}
                  onMouseUp={(e) =>
                    handleUpdateRuleProgress(r.id, Number((e.target as HTMLInputElement).value))
                  }
                  className="accent-[#962D2D]"
                />
                <span className="font-mono text-xs text-zinc-300 w-10 text-right">
                  {r.progressPct}%
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
