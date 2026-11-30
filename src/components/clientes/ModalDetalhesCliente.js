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
