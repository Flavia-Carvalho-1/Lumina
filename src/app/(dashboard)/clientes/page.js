import { redirect } from "next/navigation";
import { getSessionProfile } from "@/lib/auth";
import { apenasDigitos } from "@/lib/utils";
import ClientesTable from "@/components/clientes/ClientesTable";

const POR_PAGINA = 10;

export default async function ClientesPage({ searchParams }) {
    const sp = await searchParams;
    const sessao = await getSessionProfile();
    if (!sessao) redirect("/login");

    const pagina = Math.max(1, Number(sp.page) || 1);
    const de = (pagina - 1) * POR_PAGINA;

    let consulta = sessao.supabase
        .from("clientes")
        .select("*", { count: "exact" })
        .order("created_at", { ascending: false })
        .range(de, de + POR_PAGINA - 1);

    if (sp.tipo === "PF" || sp.tipo === "PJ") consulta = consulta.eq("tipo_pessoa", sp.tipo);
    if (sp.status === "ativo" || sp.status === "inativo") consulta = consulta.eq("status", sp.status);

    if (sp.q) {
        const termo = sp.q.replace(/[,()%*]/g, " ").trim();
        const digitos = apenasDigitos(termo);

        const filtros = [`nome.ilike.%${termo}%`, `email.ilike.%${termo}%`, `instagram.ilike.%${termo}%`];
        if (digitos) filtros.push(`documento.ilike.%${digitos}%`);
        consulta = consulta.or(filtros.join(","));
    }

    const { data, count } = await consulta;

    return (
        <ClientesTable
            clientes={data ?? []}
            total={count ?? 0}
            pagina={pagina}
            porPagina={POR_PAGINA}
            filtros={{ q: sp.q ?? "", tipo: sp.tipo ?? "", status: sp.status ?? "" }}
        />
    );
}
