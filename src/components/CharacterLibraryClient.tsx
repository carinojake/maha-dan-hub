"use client";

import { useCallback, useEffect, useState } from "react";
import { AlertTriangle, ExternalLink, RefreshCw } from "lucide-react";

type Status = "checking" | "online" | "offline";

export function CharacterLibraryClient() {
  const [status, setStatus] = useState<Status>("checking");
  const [errorDetail, setErrorDetail] = useState<string>("");
  const [reloadKey, setReloadKey] = useState(0);

  const checkHealth = useCallback(async () => {
    setStatus("checking");
    try {
      const res = await fetch("/api/character-library/health", { cache: "no-store" });
      if (res.ok) {
        setStatus("online");
        setErrorDetail("");
        setReloadKey((k) => k + 1);
      } else {
        const data = await res.json().catch(() => ({}));
        setStatus("offline");
        setErrorDetail(data.error || `HTTP ${res.status}`);
      }
    } catch (err) {
      setStatus("offline");
      setErrorDetail(err instanceof Error ? err.message : String(err));
    }
  }, []);

  useEffect(() => {
    checkHealth();
  }, [checkHealth]);

  if (status === "checking") {
    return (
      <div className="flex flex-1 items-center justify-center p-8 text-sm text-zinc-400">
        กำลังเชื่อมต่อคลังตัวละคร (MDP Character Library)...
      </div>
    );
  }

  if (status === "offline") {
    return (
      <div className="mx-auto flex max-w-xl flex-1 flex-col items-center justify-center px-6 py-16 text-center">
        <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-full border border-amber-500/40 bg-amber-500/10 text-amber-400">
          <AlertTriangle className="h-6 w-6" />
        </div>
        <h1 className="font-serif text-xl font-bold text-white">
          คลังตัวละคร (พอร์ต 3101) ยังไม่ได้เปิดใช้งาน
        </h1>
        <p className="mt-2 text-sm text-zinc-400">
          ไม่สามารถเชื่อมต่อกับบริการ <code className="text-amber-300">mdp_character_library</code> ได้
          {errorDetail ? ` (${errorDetail})` : ""}
        </p>
        <div className="mt-4 w-full rounded-lg border border-white/10 bg-[#141419] p-3 text-left font-mono text-xs text-zinc-300">
          <div># รันทั้ง Hub (3001) และ คลังตัวละคร (3101) พร้อมกัน:</div>
          <div className="mt-1 text-[#D4AF37]">npm run dev:all</div>
          <div className="mt-2 text-zinc-500"># หรือเปิดเฉพาะ 3101:</div>
          <div className="text-zinc-300">
            python3 /Users/jake/antigravity/mdp_character_library/catalog_server.py
          </div>
        </div>
        <button
          type="button"
          onClick={checkHealth}
          className="mt-5 inline-flex items-center gap-2 rounded-lg border border-[#962D2D]/60 bg-[#962D2D]/25 px-4 py-2 text-sm font-medium text-white hover:bg-[#962D2D]/40 transition"
        >
          <RefreshCw className="h-4 w-4" />
          ตรวจสอบใหม่อีกครั้ง
        </button>
      </div>
    );
  }

  return (
    <div className="relative flex flex-1 flex-col">
      <div className="flex items-center justify-between border-b border-white/10 bg-[#111116] px-4 py-1.5 text-xs text-zinc-400">
        <span>MDP Character Library · เชื่อมต่อผ่าน Hub Proxy (`/cl-proxy`)</span>
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={checkHealth}
            className="inline-flex items-center gap-1 hover:text-white transition"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            รีเฟรช
          </button>
          <a
            href="/cl-proxy/"
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1 text-[#D4AF37] hover:underline"
          >
            เปิดเต็มหน้าจอ
            <ExternalLink className="h-3.5 w-3.5" />
          </a>
        </div>
      </div>
      <iframe
        key={reloadKey}
        src="/cl-proxy/"
        title="MDP Character Library"
        className="w-full flex-1 border-0 bg-[#071017]"
        style={{ minHeight: "calc(100vh - 105px)" }}
      />
    </div>
  );
}
