import { Navbar } from "@/components/Navbar";
import { ControlHubClient } from "@/components/ControlHubClient";
import { getHubData } from "@/lib/data";

export default async function ControlHubPage() {
  const data = await getHubData();

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <ControlHubClient rules={data.rules} gameProjects={data.gameProjects} />
    </div>
  );
}
