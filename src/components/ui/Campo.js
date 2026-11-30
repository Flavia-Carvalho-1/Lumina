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
