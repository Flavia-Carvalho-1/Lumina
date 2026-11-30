import { X } from "lucide-react";
export default function Modal({ titulo, descricao, onClose, estreito, children }) {
  return (

    <div className="modal-fundo" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      {}
      <div className={estreito ? "modal estreito" : "modal"} role="dialog" aria-modal="true" aria-label={titulo}>
        <div className="modal-topo">
          <div>
            <h2>{titulo}</h2>
            {}
            {descricao && <p>{descricao}</p>}
          </div>
          <button className="modal-fechar" onClick={onClose} aria-label="Fechar">
            <X size={20} />
          </button>
        </div>
        {}
        <div className="modal-corpo">{children}</div>
      </div>
    </div>
  );
}
