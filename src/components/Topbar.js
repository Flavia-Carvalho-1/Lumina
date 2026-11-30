import Image from "next/image";
import { Menu } from "lucide-react";
import { iniciais } from "@/lib/utils";
export default function Topbar({ nome, cargo, role, onAlternarMenu }) {
  const nivel = role === "admin" ? "Administrador" : "Funcionário";
  const primeiroNome = nome.split(" ")[0];

  return (
    <header className="topbar">
      <div className="topbar-esq">
        {}
        <button className="menu-btn" onClick={onAlternarMenu} aria-label="Abrir menu">
          <Menu size={20} />
        </button>
        <div className="logo">
          <Image src="/logo.svg" alt="Lumina" width={40} height={40} unoptimized priority />
          <div>
            <div className="logo-nome">LUMINA</div>
            <div className="logo-sub">GESTÃO DIGITAL</div>
          </div>
        </div>
      </div>

      <div className="topbar-dir">
        {}
        <div className="saudacao">
          <strong>Olá, {primeiroNome}</strong>
          <span>{cargo} · {nivel}</span>
        </div>
        <div className="avatar-topo">{iniciais(nome)}</div>
      </div>
    </header>
  );
}
