"use client";
import { useState } from "react";
import Modal from "@/components/ui/Modal";
import { Campo, MensagemErro, RodapeBotoes } from "@/components/ui/Campo";
import { criarFuncionario } from "@/actions/funcionario-actions";
export default function ModalNovoFuncionario({ onClose }) {
  const [f, setF] = useState({ nome: "", email: "", cargo: "", role: "funcionario", senha: "" });
  const [erro, setErro] = useState(null);
  const [pendente, setPendente] = useState(false);

  function set(campo, valor) {
    setF((a) => ({ ...a, [campo]: valor }));
  }

  async function handleAction(formData) {
    setErro(null);
    setPendente(true);
    const r = await criarFuncionario(formData);
    setPendente(false);
    if (r.ok) onClose();
    else setErro(r.erro);
  }

  return (
    <Modal titulo="Novo funcionário" descricao="O acesso é criado na hora, com a senha provisória." onClose={onClose}>
      <form action={handleAction} className="pilha">
        <div className="grade-2">
          <Campo label="Nome completo" obrigatorio>
            <input className="input" name="nome" required value={f.nome} onChange={(e) => set("nome", e.target.value)} />
          </Campo>
          <Campo label="E-mail" obrigatorio>
            <input className="input" type="email" name="email" required value={f.email} onChange={(e) => set("email", e.target.value)} />
          </Campo>
          <Campo label="Cargo" obrigatorio>
            <input className="input" name="cargo" required value={f.cargo} onChange={(e) => set("cargo", e.target.value)} placeholder="Ex.: Atendimento" />
          </Campo>
          <Campo label="Nível de acesso" obrigatorio>
            <select className="input" name="role" value={f.role} onChange={(e) => set("role", e.target.value)}>
              <option value="funcionario">Funcionário</option>
              <option value="admin">Administrador</option>
            </select>
          </Campo>
          <Campo label="Senha provisória" obrigatorio dica="Mínimo de 8 caracteres">
            <input className="input" type="password" name="senha" required minLength={8} autoComplete="new-password" value={f.senha} onChange={(e) => set("senha", e.target.value)} />
          </Campo>
        </div>
        <MensagemErro texto={erro} />
        <RodapeBotoes onCancelar={onClose} carregando={pendente} textoPrincipal="Cadastrar funcionário" />
      </form>
    </Modal>
  );
}
