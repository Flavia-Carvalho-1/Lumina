"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { BarChart3, LogOut, UserCircle, UserCog, UserPlus } from "lucide-react";
import { logout } from "@/actions/auth-actions";
export default function Sidebar({ role, aberta, onFechar }) {
  const caminhoAtual = usePathname();

  const itens = [{ href: "/clientes", rotulo: "Clientes", Icone: UserPlus }];
  if (role === "admin") itens.push({ href: "/funcionarios", rotulo: "Funcionários", Icone: UserCog });
  itens.push({ href: "/perfil", rotulo: "Meu perfil", Icone: UserCircle });

  return (

    <aside className={aberta ? "sidebar aberta" : "sidebar"}>
      <nav className="sidebar-nav">
        {}
        {itens.map(({ href, rotulo, Icone }) => {
          const ativo = caminhoAtual.startsWith(href);
          return (
            <Link
              key={href}
              href={href}
              onClick={onFechar}
              className={ativo ? "nav-item ativo" : "nav-item"}
              aria-current={ativo ? "page" : undefined}
            >
              <Icone size={20} />
              {rotulo}
            </Link>
          );
        })}

        {}
        <div className="nav-item desabilitado">
          <BarChart3 size={20} /> Relatórios
          <span className="em-breve">EM BREVE</span>
        </div>
      </nav>

      {}
      <form action={logout} className="sidebar-rodape">
        <button>
          <LogOut size={20} /> Sair
        </button>
      </form>
    </aside>
  );
}
