"use server"; 

import { redirect } from "next/navigation"; 
import { revalidatePath } from "next/cache";
import { getSessionProfile, reautenticar } from "@/lib/auth"; 
import { createAdminClient } from "@/lib/supabase/admin"; 
import { apenasDigitos, emailValido } from "@/lib/utils";

function validarNovaSenha(nova, confirmacao) {
  if (nova.length < 8) return "A nova senha precisa ter ao menos 8 caracteres.";
  if (nova !== confirmacao) return "A confirmação não é igual à nova senha.";
  return null;
}

export async function definirSenhaInicial(formData) {
  const sessao = await getSessionProfile(); 
  if (!sessao) return { ok: false, erro: "Sessão expirada. Entre novamente." };

  if (sessao.user.app_metadata?.precisa_trocar_senha !== true) redirect("/clientes");

  const nova = String(formData.get("nova") ?? ""); 
  const confirmacao = String(formData.get("confirmacao") ?? ""); 

  const erroSenha = validarNovaSenha(nova, confirmacao);
  if (erroSenha) return { ok: false, erro: erroSenha };

  if (await reautenticar(sessao.supabase, sessao.user.email, nova)) {
    return { ok: false, erro: "A nova senha precisa ser diferente da senha temporária." };
  }

  const { error } = await sessao.supabase.auth.updateUser({ password: nova });
  if (error) return { ok: false, erro: "Não foi possível salvar a nova senha. Tente outra senha." };

  const admin = createAdminClient();
  await admin.auth.admin.updateUserById(sessao.user.id, { app_metadata: { precisa_trocar_senha: false } });

  redirect("/clientes"); 
}

export async function atualizarPerfil(formData) {
  const sessao = await getSessionProfile();
  if (!sessao) return { ok: false, erro: "Sessão expirada. Entre novamente." };

  const nome = String(formData.get("nome") ?? "").trim();
  const telefone = String(formData.get("telefone") ?? "").trim();
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const senhaAtual = String(formData.get("senhaAtual") ?? ""); 

  if (!nome) return { ok: false, erro: "Informe seu nome." };
  if (telefone && apenasDigitos(telefone).length < 10) return { ok: false, erro: "Informe um telefone válido com DDD." };
  if (!emailValido(email)) return { ok: false, erro: "Informe um e-mail válido." };

  const emailMudou = email !== sessao.profile.email;
  const admin = createAdminClient();

  if (emailMudou) {
    if (!senhaAtual) return { ok: false, erro: "Para trocar o e-mail, informe sua senha atual." };
    if (!(await reautenticar(sessao.supabase, sessao.user.email, senhaAtual))) {
      return { ok: false, erro: "Senha atual incorreta." };
    }

    const { data: existente } = await admin.from("profiles").select("id").eq("email", email).neq("id", sessao.user.id).maybeSingle();
    if (existente) return { ok: false, erro: "Este e-mail já está em uso." };

    const { error: erroAuth } = await admin.auth.admin.updateUserById(sessao.user.id, { email, email_confirm: true });
    if (erroAuth) return { ok: false, erro: "Não foi possível trocar o e-mail." };
  }

  const { error } = await admin
    .from("profiles")
    .update({ nome, telefone: telefone || null, ...(emailMudou ? { email } : {}) })
    .eq("id", sessao.user.id);

  if (error) return { ok: false, erro: "Não foi possível salvar o perfil." };

  revalidatePath("/", "layout"); 
  return { ok: true };
}

export async function alterarSenha(formData) {
  const sessao = await getSessionProfile();
  if (!sessao) return { ok: false, erro: "Sessão expirada. Entre novamente." };

  const atual = String(formData.get("atual") ?? "");
  const nova = String(formData.get("nova") ?? "");
  const confirmacao = String(formData.get("confirmacao") ?? "");

  if (!atual) return { ok: false, erro: "Informe sua senha atual." };
  const erroSenha = validarNovaSenha(nova, confirmacao);
  if (erroSenha) return { ok: false, erro: erroSenha };
  if (nova === atual) return { ok: false, erro: "A nova senha precisa ser diferente da atual." };

  if (!(await reautenticar(sessao.supabase, sessao.user.email, atual))) {
    return { ok: false, erro: "Senha atual incorreta." };
  }

  const { error } = await sessao.supabase.auth.updateUser({ password: nova });
  if (error) return { ok: false, erro: "Não foi possível alterar a senha. Tente outra senha." };

  return { ok: true };
}