"use client";

import { useEffect, useState } from "react";
import { X, ZoomIn, Maximize2, Sparkles, Play } from "lucide-react";

export function isVideoUrl(url: string): boolean {
  return /\.(mp4|webm|mov)(\?.*)?$/i.test(url);
}

export function ZoomableMedia({
  src,
  alt,
  className = "",
  wrapperClassName = "",
  pixelated = false,
  caption,
}: {
  src: string;
  alt: string;
  className?: string;
  wrapperClassName?: string;
  pixelated?: boolean;
  caption?: string;
}) {
  const [open, setOpen] = useState(false);
  const [zoom, setZoom] = useState<"fit" | "1x" | "2x">("fit");
  const [isPixel, setIsPixel] = useState(pixelated);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  if (!src) return null;
  const video = isVideoUrl(src);

  return (
    <>
      <div
        role="button"
        tabIndex={0}
        onClick={(e) => {
          e.stopPropagation();
          setZoom("fit");
          setIsPixel(pixelated);
          setOpen(true);
        }}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            e.stopPropagation();
            setOpen(true);
          }
        }}
        className={`group/zoom relative cursor-zoom-in overflow-hidden ${wrapperClassName}`}
        title="คลิกเพื่อขยายใหญ่"
      >
        {video ? (
          <div className="relative h-full w-full flex items-center justify-center bg-black">
            <video
              src={src}
              muted
              loop
              playsInline
              className={`${className} transition duration-300 group-hover/zoom:scale-105`}
            />
            <span className="absolute inset-0 flex items-center justify-center bg-black/30">
              <Play className="h-5 w-5 text-[#D4AF37] fill-[#D4AF37]" />
            </span>
          </div>
        ) : (
          <img
            src={src}
            alt={alt}
            className={`${className} ${isPixel ? "pixelated" : ""} transition duration-300 group-hover/zoom:scale-105`}
          />
        )}
        <span className="pointer-events-none absolute bottom-1.5 right-1.5 rounded-md bg-black/75 p-1 text-zinc-200 opacity-0 transition group-hover/zoom:opacity-100">
          <ZoomIn className="h-3.5 w-3.5" />
        </span>
      </div>

      {open && (
        <div
          className="fixed inset-0 z-[100] flex flex-col bg-black/90 p-4 backdrop-blur-md"
          onClick={(e) => {
            e.stopPropagation();
            setOpen(false);
          }}
        >
          {/* Top Toolbar */}
          <div
            className="mx-auto flex w-full max-w-5xl items-center justify-between gap-3 rounded-xl border border-white/10 bg-[#141419]/95 px-4 py-2.5"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="truncate text-sm font-medium text-white">
              {caption || alt}
            </div>

            <div className="flex items-center gap-2 shrink-0">
              {!video && (
                <>
                  {(["fit", "1x", "2x"] as const).map((z) => (
                    <button
                      key={z}
                      type="button"
                      onClick={() => setZoom(z)}
                      className={`rounded-lg px-2.5 py-1 font-mono text-xs border transition ${
                        zoom === z
                          ? "border-[#962D2D] bg-[#962D2D]/35 text-white"
                          : "border-white/10 bg-black/40 text-zinc-400 hover:text-white"
                      }`}
                    >
                      {z === "fit" ? "พอดีจอ" : z}
                    </button>
                  ))}
                  <button
                    type="button"
                    onClick={() => setIsPixel((v) => !v)}
                    className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 font-mono text-xs border transition ${
                      isPixel
                        ? "border-[#D4AF37]/60 bg-[#D4AF37]/15 text-[#D4AF37]"
                        : "border-white/10 bg-black/40 text-zinc-400 hover:text-white"
                    }`}
                  >
                    <Sparkles className="h-3 w-3" />
                    {isPixel ? "Pixel" : "Smooth"}
                  </button>
                </>
              )}
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="rounded-lg border border-white/10 p-1.5 text-zinc-300 hover:bg-white/10 hover:text-white"
                aria-label="Close Lightbox"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* Media Canvas */}
          <div
            className="flex flex-1 items-center justify-center overflow-auto p-4"
            onClick={(e) => {
              e.stopPropagation();
              setOpen(false);
            }}
          >
            <div onClick={(e) => e.stopPropagation()} className="relative flex items-center justify-center">
              {video ? (
                <video
                  src={src}
                  controls
                  autoPlay
                  loop
                  playsInline
                  className="max-h-[80vh] max-w-[90vw] rounded-2xl border border-white/15 bg-black shadow-2xl"
                />
              ) : (
                <img
                  src={src}
                  alt={alt}
                  className={`rounded-xl border border-white/10 bg-[#0B0B0E] shadow-2xl ${
                    isPixel ? "pixelated" : ""
                  } ${
                    zoom === "fit"
                      ? "max-h-[80vh] max-w-[90vw] object-contain"
                      : zoom === "1x"
                      ? "h-auto w-auto max-w-none min-h-[256px]"
                      : "min-h-[480px] scale-150 transform-gpu"
                  }`}
                />
              )}
            </div>
          </div>

          <div className="text-center font-mono text-[11px] text-zinc-500 flex items-center justify-center gap-1.5">
            <Maximize2 className="h-3 w-3" />
            กด Esc หรือคลิกพื้นหลังเพื่อปิด
          </div>
        </div>
      )}
    </>
  );
}
