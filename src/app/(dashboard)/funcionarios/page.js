import { redirect } from "next/navigation";
import { getSessionProfile } from "@/lib/auth";
import FuncionariosTable from "@/components/funcionarios/FuncionariosTable";
export default async function FuncionariosPage() {
  const sessao = await getSessionProfile();
  if (!sessao) redirect("/login");

  if (sessao.profile.role !== "admin") redirect("/clientes");

  const { data } = await sessao.supabase.from("profiles").select("*").order("nome");

  return <FuncionariosTable funcionarios={data ?? []} meuId={sessao.user.id} />;
}
