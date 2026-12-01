"use client";

import { useState } from "react";
import Topbar from "@/components/Topbar";
import Sidebar from "@/components/Sidebar";
export default function DashboardShell({ nome, cargo, role, children }) {
  const [menuAberto, setMenuAberto] = useState(false);

  return (
    <div>
      {}
      <Topbar nome={nome} cargo={cargo} role={role} onAlternarMenu={() => setMenuAberto(!menuAberto)} />
      <Sidebar role={role} aberta={menuAberto} onFechar={() => setMenuAberto(false)} />
      {}
      <main className="conteudo">{children}</main>
    </div>
  );
}
