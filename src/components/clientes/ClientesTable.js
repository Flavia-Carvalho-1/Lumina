"use client";

import { useState } from "react";
import Form from "next/form";
import Link from "next/link";
import { Eye, Pencil, Plus, Power, RotateCcw, Search } from "lucide-react";
import { Avatar, BadgeStatus } from "@/components/ui/Badges";
import { formatarDocumento } from "@/lib/utils";
import ModalNovoCliente from "./ModalNovoCliente";
import ModalDetalhesCliente from "./ModalDetalhesCliente";
import ModalEditarCliente from "./ModalEditarCliente";
import ModalStatusCliente from "./ModalStatusCliente";

export default function ClientesTable({ clientes, total, pagina, porPagina, filtros }) {

    const [modal, setModal] = useState(null);

    const totalPaginas = Math.max(1, Math.ceil(total / porPagina));

    function linkDaPagina(numero) {
        const params = new URLSearchParams();
        if (filtros.q) params.set("q", filtros.q);
        if (filtros.tipo) params.set("tipo", filtros.tipo);
        if (filtros.status) params.set("status", filtros.status);
        params.set("page", String(numero));
        return `/clientes?${params.toString()}`;
    }

    return (
        <>
            <div className="cabecalho-pagina">
                <div>
                    <h1 className="titulo">Clientes</h1>
                    <p className="subtitulo">Consulte e mantenha os dados dos clientes da agência.</p>
                </div>
                { }
                <button className="btn btn-primario" onClick={() => setModal({ tipo: "novo" })}>
                    <Plus size={16} /> Novo cliente
                </button>
            </div>

            <div className="card">
                { }
                <Form action="/clientes" className="barra-filtros">
                    <div className="campo-busca">
                        <Search size={16} />
                        { }
                        <input className="input" name="q" defaultValue={filtros.q} placeholder="Buscar por nome, @, documento ou e-mail..." />
                    </div>
                    <select className="input" name="tipo" defaultValue={filtros.tipo} aria-label="Filtrar por tipo">
                        <option value="">Todos os tipos</option>
                        <option value="PF">Pessoa física</option>
                        <option value="PJ">Pessoa jurídica</option>
                    </select>
                    <select className="input" name="status" defaultValue={filtros.status} aria-label="Filtrar por status">
                        <option value="">Todos os status</option>
                        <option value="ativo">Ativos</option>
                        <option value="inativo">Inativos</option>
                    </select>
                    <button type="submit" className="btn btn-filtrar">Filtrar</button>
                </Form>

                <div className="tabela-wrap">
                    <table>
                        <thead>
                            <tr>
                                { }
                                {["Cliente", "Tipo", "CPF / CNPJ", "Instagram", "E-mail", "Contato", "Status", "Ações"].map((titulo) => (
                                    <th key={titulo}>{titulo}</th>
                                ))}
                            </tr>
                        </thead>
                        <tbody>
                            {clientes.length === 0 && (
                                <tr>
                                    <td colSpan={8} className="vazio">Nenhum cliente encontrado. Ajuste os filtros ou cadastre um novo cliente.</td>
                                </tr>
                            )}

                            { }
                            {clientes.map((c) => (
                                <tr key={c.id}>
                                    <td>
                                        <div className="celula-cliente">
                                            <Avatar nome={c.nome} />
                                            { }
                                            <Link href={`/clientes/${c.id}`}>{c.nome}</Link>
                                        </div>
                                    </td>
                                    <td>
                                        <span className={c.tipo_pessoa === "PF" ? "tag tag-pf" : "tag tag-pj"}>{c.tipo_pessoa === "PF" ? "CPF" : "CNPJ"}</span>
                                    </td>
                                    <td>{formatarDocumento(c.documento, c.tipo_pessoa)}</td>
                                    <td style={{ color: "#d62a6d" }}>{c.instagram}</td>
                                    <td>{c.email}</td>
                                    <td>{c.telefone}</td>
                                    <td><BadgeStatus status={c.status} /></td>
                                    <td>
                                        <div className="acoes">
                                            <button className="btn btn-icone" aria-label="Ver detalhes" onClick={() => setModal({ tipo: "detalhes", cliente: c })}>
                                                <Eye size={16} />
                                            </button>
                                            <button className="btn btn-icone" aria-label="Editar" onClick={() => setModal({ tipo: "editar", cliente: c })}>
                                                <Pencil size={16} />
                                            </button>
                                            { }
                                            <button
                                                className="btn btn-icone"
                                                aria-label={c.status === "ativo" ? "Desativar" : "Reativar"}
                                                title={c.status === "ativo" ? "Desativar" : "Reativar"}
                                                onClick={() => setModal({ tipo: "status", cliente: c })}
                                            >
                                                {c.status === "ativo" ? <Power size={16} /> : <RotateCcw size={16} />}
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>

                <div className="rodape-tabela">
                    <span>Mostrando {clientes.length} de {total} clientes</span>
                    <div className="paginacao">
                        { }
                        <Link href={linkDaPagina(pagina - 1)} className={pagina <= 1 ? "pag-botao desligado" : "pag-botao"}>Anterior</Link>
                        <span className="pag-atual">{pagina}/{totalPaginas}</span>
                        <Link href={linkDaPagina(pagina + 1)} className={pagina >= totalPaginas ? "pag-botao desligado" : "pag-botao"}>Próxima</Link>
                    </div>
                </div>
            </div>

            { }
            {modal?.tipo === "novo" && <ModalNovoCliente onClose={() => setModal(null)} />}
            {modal?.tipo === "detalhes" && (
                <ModalDetalhesCliente cliente={modal.cliente} onClose={() => setModal(null)} onEditar={() => setModal({ tipo: "editar", cliente: modal.cliente })} />
            )}
            {modal?.tipo === "editar" && <ModalEditarCliente cliente={modal.cliente} onClose={() => setModal(null)} />}
            {modal?.tipo === "status" && <ModalStatusCliente cliente={modal.cliente} onClose={() => setModal(null)} />}
        </>
    );
}
