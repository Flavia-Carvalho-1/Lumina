"use client";
import { useState } from "react";
import { Lock, Power, RotateCcw } from "lucide-react";
import { Campo, MensagemErro, RodapeBotoes } from "./Campo";
export default function FormStatus({ id, nome, ativo, entidade, acao, onClose }) {
  const [justificativa, setJustificativa] = useState("");
  const [senha, setSenha] = useState("");
  const [erro, setErro] = useState(null);
  const [pendente, setPendente] = useState(false);

  const verbo = ativo ? "desativar" : "reativar";
  const Icone = ativo ? Power : RotateCcw;

  async function handleAction(formData) {
    setErro(null);
    setPendente(true);
    const resultado = await acao(formData);
    setPendente(false);
    if (resultado.ok) onClose();
    else setErro(resultado.erro);
  }

  return (
    <form action={handleAction} className="pilha">
      {}
      <input type="hidden" name="id" value={id} />

      <div className="status-topo">
        <div className={ativo ? "icone-status desativar" : "icone-status reativar"}>
          <Icone size={24} />
        </div>
        <div>
          <strong>Você vai {verbo} {nome}</strong>
          <p style={{ fontSize: 12, color: "#64748b" }}>
            {ativo ? `O ${entidade} deixa de aparecer como ativo, mas o histórico é mantido.` : `O ${entidade} volta a ficar ativo.`}
          </p>
        </div>
      </div>

      <p className="aviso">Para sua segurança, informe o motivo e confirme com sua senha de acesso.</p>

      <Campo label={`Justificativa para ${verbo}`} obrigatorio>
        <textarea
          className="input"
          name="justificativa"
          required
          rows={4}
          value={justificativa}
          onChange={(e) => setJustificativa(e.target.value)}
          placeholder={`Descreva por que este ${entidade} será ${ativo ? "desativado" : "reativado"}...`}
        />
      </Campo>

      <Campo label="Senha de confirmação" obrigatorio>
        <div style={{ position: "relative" }}>
          <Lock size={16} style={{ position: "absolute", left: 14, top: 14, color: "#94a3b8" }} />
          <input
            className="input"
            style={{ paddingLeft: 42 }}
            type="password"
            name="senha"
            required
            autoComplete="current-password"
            value={senha}
            onChange={(e) => setSenha(e.target.value)}
            placeholder="Digite sua senha"
          />
        </div>
      </Campo>

      <MensagemErro texto={erro} />
      <RodapeBotoes
        onCancelar={onClose}
        carregando={pendente}
        perigo={ativo}
        textoPrincipal={ativo ? "Confirmar desativação" : "Confirmar reativação"}
      />
    </form>
  );
}
