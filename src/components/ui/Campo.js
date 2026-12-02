export function Campo({ label, obrigatorio, dica, children }) {
  return (
    <label className="campo">
      <span className="campo-rotulo">
        <span>
          {label} {obrigatorio && <span className="obrigatorio">*</span>}
        </span>
        {dica && <span className="dica">{dica}</span>}
      </span>
      {children}
    </label>
  );
}

export function RodapeBotoes({ onCancelar, textoPrincipal, carregando, perigo }) {
  return (
    <div className="rodape-botoes">
      <button type="button" className="btn" onClick={onCancelar}>
        Cancelar
      </button>
      <button type="submit" className={perigo ? "btn btn-perigo" : "btn btn-primario"} disabled={carregando}>
        {carregando ? "Aguarde..." : textoPrincipal}
      </button>
    </div>
  );
}


export function MensagemErro({ texto }) {
  if (!texto) return null;
  return (
    <p role="alert" className="erro">
      {texto}
    </p>
  );
}
