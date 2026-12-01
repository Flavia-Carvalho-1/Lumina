import { redirect } from "next/navigation";
import { getSessionProfile } from "@/lib/auth";
import DashboardShell from "@/components/DashboardShell";
export default async function DashboardLayout({ children }) {
  const sessao = await getSessionProfile();
  if (!sessao) redirect("/login");
  const { profile } = sessao;

  return (

    <DashboardShell nome={profile.nome} cargo={profile.cargo} role={profile.role}>
      {children}
    </DashboardShell>
  );
}
