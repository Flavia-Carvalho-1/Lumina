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
