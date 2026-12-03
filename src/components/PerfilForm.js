"use client"; 

import { useState } from "react";
import { Campo, MensagemErro } from "@/components/ui/Campo"; 
import { atualizarPerfil, alterarSenha } from "@/actions/perfil-actions";
import { mascararTelefone } from "@/lib/utils";

export default function PerfilForm({ profile }) {
  const [dados, setDados] = useState({
    nome: profile.nome,
    telefone: profile.telefone ?? "", 
    email: profile.email,
    senhaAtual: "",
  });
  const [erroDados, setErroDados] = useState(null);
  const [okDados, setOkDados] = useState(false); 
  const [pendenteDados, setPendenteDados] = useState(false);

  const [senhas, setSenhas] = useState({ atual: "", nova: "", confirmacao: "" });
  const [erroSenha, setErroSenha] = useState(null);
  const [okSenha, setOkSenha] = useState(false);
  const [pendenteSenha, setPendenteSenha] = useState(false);

  const emailMudou = dados.email.trim().toLowerCase() !== profile.email;

  function setDado(campo, valor) {
    setDados((a) => ({ ...a, [campo]: valor }));
  }
  function setSenha(campo, valor) {
    setSenhas((a) => ({ ...a, [campo]: valor }));
  }

  async function salvarDados(formData) {
    setErroDados(null);
    setOkDados(false);
    setPendenteDados(true);
    const r = await atualizarPerfil(formData);
    setPendenteDados(false);
    if (r.ok) {
      setOkDados(true);
      setDado("senhaAtual", ""); 
    } else {
      setErroDados(r.erro);
    }
  }

  async function salvarSenha(formData) {
    setErroSenha(null);
    setOkSenha(false);
    setPendenteSenha(true);
    const r = await alterarSenha(formData);
    setPendenteSenha(false);
    if (r.ok) {
      setOkSenha(true);
      setSenhas({ atual: "", nova: "", confirmacao: "" }); 
    } else {
      setErroSenha(r.erro);
    }
  }

  return (
    <div className="perfil-pagina">
      <section className="card card-corpo">
        <h2>Dados pessoais</h2>
        <form action={salvarDados} className="pilha" style={{ marginTop: 16 }}>
          <div className="grade-2">
            <Campo label="Nome completo" obrigatorio>
              <input className="input" name="nome" required value={dados.nome} onChange={(e) => setDado("nome", e.target.value)} />
            </Campo>

            <Campo label="Telefone">
              <input className="input" name="telefone" inputMode="tel" placeholder="(00) 00000-0000"
                value={dados.telefone} onChange={(e) => setDado("telefone", mascararTelefone(e.target.value))} />
            </Campo>

            <Campo label="E-mail (usado para entrar)" obrigatorio>
              <input className="input" type="email" name="email" required value={dados.email} onChange={(e) => setDado("email", e.target.value)} />
            </Campo>

            <Campo label="Cargo" dica="Definido pelo administrador">
              <input className="input" disabled value={profile.cargo} />
            </Campo>
          </div>

          {emailMudou && (
            <Campo label="Senha atual" obrigatorio dica="Necessária para trocar o e-mail">
              <input className="input" type="password" name="senhaAtual" autoComplete="current-password"
                value={dados.senhaAtual} onChange={(e) => setDado("senhaAtual", e.target.value)} />
            </Campo>
          )}

          <MensagemErro texto={erroDados} />
          {okDados && <p className="sucesso">Dados atualizados com sucesso.</p>}

          <div className="rodape-botoes">
            <button type="submit" className="btn btn-primario" disabled={pendenteDados}>
              {pendenteDados ? "Salvando..." : "Salvar dados"}
            </button>
          </div>
        </form>
      </section>

      <section className="card card-corpo">
        <h2>Alterar senha</h2>
        <form action={salvarSenha} className="pilha" style={{ marginTop: 16 }}>
          <Campo label="Senha atual" obrigatorio>
            <input className="input" type="password" name="atual" required autoComplete="current-password"
              value={senhas.atual} onChange={(e) => setSenha("atual", e.target.value)} />
          </Campo>
          <div className="grade-2">
            <Campo label="Nova senha" obrigatorio dica="Mínimo de 8 caracteres">
              <input className="input" type="password" name="nova" required minLength={8} autoComplete="new-password"
                value={senhas.nova} onChange={(e) => setSenha("nova", e.target.value)} />
            </Campo>
            <Campo label="Repita a nova senha" obrigatorio>
              <input className="input" type="password" name="confirmacao" required minLength={8} autoComplete="new-password"
                value={senhas.confirmacao} onChange={(e) => setSenha("confirmacao", e.target.value)} />
            </Campo>
          </div>

          <MensagemErro texto={erroSenha} />
          {okSenha && <p className="sucesso">Senha alterada com sucesso.</p>}

          <div className="rodape-botoes">
            <button type="submit" className="btn btn-primario" disabled={pendenteSenha}>
              {pendenteSenha ? "Salvando..." : "Alterar senha"}
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}