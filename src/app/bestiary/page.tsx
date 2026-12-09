import { Navbar } from "@/components/Navbar";
import { BestiaryClient } from "@/components/BestiaryClient";
import { getHubData } from "@/lib/data";

export default async function BestiaryPage() {
  const data = await getHubData();

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <BestiaryClient sheets={data.conceptSheets} monsters={data.monsters} />
    </div>
  );
}
