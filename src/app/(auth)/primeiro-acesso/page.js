"use client"; 

import { useState } from "react";
import { definirSenhaInicial } from "@/actions/perfil-actions"; 
import { logout } from "@/actions/auth-actions"; 

export default function PrimeiroAcessoPage() {
  const [nova, setNova] = useState(""); 
  const [confirmacao, setConfirmacao] = useState(""); 
  const [erro, setErro] = useState(null); 
  const [pendente, setPendente] = useState(false);

  async function handleAction(formData) {
    setErro(null);
    setPendente(true);
    const resultado = await definirSenhaInicial(formData); 
    if (resultado && !resultado.ok) {
      setErro(resultado.erro);
      setPendente(false);
    }
  }

  return (
    <main className="login-pagina">
      <div className="login-card">
        <h1>Crie sua senha</h1>
        <p style={{ fontSize: 14, color: "#64748b", margin: "4px 0 24px" }}>
          Este é o seu primeiro acesso. Troque a senha temporária por uma que só você conheça.
        </p>

        <form action={handleAction} className="pilha">
          <label className="campo">
            <span className="campo-rotulo">Nova senha <span className="dica">Mínimo de 8 caracteres</span></span>
            <input className="input" type="password" name="nova" required minLength={8} autoComplete="new-password"
              value={nova} onChange={(e) => setNova(e.target.value)} />
          </label>

          <label className="campo">
            <span className="campo-rotulo">Repita a nova senha</span>
            <input className="input" type="password" name="confirmacao" required minLength={8} autoComplete="new-password"
              value={confirmacao} onChange={(e) => setConfirmacao(e.target.value)} />
          </label>

          {erro && <p role="alert" className="erro">{erro}</p>}

          <button className="btn btn-primario" style={{ justifyContent: "center" }} disabled={pendente}>
            {pendente ? "Salvando..." : "Salvar nova senha"}
          </button>
        </form>

        {}
        <form action={logout} style={{ marginTop: 12 }}>
          <button className="btn" style={{ width: "100%", justifyContent: "center" }}>Sair</button>
        </form>
      </div>
    </main>
  );
}