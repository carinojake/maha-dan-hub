import { Navbar } from "@/components/Navbar";
import { InteractiveWorldMapClient } from "@/components/InteractiveWorldMapClient";
import { readMapManifest } from "@/lib/maps";

export const dynamic = "force-dynamic";

export default function MapsPage() {
  const maps = readMapManifest();

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <main className="flex-1">
        <InteractiveWorldMapClient initialMaps={maps} />
      </main>
      <footer className="mt-auto border-t border-white/10 py-6 text-center text-xs text-zinc-500">
        《มหาแดนพันภพ: ผนึกกระบี่สะบั้นสวรรค์》 Master Hub · คลังแผนที่
      </footer>
    </div>
  );
}
