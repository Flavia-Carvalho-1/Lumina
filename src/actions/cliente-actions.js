"use server";

import {
  apenasDigitos,
  cnpjValido,
  cpfValido,
  emailValido,
  instagramValido,
  normalizarInstagram,
} from "@/lib/utils";

function lerCamposComuns(formData) {
  return {
    nome: String(formData.get("nome") ?? ""),
    email: String(formData.get("email") ?? ""),
    telefone: String(formData.get("telefone") ?? ""),
    instagram: String(formData.get("instagram") ?? ""),
    endereco: String(formData.get("endereco") ?? ""),
  };
}

function validarCampos(d) {
  if (!d.nome.trim()) return "Informe o nome ou a razão social.";
  if (!emailValido(d.email)) return "Informe um e-mail válido.";
  if (apenasDigitos(d.telefone).length < 10) return "Informe um telefone válido com DDD.";
  if (!instagramValido(normalizarInstagram(d.instagram))) return "Informe um usuário de Instagram válido.";
  if (!d.endereco.trim()) return "Informe o endereço completo.";
  return null;
}
