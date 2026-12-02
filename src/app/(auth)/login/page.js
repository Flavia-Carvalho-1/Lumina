"use client";

import { useState } from "react";
import Image from "next/image";
import { Lock, Mail } from "lucide-react";
import { login } from "@/actions/auth-actions";
export default function LoginPage() {

  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [erro, setErro] = useState(null);
  const [pendente, setPendente] = useState(false);

  async function handleAction(formData) {
    setErro(null);
    setPendente(true);
    const resultado = await login(formData);
    if (resultado && !resultado.ok) {
      setErro(resultado.erro);
      setPendente(false);
    }
  }

  return (
    <main className="login-pagina">
      {}
      <form action={handleAction} className="login-card">
        <div className="login-marca">
          {}
          <Image src="/logo.svg" alt="Lumina" width={44} height={44} unoptimized priority />
          <div>
            <strong style={{ letterSpacing: 3 }}>LUMINA</strong>
            <p style={{ fontSize: 12, color: "#64748b" }}>Gestão digital</p>
          </div>
        </div>
        <h1>Entrar</h1>
        <p style={{ fontSize: 14, color: "#64748b", margin: "4px 0 24px" }}>
          Use o e-mail e a senha cadastrados pelo administrador.
        </p>

        <div className="pilha">
          <label className="campo">
            <span className="campo-rotulo">E-mail</span>
            {}
            <input
              className="input"
              type="email"
              name="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="voce@empresa.com"
            />
          </label>

          <label className="campo">
            <span className="campo-rotulo">Senha</span>
            <input
              className="input"
              type="password"
              name="senha"
              required
              value={senha}
              onChange={(e) => setSenha(e.target.value)}
              placeholder="Digite sua senha"
            />
          </label>

          {}
          {erro && <p role="alert" className="erro">{erro}</p>}

          <button className="btn btn-primario" style={{ justifyContent: "center" }} disabled={pendente}>
            {pendente ? "Entrando..." : "Entrar"}
          </button>
        </div>
      </form>
    </main>
  );
}
