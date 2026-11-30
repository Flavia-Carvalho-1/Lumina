import Modal from "@/components/ui/Modal";
import FormStatus from "@/components/ui/FormStatus";
import { alterarStatusCliente } from "@/actions/cliente-actions";

export default function ModalStatusCliente({ cliente: c, onClose }) {
  const ativo = c.status === "ativo";
  return (
    <Modal titulo={ativo ? "Desativar cliente" : "Reativar cliente"} descricao="Confirme os dados para concluir esta ação." onClose={onClose} estreito>
      <FormStatus id={c.id} nome={c.nome} ativo={ativo} entidade="cliente" acao={alterarStatusCliente} onClose={onClose} />
    </Modal>
  );
}
