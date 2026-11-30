import { iniciais } from "@/lib/utils";

export function BadgeStatus({ status }) {
  const ativo = status === "ativo";
  return <span className={ativo ? "status status-ativo" : "status status-inativo"}>{ativo ? "Ativo" : "Inativo"}</span>;
}

export function Avatar({ nome, grande }) {
  return <span className={grande ? "avatar grande" : "avatar"}>{iniciais(nome)}</span>;
}

export function MensagemErro({ texto }) {
  if (!texto) return null;
  return (
    <p role="alert" className="erro">
      {texto}
    </p>
  );
}

