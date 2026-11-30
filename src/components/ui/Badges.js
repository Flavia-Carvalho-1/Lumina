export function BadgeStatus({ status }) {
  const ativo = status === "ativo";
  return <span className={ativo ? "status status-ativo" : "status status-inativo"}>{ativo ? "Ativo" : "Inativo"}</span>;
}
