"use client";
import { useState } from "react";
import { Pencil, Plus, Power, RotateCcw, Search } from "lucide-react";
import { Avatar, BadgeStatus } from "@/components/ui/Badges";
import ModalNovoFuncionario from "./ModalNovoFuncionario";
import ModalEditarFuncionario from "./ModalEditarFuncionario";
import ModalStatusFuncionario from "./ModalStatusFuncionario";
export default function FuncionariosTable({ funcionarios, meuId }) {
  const [modal, setModal] = useState(null);
  const [busca, setBusca] = useState("");
  const [status, setStatus] = useState("");

  const termo = busca.toLowerCase().trim();

  const lista = funcionarios.filter(
    (p) => (!status || p.status === status) && (!termo || [p.nome, p.email, p.cargo].some((v) => v.toLowerCase().includes(termo)))
  );

  return (
    <>
      <div className="cabecalho-pagina">
        <div>
          <h1 className="titulo">Funcionários</h1>
          <p className="subtitulo">Gerencie os acessos e os dados da equipe.</p>
        </div>
        <button className="btn btn-primario" onClick={() => setModal({ tipo: "novo" })}>
          <Plus size={16} /> Novo funcionário
        </button>
      </div>

      <div className="card">
        <div className="barra-filtros">
          <div className="campo-busca">
            <Search size={16} />
            {}
            <input className="input" value={busca} onChange={(e) => setBusca(e.target.value)} placeholder="Buscar por nome, cargo ou e-mail..." />
          </div>
          <select className="input" value={status} onChange={(e) => setStatus(e.target.value)} aria-label="Filtrar por status">
            <option value="">Todos os status</option>
            <option value="ativo">Ativos</option>
            <option value="inativo">Inativos</option>
          </select>
        </div>

        <div className="tabela-wrap">
          <table style={{ minWidth: 800 }}>
            <thead>
              <tr>
                {["Funcionário", "Cargo", "E-mail", "Nível", "Status", "Ações"].map((t) => <th key={t}>{t}</th>)}
              </tr>
            </thead>
            <tbody>
              {lista.length === 0 && (
                <tr><td colSpan={6} className="vazio">Nenhum funcionário encontrado.</td></tr>
              )}
              {lista.map((p) => {
                const euMesmo = p.id === meuId;
                return (
                  <tr key={p.id}>
                    <td>
                      <div className="celula-cliente">
                        <Avatar nome={p.nome} />
                        <span>{p.nome}{euMesmo && <small style={{ color: "#94a3b8", fontWeight: 400 }}> (você)</small>}</span>
                      </div>
                    </td>
                    <td>{p.cargo}</td>
                    <td>{p.email}</td>
                    <td><span className={p.role === "admin" ? "tag tag-admin" : "tag tag-func"}>{p.role === "admin" ? "Administrador" : "Funcionário"}</span></td>
                    <td><BadgeStatus status={p.status} /></td>
                    <td>
                      <div className="acoes">
                        <button className="btn btn-icone" aria-label="Editar" onClick={() => setModal({ tipo: "editar", p })}>
                          <Pencil size={16} />
                        </button>
                        {}
                        <button
                          className="btn btn-icone"
                          disabled={euMesmo}
                          title={euMesmo ? "Você não pode desativar a si mesmo" : p.status === "ativo" ? "Desativar" : "Reativar"}
                          aria-label={p.status === "ativo" ? "Desativar" : "Reativar"}
                          onClick={() => setModal({ tipo: "status", p })}
                        >
                          {p.status === "ativo" ? <Power size={16} /> : <RotateCcw size={16} />}
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        <div className="rodape-tabela"><span>Mostrando {lista.length} de {funcionarios.length} funcionários</span></div>
      </div>

      {modal?.tipo === "novo" && <ModalNovoFuncionario onClose={() => setModal(null)} />}
      {modal?.tipo === "editar" && <ModalEditarFuncionario funcionario={modal.p} ehEuMesmo={modal.p.id === meuId} onClose={() => setModal(null)} />}
      {modal?.tipo === "status" && <ModalStatusFuncionario funcionario={modal.p} onClose={() => setModal(null)} />}
    </>
  );
}
