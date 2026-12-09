import { Navbar } from "@/components/Navbar";
import { ArsenalClient } from "@/components/ArsenalClient";
import { getHubData } from "@/lib/data";

export default async function ArsenalPage() {
  const data = await getHubData();

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <ArsenalClient equipments={data.equipments} characters={data.characters} />
    </div>
  );
}
