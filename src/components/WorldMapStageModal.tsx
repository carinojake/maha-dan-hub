"use client";

import React, { useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  Compass,
  MapPin,
  Play,
  ShieldAlert,
  Sparkles,
  Swords,
  X,
} from 'lucide-react';
import {
  REALM_TERRITORIES,
  type MapPinData,
  type StageSubMarker,
} from '@/lib/worldMapData';

interface WorldMapStageModalProps {
  pin: MapPinData | null;
  onClose: () => void;
  onEnterStage: (pin: MapPinData) => void;
}

export const WorldMapStageModal: React.FC<WorldMapStageModalProps> = ({
  pin,
  onClose,
  onEnterStage,
}) => {
  const dialogRef = useRef<HTMLDialogElement | null>(null);
  const [imageError, setImageError] = useState(false);
  const [selectedSubMarker, setSelectedSubMarker] = useState<StageSubMarker | null>(null);

  useEffect(() => {
    setImageError(false);
    setSelectedSubMarker(pin?.subMarkers?.[0] ?? null);
  }, [pin]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (pin) {
      if (!dialog.open) {
        dialog.showModal();
      }
    } else if (dialog.open) {
      dialog.close();
    }
  }, [pin]);

  const realm = pin
    ? REALM_TERRITORIES.find((r) => r.id === pin.realmId) ?? REALM_TERRITORIES[0]
    : null;

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="stage-modal-title"
      onClose={onClose}
      onClick={(e) => {
        if (e.target === dialogRef.current) {
          dialogRef.current.close();
        }
      }}
      className="m-auto w-[calc(100%-24px)] max-w-4xl rounded-2xl border border-[#D6AD4F]/45 bg-[#0B0D0F] p-0 text-[#F3EFE6] shadow-[0_24px_60px_rgba(0,0,0,0.85)] backdrop:bg-[#050608]/80 backdrop:backdrop-blur-sm"
    >
      {pin && realm && (
        <div className="flex max-h-[90vh] flex-col overflow-hidden">
          {/* Header */}
          <header className="flex items-start justify-between gap-4 border-b border-[#D6AD4F]/25 bg-[#111418] px-4 py-4 sm:px-6">
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <span
                  className="inline-flex h-7 min-w-[28px] items-center justify-center rounded-md border px-2 font-mono text-xs font-bold"
                  style={{
                    borderColor: realm.secondaryColor,
                    backgroundColor: `${realm.primaryColor}40`,
                    color: '#FEF08A',
                  }}
                >
                  #{pin.number}
                </span>
                <span
                  className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold ${realm.badgeBg} ${realm.badgeBorder} ${realm.badgeText}`}
                >
                  {pin.realmTag} · {realm.hanzi}
                </span>
                <span className="inline-flex items-center gap-1 rounded-full border border-[#962D2D]/60 bg-[#962D2D]/20 px-2.5 py-0.5 text-xs font-medium text-[#FCA5A5]">
                  <ShieldAlert className="h-3.5 w-3.5" />
                  ภัยคุกคาม: {pin.threatLevel}
                </span>
              </div>

              <h2
                id="stage-modal-title"
                className="mt-2 font-serif text-lg font-bold leading-snug text-[#F6E3B4] sm:text-xl"
              >
                {pin.title}
              </h2>
            </div>

            <button
              type="button"
              onClick={() => dialogRef.current?.close()}
              aria-label="ปิดหน้าต่างฉาก"
              className="inline-flex min-h-[44px] min-w-[44px] shrink-0 items-center justify-center rounded-xl border border-[#D6AD4F]/35 bg-[#181C22] text-[#E5DEC9] transition hover:border-[#D6AD4F] hover:bg-[#232932] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D6AD4F] cursor-pointer"
            >
              <X className="h-5 w-5" />
            </button>
          </header>

          {/* Body */}
          <div className="flex-1 space-y-4 overflow-y-auto p-4 sm:p-6">
            {/* Stage Map Preview Container */}
            <div className="relative aspect-video w-full overflow-hidden rounded-xl border border-[#D6AD4F]/30 bg-[#07090B]">
              {!imageError ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={pin.stageImage}
                  alt={pin.title}
                  className="h-full w-full object-cover"
                  onError={() => setImageError(true)}
                />
              ) : (
                <div className="flex h-full w-full flex-col items-center justify-center bg-[radial-gradient(circle_at_center,_rgba(214,173,79,0.14)_0%,_rgba(11,13,15,0.98)_72%)] p-6 text-center">
                  <Compass className="h-12 w-12 text-[#D6AD4F]/70" />
                  <p className="mt-3 font-serif text-base font-bold text-[#F4D799]">
                    {pin.title}
                  </p>
                  <p className="mt-1 max-w-md text-xs text-[#A8B0BA]">
                    ยังไม่มีไฟล์ภาพฉากย่อยที่{' '}
                    <code className="rounded bg-[#1A1F26] px-1.5 py-0.5 text-[#FDE68A]">
                      public{pin.stageImage}
                    </code>
                    <br />
                    วางภาพฉากในโฟลเดอร์ดังกล่าวเพื่อแสดงผลแผนที่ความละเอียดสูง
                  </p>
                </div>
              )}

              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0B0D0F]/80 via-transparent to-transparent" />

              {/* Interactive Sub-Markers (Pin 02) */}
              {pin.subMarkers && pin.subMarkers.length > 0 && (
                <div className="absolute inset-0">
                  {pin.subMarkers.map((sub, idx) => {
                    const isSelected = selectedSubMarker?.id === sub.id;
                    return (
                      <button
                        key={sub.id}
                        type="button"
                        onClick={() => setSelectedSubMarker(sub)}
                        style={{
                          left: `${sub.xPercent}%`,
                          top: `${sub.yPercent}%`,
                        }}
                        className="group absolute flex min-h-[44px] min-w-[44px] -translate-x-1/2 -translate-y-1/2 items-center justify-center focus-visible:outline-none cursor-pointer"
                        aria-label={sub.label}
                      >
                        <span
                          className={`flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-bold shadow-lg transition-transform ${
                            isSelected
                              ? 'scale-105 border-[#FEF08A] bg-[#962D2D] text-[#FFFBEB]'
                              : 'border-[#D6AD4F]/80 bg-[#0B0D0F]/90 text-[#F6E3B4] hover:scale-105 hover:border-[#FEF08A]'
                          }`}
                        >
                          <MapPin className="h-3.5 w-3.5 shrink-0 text-[#D6AD4F]" />
                          <span className="whitespace-nowrap">
                            {idx + 1}. {sub.label}
                          </span>
                        </span>
                      </button>
                    );
                  })}
                </div>
              )}

              <div className="pointer-events-none absolute bottom-3 left-3 right-3 flex items-end justify-between gap-2">
                <span className="rounded-md border border-[#D6AD4F]/35 bg-[#0B0D0F]/85 px-2.5 py-1 text-xs text-[#E5DEC9]">
                  {pin.shortLore}
                </span>
              </div>
            </div>

            {selectedSubMarker && (
              <div className="rounded-xl border border-[#D6AD4F]/40 bg-[#14181E] p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <MapPin className="h-4 w-4 text-[#D6AD4F]" />
                    <h3 className="font-serif text-sm font-bold text-[#F6E3B4]">
                      {selectedSubMarker.label}
                    </h3>
                  </div>
                  <span className="rounded-full border border-[#D6AD4F]/35 bg-[#D6AD4F]/15 px-2.5 py-0.5 text-xs font-medium text-[#FDE68A]">
                    {selectedSubMarker.role}
                  </span>
                </div>
                <p className="mt-2 text-sm leading-relaxed text-[#CBD2DA]">
                  {selectedSubMarker.description}
                </p>
              </div>
            )}

            {pin.anomalyNote && (
              <div className="flex items-start gap-3 rounded-xl border border-[#C084FC]/45 bg-[#55266E]/25 p-4 text-sm text-[#E9D5FF]">
                <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-[#D8B4FE]" />
                <div>
                  <div className="font-bold text-[#F3E8FF]">ความผิดปกติของรอยแยกมิติ</div>
                  <p className="mt-0.5 text-xs leading-relaxed text-[#E9D5FF]/90">
                    {pin.anomalyNote}
                  </p>
                </div>
              </div>
            )}

            <div className="grid gap-4 md:grid-cols-3">
              <div className="rounded-xl border border-white/10 bg-[#12151A] p-4 md:col-span-1">
                <h3 className="text-xs font-bold uppercase tracking-wider text-[#D6AD4F]">
                  ข้อมูลภูมิประเทศ &amp; ตำนาน
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#D5DCE4]">
                  {pin.fullDescription}
                </p>
              </div>

              <div className="rounded-xl border border-[#962D2D]/35 bg-[#12151A] p-4">
                <h3 className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#FCA5A5]">
                  <Swords className="h-4 w-4 text-[#962D2D]" />
                  ศัตรู &amp; ภัยคุกคาม
                </h3>
                <ul className="mt-2 space-y-1.5 text-sm text-[#E2E8F0]">
                  {pin.enemies.map((enemy) => (
                    <li key={enemy} className="flex items-center gap-2">
                      <span className="h-1.5 w-1.5 rounded-full bg-[#962D2D]" />
                      <span>{enemy}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="rounded-xl border border-[#D6AD4F]/25 bg-[#12151A] p-4">
                <h3 className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#FDE68A]">
                  <Sparkles className="h-4 w-4 text-[#D6AD4F]" />
                  ทรัพยากร &amp; สิ่งน่าสนใจ
                </h3>
                <ul className="mt-2 space-y-1.5 text-sm text-[#E2E8F0]">
                  {pin.resources.map((res) => (
                    <li key={res} className="flex items-center gap-2">
                      <span className="h-1.5 w-1.5 rounded-full bg-[#D6AD4F]" />
                      <span>{res}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>

          {/* Footer CTA */}
          <footer className="flex flex-wrap items-center justify-between gap-3 border-t border-[#D6AD4F]/25 bg-[#111418] px-4 py-3 sm:px-6">
            <div className="text-xs text-[#94A3B8]">
              พิกัดบนแผนที่โลก:{' '}
              <span className="font-mono text-[#E2E8F0]">
                ({pin.xPercent.toFixed(1)}%, {pin.yPercent.toFixed(1)}%)
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => dialogRef.current?.close()}
                className="inline-flex min-h-[44px] items-center justify-center rounded-xl border border-white/15 bg-[#181C22] px-4 text-sm font-semibold text-[#E2E8F0] transition hover:bg-[#232932] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D6AD4F] cursor-pointer"
              >
                ปิด
              </button>
              <button
                type="button"
                onClick={() => {
                  const target = pin;
                  dialogRef.current?.close();
                  onEnterStage(target);
                }}
                className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-[#D6AD4F] bg-gradient-to-r from-[#962D2D] to-[#7A2020] px-5 text-sm font-bold text-[#FFFBEB] shadow-lg transition hover:brightness-110 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D6AD4F] cursor-pointer"
              >
                <Play className="h-4 w-4 fill-current" />
                <span>เข้าสู่ฉากนี้ (Enter Stage)</span>
              </button>
            </div>
          </footer>
        </div>
      )}
    </dialog>
  );
};
