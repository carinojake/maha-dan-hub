import { Navbar } from "@/components/Navbar";
import { ActSliceClient } from "@/components/ActSliceClient";
import { getActSliceConfig } from "@/lib/actSliceConfig";

export function ActSlicePageShell({ actNumber }: { actNumber: number }) {
  const config = getActSliceConfig(actNumber);

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <main className="flex-1">
        <ActSliceClient actNumber={actNumber} />
      </main>
      <footer className="mt-auto border-t border-white/10 py-6 text-center text-xs text-zinc-500">
        《มหาแดนพันภพ: ผนึกกระบี่สะบั้นสวรรค์》 · Act {config.act}/10 Vertical Slice Mockup ({config.canonStatus})
      </footer>
    </div>
  );
}
