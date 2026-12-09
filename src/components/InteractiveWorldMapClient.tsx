"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  Check,
  Compass,
  Copy,
  Download,
  Edit3,
  Eye,
  EyeOff,
  Images,
  Layers,
  MapPin,
  RotateCcw,
  ShieldAlert,
  Upload,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import {
  DEFAULT_WORLD_MAP_PINS,
  REALM_TERRITORIES,
  type MapPinData,
  type RealmId,
} from '@/lib/worldMapData';
import { WorldMapStageModal } from './WorldMapStageModal';
import { MapGalleryClient } from './MapGalleryClient';
import type { MapAssetItem } from '@/lib/maps';

interface InteractiveWorldMapClientProps {
  initialMaps: MapAssetItem[];
}

const STORAGE_PINS_KEY = 'maha_dan_world_map_pins_v1';

function loadInitialPins(): MapPinData[] {
  if (typeof window === 'undefined') return DEFAULT_WORLD_MAP_PINS;
  try {
    const raw = window.localStorage.getItem(STORAGE_PINS_KEY);
    if (!raw) return DEFAULT_WORLD_MAP_PINS;
    const parsed = JSON.parse(raw) as Array<{ id: string; xPercent: number; yPercent: number }>;
    if (!Array.isArray(parsed)) return DEFAULT_WORLD_MAP_PINS;
    const coordMap = new Map(parsed.map((item) => [item.id, item]));
    return DEFAULT_WORLD_MAP_PINS.map((pin) => {
      const saved = coordMap.get(pin.id);
      if (
        saved &&
        typeof saved.xPercent === 'number' &&
        typeof saved.yPercent === 'number'
      ) {
        return {
          ...pin,
          xPercent: Math.max(2, Math.min(98, saved.xPercent)),
          yPercent: Math.max(2, Math.min(98, saved.yPercent)),
        };
      }
      return pin;
    });
  } catch {
    return DEFAULT_WORLD_MAP_PINS;
  }
}

export const InteractiveWorldMapClient: React.FC<InteractiveWorldMapClientProps> = ({
  initialMaps,
}) => {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<'interactive' | 'gallery'>('interactive');

  const [pins, setPins] = useState<MapPinData[]>(DEFAULT_WORLD_MAP_PINS);
  const [activeRealmFilter, setActiveRealmFilter] = useState<'all' | RealmId>('all');
  const [showBorders, setShowBorders] = useState(true);
  const [showPins, setShowPins] = useState(true);
  const [editMode, setEditMode] = useState(false);

  const [selectedEditPinId, setSelectedEditPinId] = useState<string>(DEFAULT_WORLD_MAP_PINS[0].id);
  const [draggingPinId, setDraggingPinId] = useState<string | null>(null);
  const [copiedJson, setCopiedJson] = useState(false);

  const [hoveredPinId, setHoveredPinId] = useState<string | null>(null);
  const [previewPinId, setPreviewPinId] = useState<string | null>(null);
  const [modalPin, setModalPin] = useState<MapPinData | null>(null);

  const [customMapUrl, setCustomMapUrl] = useState<string | null>(null);
  const [baseMapError, setBaseMapError] = useState(false);
  const [thumbErrors, setThumbErrors] = useState<Record<string, boolean>>({});

  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const isPanningRef = useRef(false);
  const panStartRef = useRef({ x: 0, y: 0, panX: 0, panY: 0, moved: false });

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const mapStageRef = useRef<HTMLDivElement | null>(null);
  const baseImgRef = useRef<HTMLImageElement | null>(null);

  useEffect(() => {
    const img = baseImgRef.current;
    if (img && img.complete && img.naturalWidth === 0) {
      setBaseMapError(true);
    }
  }, [customMapUrl]);

  // Hydrate saved pins after mount to avoid SSR mismatch
  useEffect(() => {
    setPins(loadInitialPins());
  }, []);

  useEffect(() => {
    try {
      const compact = pins.map(({ id, number, title, xPercent, yPercent }) => ({
        id,
        number,
        title,
        xPercent: Number(xPercent.toFixed(2)),
        yPercent: Number(yPercent.toFixed(2)),
      }));
      window.localStorage.setItem(STORAGE_PINS_KEY, JSON.stringify(compact));
    } catch {
      // ignore
    }
  }, [pins]);

  useEffect(() => {
    return () => {
      if (customMapUrl && customMapUrl.startsWith('blob:')) {
        URL.revokeObjectURL(customMapUrl);
      }
    };
  }, [customMapUrl]);

  const filteredPins = useMemo(() => {
    if (activeRealmFilter === 'all') return pins;
    return pins.filter((p) => p.realmId === activeRealmFilter);
  }, [pins, activeRealmFilter]);

  const activeTooltipPin = useMemo(() => {
    if (editMode) return null;
    const id = hoveredPinId ?? previewPinId;
    if (!id) return null;
    return pins.find((p) => p.id === id) ?? null;
  }, [editMode, hoveredPinId, previewPinId, pins]);

  const selectedEditPin = useMemo(
    () => pins.find((p) => p.id === selectedEditPinId) ?? pins[0],
    [pins, selectedEditPinId],
  );

  const clampZoom = (next: number) => Math.max(1, Math.min(3.5, Number(next.toFixed(2))));

  const handleResetView = () => {
    setZoom(1);
    setPan({ x: 0, y: 0 });
  };

  const clientToPercent = useCallback((clientX: number, clientY: number) => {
    const el = mapStageRef.current;
    if (!el) return null;
    const rect = el.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return null;
    const xPercent = Math.max(1.5, Math.min(98.5, ((clientX - rect.left) / rect.width) * 100));
    const yPercent = Math.max(1.5, Math.min(98.5, ((clientY - rect.top) / rect.height) * 100));
    return {
      xPercent: Number(xPercent.toFixed(2)),
      yPercent: Number(yPercent.toFixed(2)),
    };
  }, []);

  const updatePinCoords = useCallback((pinId: string, xPercent: number, yPercent: number) => {
    setPins((prev) =>
      prev.map((p) => (p.id === pinId ? { ...p, xPercent, yPercent } : p)),
    );
  }, []);

  const handleUploadMap = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (customMapUrl && customMapUrl.startsWith('blob:')) {
      URL.revokeObjectURL(customMapUrl);
    }
    const url = URL.createObjectURL(file);
    setCustomMapUrl(url);
    setBaseMapError(false);
    e.target.value = '';
  };

  const handleDownloadJson = () => {
    const payload = pins.map(({ id, number, title, realmId, xPercent, yPercent }) => ({
      id,
      number,
      title,
      realmId,
      xPercent: Number(xPercent.toFixed(2)),
      yPercent: Number(yPercent.toFixed(2)),
    }));
    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'world_map_pins.json';
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleCopyJson = async () => {
    const payload = pins.map(({ id, number, title, realmId, xPercent, yPercent }) => ({
      id,
      number,
      title,
      realmId,
      xPercent: Number(xPercent.toFixed(2)),
      yPercent: Number(yPercent.toFixed(2)),
    }));
    try {
      await navigator.clipboard.writeText(JSON.stringify(payload, null, 2));
      setCopiedJson(true);
      setTimeout(() => setCopiedJson(false), 2000);
    } catch {
      handleDownloadJson();
    }
  };

  const handleResetPins = () => {
    setPins(DEFAULT_WORLD_MAP_PINS);
    window.localStorage.removeItem(STORAGE_PINS_KEY);
  };

  const mapImageSrc = customMapUrl ?? '/images/world_map_main.png';

  return (
    <div className="flex flex-col bg-[#0B0D0F] text-[#F3EFE6]">
      {/* Mode Switcher Bar */}
      <div className="border-b border-[#D6AD4F]/20 bg-[#0F1216] px-4 py-2 sm:px-6">
        <div className="mx-auto flex max-w-[1600px] flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setActiveTab('interactive')}
              className={`inline-flex min-h-[44px] items-center gap-2 rounded-xl border px-4 text-xs font-bold transition cursor-pointer sm:text-sm ${
                activeTab === 'interactive'
                  ? 'border-[#D6AD4F] bg-[#962D2D] text-[#FFFBEB]'
                  : 'border-white/15 bg-[#161A20] text-[#CBD5E1] hover:border-[#D6AD4F]/50'
              }`}
            >
              <Compass className="h-4 w-4" />
              <span>แผนที่โลก 4 ภพภูมิ (Interactive World Map)</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('gallery')}
              className={`inline-flex min-h-[44px] items-center gap-2 rounded-xl border px-4 text-xs font-bold transition cursor-pointer sm:text-sm ${
                activeTab === 'gallery'
                  ? 'border-[#D6AD4F] bg-[#962D2D] text-[#FFFBEB]'
                  : 'border-white/15 bg-[#161A20] text-[#CBD5E1] hover:border-[#D6AD4F]/50'
              }`}
            >
              <Images className="h-4 w-4" />
              <span>คลังภาพแผนที่ ({initialMaps.length})</span>
            </button>
          </div>
          <span className="text-xs text-[#9AA4B2]">
            World Bible v1.3 · Canon C-018 / C-023
          </span>
        </div>
      </div>

      {activeTab === 'gallery' ? (
        <MapGalleryClient initialMaps={initialMaps} />
      ) : (
        <>
          {/* Top Control Bar */}
          <div className="border-b border-[#D6AD4F]/25 bg-[#101317]/95 px-3 py-3 sm:px-6">
            <div className="mx-auto flex max-w-[1600px] flex-wrap items-center justify-between gap-3">
              <div>
                <h1 className="font-serif text-base font-bold tracking-wide text-[#F6E3B4] sm:text-xl">
                  《มหาแดนพันภพ: ผนึกกระบี่สะบั้นสวรรค์》 — แผนที่โลก 4 ภพภูมิ
                </h1>
                <p className="text-xs text-[#9AA4B2]">
                  ชี้หรือแตะหมุดหมายเลขเพื่อดูรายละเอียด และคลิกเพื่อเปิดแผนที่ฉากย่อยและวาร์ปเข้าเล่น
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleUploadMap}
                  className="hidden"
                />
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-[#D6AD4F]/45 bg-[#1B1710] px-3.5 text-xs font-bold text-[#FDE68A] transition hover:border-[#D6AD4F] hover:bg-[#282115] cursor-pointer sm:text-sm"
                >
                  <Upload className="h-4 w-4 text-[#D6AD4F]" />
                  <span>อัปโหลด / เปลี่ยนภาพแผนที่โลก</span>
                </button>

                {customMapUrl && (
                  <button
                    type="button"
                    onClick={() => {
                      if (customMapUrl.startsWith('blob:')) URL.revokeObjectURL(customMapUrl);
                      setCustomMapUrl(null);
                      setBaseMapError(false);
                    }}
                    className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-white/15 bg-[#171B21] px-3 text-xs font-semibold text-[#CBD5E1] transition hover:bg-[#222831] cursor-pointer"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    <span>ใช้ภาพหลัก</span>
                  </button>
                )}

                <div className="flex items-center rounded-xl border border-white/15 bg-[#15191F] p-0.5">
                  <button
                    type="button"
                    aria-label="ซูมออก"
                    onClick={() => {
                      const next = clampZoom(zoom - 0.35);
                      setZoom(next);
                      if (next === 1) setPan({ x: 0, y: 0 });
                    }}
                    className="inline-flex min-h-[42px] min-w-[42px] items-center justify-center rounded-lg text-[#E2E8F0] transition hover:bg-white/10 cursor-pointer"
                  >
                    <ZoomOut className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={handleResetView}
                    className="min-h-[42px] px-2 font-mono text-xs font-bold text-[#F6E3B4] hover:text-white cursor-pointer"
                    title="รีเซ็ตมุมมอง 1x"
                  >
                    {zoom.toFixed(1)}x
                  </button>
                  <button
                    type="button"
                    aria-label="ซูมเข้า"
                    onClick={() => setZoom((z) => clampZoom(z + 0.35))}
                    className="inline-flex min-h-[42px] min-w-[42px] items-center justify-center rounded-lg text-[#E2E8F0] transition hover:bg-white/10 cursor-pointer"
                  >
                    <ZoomIn className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>

            {/* Filter & Toggle Bar */}
            <div className="mx-auto mt-3 flex max-w-[1600px] flex-wrap items-center justify-between gap-2 border-t border-white/10 pt-3">
              <div className="flex flex-wrap items-center gap-2" role="group" aria-label="ตัวกรองภพภูมิ">
                <button
                  type="button"
                  onClick={() => setActiveRealmFilter('all')}
                  className={`inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border px-3.5 text-xs font-bold transition cursor-pointer sm:text-sm ${
                    activeRealmFilter === 'all'
                      ? 'border-[#D6AD4F] bg-[#962D2D] text-[#FFFBEB] shadow-md'
                      : 'border-white/15 bg-[#161A20] text-[#CBD5E1] hover:border-[#D6AD4F]/50'
                  }`}
                >
                  <Compass className="h-4 w-4" />
                  <span>ทั้งหมด (All Realms)</span>
                </button>

                {REALM_TERRITORIES.map((realm) => {
                  const active = activeRealmFilter === realm.id;
                  return (
                    <button
                      key={realm.id}
                      type="button"
                      onClick={() => setActiveRealmFilter(realm.id)}
                      style={
                        active
                          ? {
                              borderColor: realm.secondaryColor,
                              backgroundColor: `${realm.primaryColor}55`,
                            }
                          : undefined
                      }
                      className={`inline-flex min-h-[44px] items-center gap-2 rounded-xl border px-3.5 text-xs font-bold transition cursor-pointer sm:text-sm ${
                        active
                          ? 'text-[#FFFBEB] shadow-md'
                          : 'border-white/15 bg-[#161A20] text-[#CBD5E1] hover:border-white/35'
                      }`}
                    >
                      <span
                        className="h-2.5 w-2.5 rounded-full"
                        style={{ backgroundColor: realm.secondaryColor }}
                      />
                      <span>{realm.nameTh}</span>
                      <span className="hidden text-[11px] opacity-75 md:inline">
                        ({realm.hanzi})
                      </span>
                    </button>
                  );
                })}
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => setShowBorders((v) => !v)}
                  className={`inline-flex min-h-[44px] items-center gap-2 rounded-xl border px-3 text-xs font-semibold transition cursor-pointer ${
                    showBorders
                      ? 'border-[#D6AD4F]/65 bg-[#D6AD4F]/15 text-[#FDE68A]'
                      : 'border-white/15 bg-[#161A20] text-[#94A3B8]'
                  }`}
                >
                  <Layers className="h-4 w-4" />
                  <span>แสดงเส้นเขตแดน</span>
                </button>

                <button
                  type="button"
                  onClick={() => setShowPins((v) => !v)}
                  className={`inline-flex min-h-[44px] items-center gap-2 rounded-xl border px-3 text-xs font-semibold transition cursor-pointer ${
                    showPins
                      ? 'border-[#5EEAD4]/60 bg-[#3A7D8C]/20 text-[#99F6E4]'
                      : 'border-white/15 bg-[#161A20] text-[#94A3B8]'
                  }`}
                >
                  {showPins ? <Eye className="h-4 w-4" /> : <EyeOff className="h-4 w-4" />}
                  <span>แสดงเลขหมุด</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setEditMode((v) => !v);
                    setHoveredPinId(null);
                    setPreviewPinId(null);
                  }}
                  className={`inline-flex min-h-[44px] items-center gap-2 rounded-xl border px-3.5 text-xs font-bold transition cursor-pointer ${
                    editMode
                      ? 'border-[#F59E0B] bg-[#962D2D] text-[#FFFBEB] shadow-lg'
                      : 'border-white/15 bg-[#161A20] text-[#E2E8F0] hover:border-[#D6AD4F]/60'
                  }`}
                >
                  <Edit3 className="h-4 w-4" />
                  <span>โหมดปักหมุดเอง</span>
                </button>
              </div>
            </div>
          </div>

          {/* Edit Pin Coordinates Toolbar */}
          {editMode && (
            <div className="border-b border-[#D6AD4F]/35 bg-[#1B1410] px-3 py-2 sm:px-6">
              <div className="mx-auto flex max-w-[1600px] flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-2 text-xs">
                  <span className="rounded-md bg-[#962D2D] px-2 py-1 font-bold text-[#FFFBEB]">
                    EDIT MODE
                  </span>
                  <span className="text-[#FDE68A]">
                    ลากหมุดบนแผนที่ หรือเลือกหมุดแล้วคลิกจุดที่ต้องการ:
                  </span>
                  <select
                    aria-label="เลือกหมุดที่ต้องการย้าย"
                    value={selectedEditPin.id}
                    onChange={(e) => setSelectedEditPinId(e.target.value)}
                    className="min-h-[44px] rounded-lg border border-[#D6AD4F]/50 bg-[#0B0D0F] px-2.5 text-xs font-semibold text-[#F6E3B4]"
                  >
                    {pins.map((p) => (
                      <option key={p.id} value={p.id}>
                        #{p.number} {p.title}
                      </option>
                    ))}
                  </select>
                  <span className="rounded-lg border border-white/15 bg-[#0B0D0F] px-2.5 py-2 font-mono text-[#99F6E4]">
                    x: {selectedEditPin.xPercent.toFixed(1)}% · y: {selectedEditPin.yPercent.toFixed(1)}%
                  </span>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={handleCopyJson}
                    className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-[#D6AD4F]/60 bg-[#251E13] px-3 text-xs font-bold text-[#FDE68A] hover:bg-[#332919] cursor-pointer"
                  >
                    {copiedJson ? <Check className="h-4 w-4 text-emerald-400" /> : <Copy className="h-4 w-4" />}
                    <span>{copiedJson ? 'คัดลอก JSON แล้ว' : 'คัดลอก JSON พิกัด'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleDownloadJson}
                    className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-white/20 bg-[#171B21] px-3 text-xs font-semibold text-[#E2E8F0] hover:bg-[#232932] cursor-pointer"
                  >
                    <Download className="h-4 w-4" />
                    <span>Export JSON</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleResetPins}
                    className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-[#962D2D]/60 bg-[#962D2D]/20 px-3 text-xs font-semibold text-[#FCA5A5] hover:bg-[#962D2D]/40 cursor-pointer"
                  >
                    <RotateCcw className="h-4 w-4" />
                    <span>รีเซ็ตพิกัด</span>
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Main Map Viewport */}
          <div className="mx-auto w-full max-w-[1600px] p-3 sm:p-6">
            <div
              className="relative flex w-full items-center justify-center overflow-hidden rounded-2xl border border-[#D6AD4F]/30 bg-[#07090B] shadow-2xl"
              onWheel={(e) => {
                if (zoom === 1 && e.deltaY > 0) return;
                e.preventDefault();
                const delta = e.deltaY < 0 ? 0.22 : -0.22;
                const next = clampZoom(zoom + delta);
                setZoom(next);
                if (next === 1) setPan({ x: 0, y: 0 });
              }}
              onPointerDown={(e) => {
                if (draggingPinId || editMode) return;
                if (zoom <= 1) return;
                isPanningRef.current = true;
                panStartRef.current = {
                  x: e.clientX,
                  y: e.clientY,
                  panX: pan.x,
                  panY: pan.y,
                  moved: false,
                };
              }}
              onPointerMove={(e) => {
                if (draggingPinId && editMode) {
                  const coords = clientToPercent(e.clientX, e.clientY);
                  if (coords) {
                    updatePinCoords(draggingPinId, coords.xPercent, coords.yPercent);
                  }
                  return;
                }
                if (!isPanningRef.current) return;
                const dx = e.clientX - panStartRef.current.x;
                const dy = e.clientY - panStartRef.current.y;
                if (Math.abs(dx) > 5 || Math.abs(dy) > 5) {
                  panStartRef.current.moved = true;
                }
                setPan({
                  x: panStartRef.current.panX + dx,
                  y: panStartRef.current.panY + dy,
                });
              }}
              onPointerUp={() => {
                isPanningRef.current = false;
                setDraggingPinId(null);
              }}
              onPointerLeave={() => {
                isPanningRef.current = false;
                setDraggingPinId(null);
              }}
            >
              <div
                ref={mapStageRef}
                onClick={(e) => {
                  if (panStartRef.current.moved) return;
                  if (editMode) {
                    const coords = clientToPercent(e.clientX, e.clientY);
                    if (coords) {
                      updatePinCoords(selectedEditPin.id, coords.xPercent, coords.yPercent);
                    }
                  } else if (e.target === e.currentTarget) {
                    setPreviewPinId(null);
                  }
                }}
                style={{
                  transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})`,
                  transformOrigin: 'center center',
                }}
                className={`relative aspect-video w-full select-none overflow-hidden transition-transform duration-75 ${
                  zoom > 1 && !editMode ? 'cursor-grab active:cursor-grabbing' : editMode ? 'cursor-crosshair' : ''
                }`}
              >
                {/* Layer 1: Clean Base World Map Image OR Fallback Canvas */}
                {!baseMapError ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    ref={baseImgRef}
                    src={mapImageSrc}
                    alt="แผนที่โลกมหาแดนพันภพ 4 ภพภูมิ"
                    draggable={false}
                    onError={() => setBaseMapError(true)}
                    className="pointer-events-none h-full w-full object-cover"
                  />
                ) : (
                  <svg
                    viewBox="0 0 1000 562.5"
                    className="pointer-events-none h-full w-full"
                    aria-label="แผนที่พื้นหลังจำลอง 4 ภพภูมิ"
                  >
                    <defs>
                      <radialGradient id="inkBg" cx="50%" cy="50%" r="70%">
                        <stop offset="0%" stopColor="#1A1D24" />
                        <stop offset="65%" stopColor="#0E1116" />
                        <stop offset="100%" stopColor="#07090B" />
                      </radialGradient>
                      <radialGradient id="riftGlow" cx="52%" cy="48%" r="32%">
                        <stop offset="0%" stopColor="#7E22CE" stopOpacity="0.28" />
                        <stop offset="100%" stopColor="#07090B" stopOpacity="0" />
                      </radialGradient>
                    </defs>
                    <rect width="1000" height="562.5" fill="url(#inkBg)" />
                    <rect width="1000" height="562.5" fill="url(#riftGlow)" />
                    <g stroke="#D6AD4F" strokeOpacity="0.06" strokeWidth="1">
                      {Array.from({ length: 19 }).map((_, i) => (
                        <line key={`v-${i}`} x1={(i + 1) * 50} y1="0" x2={(i + 1) * 50} y2="562.5" />
                      ))}
                      {Array.from({ length: 10 }).map((_, i) => (
                        <line key={`h-${i}`} x1="0" y1={(i + 1) * 50} x2="1000" y2={(i + 1) * 50} />
                      ))}
                    </g>
                    <path
                      d="M 40 420 Q 130 330 220 380 T 410 350 L 450 530 L 40 530 Z"
                      fill="#76513B"
                      fillOpacity="0.14"
                    />
                    <path
                      d="M 60 180 Q 180 70 310 140 T 520 110 L 500 210 L 60 210 Z"
                      fill="#3A7D8C"
                      fillOpacity="0.16"
                    />
                    <path
                      d="M 520 310 Q 680 260 820 330 T 960 290 L 960 530 L 520 530 Z"
                      fill="#55266E"
                      fillOpacity="0.18"
                    />
                    <path
                      d="M 590 170 Q 740 60 940 120 L 940 210 L 590 210 Z"
                      fill="#D6AD4F"
                      fillOpacity="0.14"
                    />
                    <path
                      d="M 485 30 Q 450 180 500 285 T 490 540"
                      fill="none"
                      stroke="#9C6348"
                      strokeOpacity="0.35"
                      strokeWidth="4"
                      strokeDasharray="8 6"
                    />
                  </svg>
                )}

                {/* Layer 2: Four-Realm SVG Territory Overlays */}
                {showBorders && (
                  <svg
                    viewBox="0 0 1000 562.5"
                    preserveAspectRatio="none"
                    className="pointer-events-none absolute inset-0 h-full w-full"
                  >
                    {REALM_TERRITORIES.map((realm) => {
                      const isVisible =
                        activeRealmFilter === 'all' || activeRealmFilter === realm.id;
                      const isHighlighted = activeRealmFilter === realm.id;
                      return (
                        <g
                          key={realm.id}
                          style={{
                            opacity: isVisible ? 1 : 0.16,
                            transition: 'opacity 250ms ease',
                          }}
                        >
                          <path
                            d={realm.svgPath}
                            fill={realm.primaryColor}
                            fillOpacity={isHighlighted ? 0.2 : 0.08}
                            stroke={realm.secondaryColor}
                            strokeWidth={isHighlighted ? 3 : 1.75}
                            strokeDasharray={isHighlighted ? 'none' : '8 5'}
                            strokeOpacity={isHighlighted ? 0.95 : 0.65}
                            style={{
                              filter: `drop-shadow(0 0 10px ${realm.glowColor})`,
                            }}
                          />
                        </g>
                      );
                    })}
                  </svg>
                )}

                {/* Layer 2B: Realm Badges */}
                {showBorders && (
                  <div className="pointer-events-none absolute inset-0">
                    {REALM_TERRITORIES.map((realm) => {
                      const isVisible =
                        activeRealmFilter === 'all' || activeRealmFilter === realm.id;
                      return (
                        <div
                          key={realm.id}
                          style={{
                            left: `${(realm.labelPos.x / 1000) * 100}%`,
                            top: `${(realm.labelPos.y / 562.5) * 100}%`,
                            opacity: isVisible ? 1 : 0.18,
                          }}
                          className="absolute -translate-x-1/2 -translate-y-1/2 text-center transition-opacity duration-200"
                        >
                          <div
                            className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-bold shadow-md backdrop-blur-sm sm:px-3 sm:py-1 sm:text-xs ${realm.badgeBg} ${realm.badgeBorder} ${realm.badgeText}`}
                          >
                            <span>{realm.nameTh}</span>
                            <span className="opacity-80">{realm.hanzi}</span>
                          </div>
                          {activeRealmFilter === realm.id && (
                            <div className="mt-1.5 hidden max-w-[260px] flex-wrap justify-center gap-1 sm:flex">
                              {realm.subRegions.map((sub) => (
                                <span
                                  key={sub}
                                  className="rounded border border-white/15 bg-[#0B0D0F]/85 px-1.5 py-0.5 text-[10px] text-[#E2E8F0]"
                                >
                                  {sub}
                                </span>
                              ))}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}

                {/* Layer 3: Interactive Numbered Pins (01..10) */}
                {showPins && (
                  <div className="absolute inset-0">
                    {filteredPins.map((pin) => {
                      const realm =
                        REALM_TERRITORIES.find((r) => r.id === pin.realmId) ??
                        REALM_TERRITORIES[0];
                      const isSelected =
                        (editMode && selectedEditPin.id === pin.id) ||
                        hoveredPinId === pin.id ||
                        previewPinId === pin.id;

                      return (
                        <button
                          key={pin.id}
                          type="button"
                          aria-label={`หมุด ${pin.number}: ${pin.title}`}
                          style={{
                            left: `${pin.xPercent}%`,
                            top: `${pin.yPercent}%`,
                          }}
                          onMouseEnter={() => {
                            if (!editMode) setHoveredPinId(pin.id);
                          }}
                          onMouseLeave={() => {
                            if (!editMode) setHoveredPinId((cur) => (cur === pin.id ? null : cur));
                          }}
                          onPointerDown={(e) => {
                            if (editMode) {
                              e.stopPropagation();
                              setSelectedEditPinId(pin.id);
                              setDraggingPinId(pin.id);
                            }
                          }}
                          onClick={(e) => {
                            e.stopPropagation();
                            if (editMode) {
                              setSelectedEditPinId(pin.id);
                              return;
                            }
                            const isTouch =
                              typeof window !== 'undefined' &&
                              window.matchMedia('(pointer: coarse)').matches;
                            if (isTouch && previewPinId !== pin.id) {
                              setPreviewPinId(pin.id);
                            } else {
                              setModalPin(pin);
                            }
                          }}
                          className={`group absolute flex min-h-[44px] min-w-[44px] -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D6AD4F] ${
                            editMode ? 'cursor-move' : 'cursor-pointer'
                          }`}
                        >
                          <span
                            className="absolute h-8 w-8 animate-ping rounded-full opacity-35"
                            style={{ backgroundColor: realm.secondaryColor }}
                          />
                          <span
                            style={{
                              borderColor: isSelected ? '#FEF08A' : realm.secondaryColor,
                              backgroundColor: isSelected ? '#962D2D' : '#0B0D0F',
                              boxShadow: `0 0 12px ${realm.glowColor}`,
                            }}
                            className={`relative z-10 flex h-8 w-8 items-center justify-center rounded-full border-2 font-mono text-xs font-extrabold text-[#FFFBEB] transition-transform duration-150 ${
                              isSelected ? 'scale-115' : 'group-hover:scale-110'
                            }`}
                          >
                            {pin.number}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                )}

                {/* Layer 4: Floating Hover / Tap Preview Tooltip */}
                {activeTooltipPin && (
                  <div
                    style={{
                      left: `${Math.min(76, Math.max(24, activeTooltipPin.xPercent))}%`,
                      top:
                        activeTooltipPin.yPercent > 58
                          ? `${activeTooltipPin.yPercent - 6}%`
                          : `${activeTooltipPin.yPercent + 6}%`,
                      transform:
                        activeTooltipPin.yPercent > 58
                          ? 'translate(-50%, -100%)'
                          : 'translate(-50%, 0%)',
                    }}
                    className="z-30 w-72 max-w-[85vw] rounded-xl border border-[#D6AD4F]/60 bg-[#0B0D0F]/95 p-3 shadow-[0_14px_34px_rgba(0,0,0,0.85)] backdrop-blur-md sm:w-80"
                  >
                    <div className="flex items-start gap-3">
                      <div className="h-16 w-20 shrink-0 overflow-hidden rounded-lg border border-white/15 bg-[#161A20]">
                        {!thumbErrors[activeTooltipPin.id] ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={activeTooltipPin.stageImage}
                            alt={activeTooltipPin.title}
                            onError={() =>
                              setThumbErrors((prev) => ({
                                ...prev,
                                [activeTooltipPin.id]: true,
                              }))
                            }
                            className="h-full w-full object-cover"
                          />
                        ) : (
                          <div className="flex h-full w-full items-center justify-center text-[#D6AD4F]/70">
                            <MapPin className="h-5 w-5" />
                          </div>
                        )}
                      </div>

                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="rounded bg-[#962D2D] px-1.5 py-0.5 font-mono text-[11px] font-bold text-[#FFFBEB]">
                            #{activeTooltipPin.number}
                          </span>
                          <span className="rounded border border-[#D6AD4F]/40 bg-[#D6AD4F]/15 px-1.5 py-0.5 text-[10px] font-semibold text-[#FDE68A]">
                            [{activeTooltipPin.realmTag}]
                          </span>
                        </div>

                        <h3 className="mt-1 line-clamp-2 font-serif text-xs font-bold text-[#F6E3B4] sm:text-sm">
                          {activeTooltipPin.title}
                        </h3>
                      </div>
                    </div>

                    <div className="mt-2 flex items-center gap-1.5 text-[11px] font-medium text-[#FCA5A5]">
                      <ShieldAlert className="h-3.5 w-3.5" />
                      <span>ภัยคุกคาม: {activeTooltipPin.threatLevel}</span>
                    </div>

                    <p className="mt-1.5 text-xs leading-relaxed text-[#CBD5E1]">
                      {activeTooltipPin.shortLore}
                    </p>

                    <button
                      type="button"
                      onClick={() => setModalPin(activeTooltipPin)}
                      className="mt-2.5 flex min-h-[44px] w-full items-center justify-center rounded-lg border border-[#D6AD4F]/60 bg-[#962D2D]/85 text-xs font-bold text-[#FFFBEB] transition hover:bg-[#962D2D] cursor-pointer"
                    >
                      เปิดแผนที่ฉากย่อย &amp; วาร์ปเข้าฉาก
                    </button>
                  </div>
                )}

                {baseMapError && !customMapUrl && (
                  <div className="pointer-events-none absolute bottom-3 left-3 rounded-lg border border-[#D6AD4F]/40 bg-[#0B0D0F]/85 px-3 py-1.5 text-[11px] text-[#E5DEC9]">
                    กำลังใช้แผนที่จำลอง · วางไฟล์{' '}
                    <code className="text-[#FDE68A]">public/images/world_map_main.png</code>{' '}
                    หรือกดปุ่มอัปโหลดด้านบน
                  </div>
                )}
              </div>
            </div>
          </div>

          <WorldMapStageModal
            pin={modalPin}
            onClose={() => setModalPin(null)}
            onEnterStage={(pin) => router.push(pin.launchPath)}
          />
        </>
      )}
    </div>
  );
};
