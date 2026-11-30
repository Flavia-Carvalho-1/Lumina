"use server";

import { revalidatePath } from "next/cache";
import { getSessionProfile, reautenticar } from "@/lib/auth";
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

export async function criarCliente(formData) {
  const sessao = await getSessionProfile();
  if (!sessao) return { ok: false, erro: "Sessão expirada. Entre novamente." };

  const tipo = String(formData.get("tipo_pessoa") ?? "");
  const documento = apenasDigitos(String(formData.get("documento") ?? ""));
  const campos = lerCamposComuns(formData);

  if (tipo !== "PF" && tipo !== "PJ") return { ok: false, erro: "Tipo de pessoa inválido." };
  if (tipo === "PF" && !cpfValido(documento)) return { ok: false, erro: "CPF inválido." };
  if (tipo === "PJ" && !cnpjValido(documento)) return { ok: false, erro: "CNPJ inválido." };

  const erro = validarCampos(campos);
  if (erro) return { ok: false, erro };

  const { error } = await sessao.supabase.from("clientes").insert({
    tipo_pessoa: tipo,
    nome: campos.nome.trim(),
    documento,
    email: campos.email.trim().toLowerCase(),
    telefone: campos.telefone,
    instagram: normalizarInstagram(campos.instagram),
    endereco: campos.endereco.trim(),
    criado_por: sessao.user.id,
  });

  if (error) {

    if (error.code === "23505") return { ok: false, erro: "Já existe um cliente com este CPF/CNPJ." };
    return { ok: false, erro: "Não foi possível cadastrar o cliente." };
  }

  revalidatePath("/clientes");
  return { ok: true };
}

export async function consultarCnpj(cnpj) {
  const sessao = await getSessionProfile();
  if (!sessao) return { erro: "Sessão expirada." };

  const digitos = apenasDigitos(cnpj);
  if (!cnpjValido(digitos)) return { erro: "CNPJ inválido." };

  try {

    const dados = await fetch(`https://brasilapi.com.br/api/cnpj/v1/${digitos}`).then((res) => res.json());

    return dados.razao_social ? { nome: dados.razao_social } : { erro: "CNPJ não encontrado." };
  } catch {
    return { erro: "Não foi possível consultar o CNPJ agora." };
  }
}

export async function editarCliente(formData) {
  const sessao = await getSessionProfile();
  if (!sessao) return { ok: false, erro: "Sessão expirada. Entre novamente." };

  const id = String(formData.get("id") ?? "");

  const campos = lerCamposComuns(formData);
  const erro = validarCampos(campos);
  if (erro) return { ok: false, erro };

  const { error } = await sessao.supabase
    .from("clientes")
    .update({
      nome: campos.nome.trim(),
      email: campos.email.trim().toLowerCase(),
      telefone: campos.telefone,
      instagram: normalizarInstagram(campos.instagram),
      endereco: campos.endereco.trim(),

    })
    .eq("id", id);

  if (error) return { ok: false, erro: "Não foi possível salvar as alterações." };

  revalidatePath("/clientes");
  revalidatePath(`/clientes/${id}`);
  return { ok: true };
}

export async function alterarStatusCliente(formData) {
  const sessao = await getSessionProfile();
  if (!sessao) return { ok: false, erro: "Sessão expirada. Entre novamente." };

  const id = String(formData.get("id") ?? "");
  const justificativa = String(formData.get("justificativa") ?? "").trim();
  const senha = String(formData.get("senha") ?? "");

  if (!justificativa) return { ok: false, erro: "Informe a justificativa." };
  if (!senha) return { ok: false, erro: "Informe sua senha." };

  const senhaOk = await reautenticar(sessao.supabase, sessao.user.email, senha);
  if (!senhaOk) return { ok: false, erro: "Senha incorreta." };

  const { data: cliente } = await sessao.supabase.from("clientes").select("status").eq("id", id).single();
  if (!cliente) return { ok: false, erro: "Cliente não encontrado." };
  const novoStatus = cliente.status === "ativo" ? "inativo" : "ativo";

  const { error } = await sessao.supabase.from("clientes").update({ status: novoStatus }).eq("id", id);
  if (error) return { ok: false, erro: "Não foi possível alterar o status." };

  const { error: erroLog } = await sessao.supabase.from("status_logs").insert({
    entidade: "cliente",
    registro_id: id,
    alterado_por: sessao.user.id,
    novo_status: novoStatus,
    justificativa,
  });
  if (erroLog) return { ok: false, erro: "Status alterado, mas houve falha ao gravar o log." };

  revalidatePath("/clientes");
  revalidatePath(`/clientes/${id}`);
  return { ok: true };
}
