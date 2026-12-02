import Modal from "@/components/ui/Modal";
import FormStatus from "@/components/ui/FormStatus";
import { alterarStatusFuncionario } from "@/actions/funcionario-actions";

export default function ModalStatusFuncionario({ funcionario: p, onClose }) {
  const ativo = p.status === "ativo";
  return (
    <Modal titulo={ativo ? "Desativar funcionário" : "Reativar funcionário"} descricao="Confirme os dados para concluir esta ação." onClose={onClose} estreito>
      <FormStatus id={p.id} nome={p.nome} ativo={ativo} entidade="funcionário" acao={alterarStatusFuncionario} onClose={onClose} />
    </Modal>
  );
}