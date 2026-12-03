"use server";
import { getSessionProfile, reautenticar } from "@/lib/auth";
import { revalidatePath } from "next/cache";
import { createAdminClient } from "@/lib/supabase/admin";
import { emailValido } from "@/lib/utils";

async function exigirAdmin() {
  const sessao = await getSessionProfile();
  if (!sessao || sessao.profile.role !== "admin") return null;
  return sessao;
}

export async function criarFuncionario(formData) {
  if (!(await exigirAdmin())) return { ok: false, erro: "Acesso negado." };

  const nome = String(formData.get("nome") ?? "").trim();
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const cargo = String(formData.get("cargo") ?? "").trim();
  const role = String(formData.get("role") ?? "");
  const senha = String(formData.get("senha") ?? "");

  if (!nome || !cargo) return { ok: false, erro: "Preencha nome e cargo." };
  if (!emailValido(email)) return { ok: false, erro: "Informe um e-mail válido." };
  if (senha.length < 8) return { ok: false, erro: "A senha provisória precisa ter ao menos 8 caracteres." };
  if (role !== "admin" && role !== "funcionario") return { ok: false, erro: "Nível de acesso inválido." };

  const admin = createAdminClient();
  const { error } = await admin.auth.admin.createUser({
    email,
    password: senha,
    email_confirm: true,
    user_metadata: { nome, cargo, role },
    app_metadata: { precisa_trocar_senha: true },
  });

  if (error) {
    if (/already|registered|exists/i.test(error.message)) return { ok: false, erro: "Já existe um usuário com este e-mail." };
    return { ok: false, erro: "Não foi possível cadastrar o funcionário." };
  }

  revalidatePath("/funcionarios");
  return { ok: true };
}

export async function editarFuncionario(formData) {
  const sessao = await exigirAdmin();
  if (!sessao) return { ok: false, erro: "Acesso negado." };

  const id = String(formData.get("id") ?? "");
  const nome = String(formData.get("nome") ?? "").trim();
  const cargo = String(formData.get("cargo") ?? "").trim();

  const role = id === sessao.user.id ? sessao.profile.role : String(formData.get("role") ?? "");

  if (!nome || !cargo) return { ok: false, erro: "Preencha nome e cargo." };
  if (role !== "admin" && role !== "funcionario") return { ok: false, erro: "Nível de acesso inválido." };

  const { error } = await sessao.supabase.from("profiles").update({ nome, cargo, role }).eq("id", id);
  if (error) return { ok: false, erro: "Não foi possível salvar as alterações." };

  revalidatePath("/funcionarios");
  revalidatePath("/clientes");
  return { ok: true };
}

export async function alterarStatusFuncionario(formData) {
  const sessao = await exigirAdmin();
  if (!sessao) return { ok: false, erro: "Acesso negado." };

  const id = String(formData.get("id") ?? "");
  const justificativa = String(formData.get("justificativa") ?? "").trim();
  const senha = String(formData.get("senha") ?? "");

  if (id === sessao.user.id) return { ok: false, erro: "Você não pode desativar a si mesmo." };
  if (!justificativa) return { ok: false, erro: "Informe a justificativa." };
  if (!senha) return { ok: false, erro: "Informe sua senha." };

  const senhaOk = await reautenticar(sessao.supabase, sessao.user.email, senha);
  if (!senhaOk) return { ok: false, erro: "Senha incorreta." };

  const { data: alvo } = await sessao.supabase.from("profiles").select("status").eq("id", id).single();
  if (!alvo) return { ok: false, erro: "Funcionário não encontrado." };
  const novoStatus = alvo.status === "ativo" ? "inativo" : "ativo";

  const { error } = await sessao.supabase.from("profiles").update({ status: novoStatus }).eq("id", id);
  if (error) return { ok: false, erro: "Não foi possível alterar o status." };

  const admin = createAdminClient();
  await admin.auth.admin.updateUserById(id, { ban_duration: novoStatus === "inativo" ? "876000h" : "none" });

  const { error: erroLog } = await sessao.supabase.from("status_logs").insert({
    entidade: "funcionario",
    registro_id: id,
    alterado_por: sessao.user.id,
    novo_status: novoStatus,
    justificativa,
  });
  if (erroLog) return { ok: false, erro: "Status alterado, mas houve falha ao gravar o log." };

  revalidatePath("/funcionarios");
  return { ok: true };
}
