import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { getSessionProfile } from "@/lib/auth";
import { formatarDocumento } from "@/lib/utils";
import { Avatar, BadgeStatus } from "@/components/ui/Badges";

export default async function ClienteDetalhePage({ params }) {
    const { id } = await params;
    const sessao = await getSessionProfile();
    if (!sessao) redirect("/login");

    const { data: c } = await sessao.supabase.from("clientes").select("*").eq("id", id).single();
    if (!c) notFound();

    return (
        <div className="detalhe-pagina">
            <Link href="/clientes" className="voltar">← Voltar para clientes</Link>

            <div className="resumo-cliente" style={{ marginTop: 16 }}>
                <Avatar nome={c.nome} grande />
                <div>
                    <h1 style={{ fontSize: 24 }}>{c.nome}</h1>
                    <p style={{ fontSize: 14, color: "#64748b" }}>{c.instagram}</p>
                </div>
                <BadgeStatus status={c.status} />
            </div>

            <div className="info-grade">
                <div className="info"><div><small>{c.tipo_pessoa === "PF" ? "CPF" : "CNPJ"}</small><strong>{formatarDocumento(c.documento, c.tipo_pessoa)}</strong></div></div>
                <div className="info"><div><small>E-mail</small><strong>{c.email}</strong></div></div>
                <div className="info"><div><small>Telefone</small><strong>{c.telefone}</strong></div></div>
                <div className="info"><div><small>Cadastrado em</small><strong>{new Date(c.created_at).toLocaleDateString("pt-BR")}</strong></div></div>
                <div className="info largo"><div><small>Endereço</small><strong>{c.endereco}</strong></div></div>
            </div>
        </div>
    );
}
