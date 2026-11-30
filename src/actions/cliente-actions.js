"use server";

function lerCamposComuns(formData) {
  return {
    nome: String(formData.get("nome") ?? ""),
    email: String(formData.get("email") ?? ""),
    telefone: String(formData.get("telefone") ?? ""),
    instagram: String(formData.get("instagram") ?? ""),
    endereco: String(formData.get("endereco") ?? ""),
  };
}
