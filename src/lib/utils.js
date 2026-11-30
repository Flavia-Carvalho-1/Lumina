export const apenasDigitos = (v) => v.replace(/\D/g, "");

export function mascararCPF(v) {
  return apenasDigitos(v)
    .slice(0, 11)
    .replace(/(\d{3})(\d)/, "$1.$2")
    .replace(/(\d{3})(\d)/, "$1.$2")
    .replace(/(\d{3})(\d{1,2})$/, "$1-$2");
}
