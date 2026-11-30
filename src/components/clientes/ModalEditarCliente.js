"use client";

import { useState } from "react";
import { Lock } from "lucide-react";
import Modal from "@/components/ui/Modal";
import { Campo, MensagemErro, RodapeBotoes } from "@/components/ui/Campo";
import { editarCliente } from "@/actions/cliente-actions";
import { formatarDocumento, mascararTelefone } from "@/lib/utils";

export default function ModalEditarCliente({ cliente: c, onClose }) {

  const [f, setF] = useState({ nome: c.nome, email: c.email, telefone: c.telefone, instagram: c.instagram, endereco: c.endereco });
  const [erro, setErro] = useState(null);
  const [pendente, setPendente] = useState(false);
  const pf = c.tipo_pessoa === "PF";

  function set(campo, valor) {
    setF((a) => ({ ...a, [campo]: valor }));
  }

  async function handleAction(formData) {
    setErro(null);
    setPendente(true);
    const r = await editarCliente(formData);
    setPendente(false);
    if (r.ok) onClose();
    else setErro(r.erro);
  }

  return (
    <Modal titulo="Editar cliente" descricao="Atualize as informações permitidas deste cadastro." onClose={onClose}>
      <form action={handleAction} className="pilha">
        <input type="hidden" name="id" value={c.id} />

        <div className="aviso" style={{ display: "flex", gap: 12, alignItems: "center" }}>
          <Lock size={20} />
          <div>
            <strong>Informações protegidas</strong>
            <p>O {pf ? "CPF" : "CNPJ"} e o tipo de cliente não podem ser alterados.</p>
          </div>
        </div>

        <div className="grade-2">
          <Campo label={pf ? "Nome completo" : "Razão social"} obrigatorio>
            <input className="input" name="nome" required value={f.nome} onChange={(e) => set("nome", e.target.value)} />
          </Campo>
          {}
          <Campo label={pf ? "CPF" : "CNPJ"} obrigatorio dica="Este campo não pode ser alterado">
            <input className="input" disabled value={formatarDocumento(c.documento, c.tipo_pessoa)} />
          </Campo>
          <Campo label="E-mail" obrigatorio>
            <input className="input" type="email" name="email" required value={f.email} onChange={(e) => set("email", e.target.value)} />
          </Campo>
          <Campo label="Telefone" obrigatorio>
            <input className="input" name="telefone" required value={f.telefone} onChange={(e) => set("telefone", mascararTelefone(e.target.value))} />
          </Campo>
          <Campo label="Usuário do Instagram" obrigatorio>
            <input className="input" name="instagram" required value={f.instagram} onChange={(e) => set("instagram", e.target.value)} />
          </Campo>
          <Campo label="Tipo de pessoa" dica="Este campo não pode ser alterado">
            <input className="input" disabled value={pf ? "Pessoa física" : "Pessoa jurídica"} />
          </Campo>
        </div>

        <Campo label="Endereço completo" obrigatorio>
          <input className="input" name="endereco" required value={f.endereco} onChange={(e) => set("endereco", e.target.value)} />
        </Campo>

        <MensagemErro texto={erro} />
        <RodapeBotoes onCancelar={onClose} carregando={pendente} textoPrincipal="Salvar alterações" />
      </form>
    </Modal>
  );
}
