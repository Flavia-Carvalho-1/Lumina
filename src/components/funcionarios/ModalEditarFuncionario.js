"use client";
import { useState } from "react";
import Modal from "@/components/ui/Modal";
import { Campo, MensagemErro, RodapeBotoes } from "@/components/ui/Campo";
import { editarFuncionario } from "@/actions/funcionario-actions";
export default function ModalEditarFuncionario({ funcionario: p, ehEuMesmo, onClose }) {
  const [f, setF] = useState({ nome: p.nome, cargo: p.cargo, role: p.role });
  const [erro, setErro] = useState(null);
  const [pendente, setPendente] = useState(false);

  async function handleAction(formData) {
    setErro(null);
    setPendente(true);
    const r = await editarFuncionario(formData);
    setPendente(false);
    if (r.ok) onClose();
    else setErro(r.erro);
  }

  return (
    <Modal titulo="Editar funcionário" descricao={ehEuMesmo ? "Você está editando o seu próprio cadastro." : "Atualize os dados cadastrais."} onClose={onClose}>
      <form action={handleAction} className="pilha">
        <input type="hidden" name="id" value={p.id} />
        <div className="grade-2">
          <Campo label="Nome completo" obrigatorio>
            <input className="input" name="nome" required value={f.nome} onChange={(e) => setF({ ...f, nome: e.target.value })} />
          </Campo>
          <Campo label="E-mail" dica="Não pode ser alterado">
            <input className="input" disabled value={p.email} />
          </Campo>
          <Campo label="Cargo" obrigatorio>
            <input className="input" name="cargo" required value={f.cargo} onChange={(e) => setF({ ...f, cargo: e.target.value })} />
          </Campo>
          <Campo label="Nível de acesso" obrigatorio dica={ehEuMesmo ? "Bloqueado para você" : undefined}>
            <select className="input" name="role" disabled={ehEuMesmo} value={f.role} onChange={(e) => setF({ ...f, role: e.target.value })}>
              <option value="funcionario">Funcionário</option>
              <option value="admin">Administrador</option>
            </select>
          </Campo>
        </div>
        <MensagemErro texto={erro} />
        <RodapeBotoes onCancelar={onClose} carregando={pendente} textoPrincipal="Salvar alterações" />
      </form>
    </Modal>
  );
}
