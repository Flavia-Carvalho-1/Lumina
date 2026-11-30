import { IdCard, Instagram, Mail, MapPin, Pencil, Phone } from "lucide-react";
import Modal from "@/components/ui/Modal";
import { Avatar, BadgeStatus } from "@/components/ui/Badges";
import { formatarDocumento } from "@/lib/utils";

function Info({ Icone, rotulo, valor, largo }) {
  return (
    <div className={largo ? "info largo" : "info"}>
      <Icone size={20} color="#ec3a80" />
      <div>
        <small>{rotulo}</small>
        <strong>{valor}</strong>
      </div>
    </div>
  );
}

export default function ModalDetalhesCliente({ cliente: c, onClose, onEditar }) {
  return (
    <Modal titulo="Dados do cliente" descricao="Informações cadastrais e de contato." onClose={onClose} estreito>
      <div className="resumo-cliente">
        <Avatar nome={c.nome} grande />
        <div>
          <strong>{c.nome}</strong>
          <p style={{ fontSize: 12, color: "#64748b" }}>{c.instagram}</p>
        </div>
        <BadgeStatus status={c.status} />
      </div>

      <div className="info-grade">
        <Info Icone={IdCard} rotulo={c.tipo_pessoa === "PF" ? "CPF" : "CNPJ"} valor={formatarDocumento(c.documento, c.tipo_pessoa)} />
        <Info Icone={Mail} rotulo="E-mail" valor={c.email} />
        <Info Icone={Phone} rotulo="Telefone" valor={c.telefone} />
        <Info Icone={Instagram} rotulo="Instagram" valor={c.instagram} />
        <Info Icone={MapPin} rotulo="Endereço" valor={c.endereco} largo />
      </div>

      <div className="rodape-botoes" style={{ marginTop: 24 }}>
        <button className="btn" onClick={onClose}>Fechar</button>
        { }
        <button className="btn btn-primario" onClick={onEditar}>
          <Pencil size={16} /> Editar cliente
        </button>
      </div>
    </Modal>
  );
}
