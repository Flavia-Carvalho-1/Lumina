import { redirect } from "next/navigation";
import { getSessionProfile } from "@/lib/auth";
import PerfilForm from "@/components/PerfilForm";

export default async function PerfilPage() {
  const sessao = await getSessionProfile(); 
  if (!sessao) redirect("/login");

  return (
    <>
      <div className="cabecalho-pagina">
        <div>
          <h1 className="titulo">Meu perfil</h1>
          <p className="subtitulo">Atualize seus dados de contato e sua senha.</p>
        </div>
      </div>
      <PerfilForm profile={sessao.profile} />
    </>
  );
}