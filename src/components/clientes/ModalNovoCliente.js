"use client";

import { useState } from "react";
import { Building2, Search, User } from "lucide-react";
import Modal from "@/components/ui/Modal";
import { Campo, MensagemErro, RodapeBotoes } from "@/components/ui/Campo";
import { consultarCnpj, criarCliente } from "@/actions/cliente-actions";
import { mascararCNPJ, mascararCPF, mascararTelefone } from "@/lib/utils";

export default function ModalNovoCliente({ onClose }) {
    const [tipo, setTipo] = useState("PF");

    const [f, setF] = useState({ nome: "", documento: "", email: "", telefone: "", instagram: "", endereco: "" });
    const [erro, setErro] = useState(null);
    const [pendente, setPendente] = useState(false);
    const [buscando, setBuscando] = useState(false);

    const pf = tipo === "PF";

    function set(campo, valor) {
        setF((a) => ({ ...a, [campo]: valor }));
    }

    function trocarTipo(novoTipo) {
        setTipo(novoTipo);
        set("documento", "");
    }

    async function buscarCnpj() {
        setErro(null);
        setBuscando(true);
        const r = await consultarCnpj(f.documento);
        setBuscando(false);
        if (r.erro) setErro(r.erro);
        else set("nome", r.nome);
    }

    async function handleAction(formData) {
        setErro(null);
        setPendente(true);
        const r = await criarCliente(formData);
        setPendente(false);
        if (r.ok) onClose();
        else setErro(r.erro);
    }

    return (
        <Modal titulo="Novo cliente" descricao="Preencha os dados para adicionar um cliente." onClose={onClose}>
            <form action={handleAction} className="pilha">
                { }
                <input type="hidden" name="tipo_pessoa" value={tipo} />

                <div>
                    <p className="campo-rotulo">Tipo de cliente</p>
                    <div className="tipo-opcoes">
                        { }
                        <button type="button" className={pf ? "tipo-opcao ativa" : "tipo-opcao"} onClick={() => trocarTipo("PF")}>
                            <span style={{ display: "flex", gap: 10 }}><User size={20} /> Pessoa física</span>
                            <small>CPF</small>
                        </button>
                        <button type="button" className={!pf ? "tipo-opcao ativa" : "tipo-opcao"} onClick={() => trocarTipo("PJ")}>
                            <span style={{ display: "flex", gap: 10 }}><Building2 size={20} /> Pessoa jurídica</span>
                            <small>CNPJ</small>
                        </button>
                    </div>
                </div>

                <div className="grade-2">
                    <Campo label={pf ? "Nome completo" : "Razão social"} obrigatorio>
                        <input
                            className="input"
                            name="nome"
                            required
                            value={f.nome}
                            onChange={(e) => set("nome", e.target.value)}
                            placeholder={pf ? "Digite o nome completo" : "Digite a razão social"}
                        />
                    </Campo>

                    <Campo label={pf ? "CPF" : "CNPJ"} obrigatorio>
                        <div className="linha-doc">
                            <input
                                className="input"
                                name="documento"
                                required
                                inputMode="numeric"
                                value={f.documento}

                                onChange={(e) => set("documento", pf ? mascararCPF(e.target.value) : mascararCNPJ(e.target.value))}
                                placeholder={pf ? "000.000.000-00" : "00.000.000/0000-00"}
                            />
                            { }
                            {!pf && (
                                <button type="button" className="btn" onClick={buscarCnpj} disabled={buscando} title="Preencher razão social pelo CNPJ">
                                    <Search size={16} /> {buscando ? "..." : "Buscar"}
                                </button>
                            )}
                        </div>
                    </Campo>

                    <Campo label="E-mail" obrigatorio>
                        <input className="input" type="email" name="email" required value={f.email} onChange={(e) => set("email", e.target.value)} placeholder="contato@cliente.com" />
                    </Campo>

                    <Campo label="Telefone" obrigatorio>
                        <input className="input" name="telefone" required inputMode="tel" value={f.telefone} onChange={(e) => set("telefone", mascararTelefone(e.target.value))} placeholder="(00) 00000-0000" />
                    </Campo>

                    <Campo label="Usuário do Instagram" obrigatorio>
                        <input className="input" name="instagram" required value={f.instagram} onChange={(e) => set("instagram", e.target.value)} placeholder="@nomedoperfil" />
                    </Campo>
                </div>

                <Campo label="Endereço completo" obrigatorio>
                    <input className="input" name="endereco" required value={f.endereco} onChange={(e) => set("endereco", e.target.value)} placeholder="Rua, número, bairro, cidade e estado" />
                </Campo>

                <MensagemErro texto={erro} />
                <RodapeBotoes onCancelar={onClose} carregando={pendente} textoPrincipal="Cadastrar cliente" />
            </form>
        </Modal>
    );
}
