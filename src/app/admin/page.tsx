import { Navbar } from "@/components/Navbar";
import { AdminDashboardClient, AdminLoginForm } from "@/components/AdminDashboardClient";
import { isAdminAuthenticated } from "@/lib/auth";
import { getHubData } from "@/lib/data";

export default async function AdminPage() {
  const authed = await isAdminAuthenticated();
  if (!authed) {
    return (
      <div className="min-h-screen flex flex-col">
        <Navbar />
        <AdminLoginForm />
      </div>
    );
  }

  const data = await getHubData();

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <AdminDashboardClient
        characters={data.characters}
        equipments={data.equipments}
        rules={data.rules}
        gameProjects={data.gameProjects}
        conceptSheets={data.conceptSheets}
        monsters={data.monsters}
        auditLogs={data.auditLogs.map((l) => ({
          ...l,
          createdAt: l.createdAt.toISOString(),
        }))}
        dbConnected={data.dbConnected}
      />
    </div>
  );
}
