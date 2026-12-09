import { Navbar } from "@/components/Navbar";
import { CharacterLibraryClient } from "@/components/CharacterLibraryClient";

export default function CharacterLibraryPage() {
  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main className="flex flex-1 flex-col">
        <CharacterLibraryClient />
      </main>
    </div>
  );
}
