"use server";

import { redirect } from "next/navigation"; 
import { createClient } from "@/lib/supabase/server"; 

export async function login(formData) {
  const email = String(formData.get("email") ?? "").trim(); 
  const senha = String(formData.get("senha") ?? ""); 

  if (!email || !senha) return { ok: false, erro: "Informe e-mail e senha." }; 

  const supabase = await createClient(); 

  const { data, error } = await supabase.auth.signInWithPassword({ email, password: senha });
  if (error || !data.user) return { ok: false, erro: "E-mail ou senha incorretos." }; 
  const { data: profile, error: perfilErro } = await supabase
    .from("profiles")
    .select("status")
    .eq("id", data.user.id)
    .single();

  if (perfilErro) {
    console.error("Erro ao ler profile:", perfilErro);
    await supabase.auth.signOut();
    return { ok: false, erro: "Não foi possível carregar seu perfil. Tente de novo ou fale com o administrador." };
  }

  if (!profile || profile.status !== "ativo") {
    await supabase.auth.signOut(); 
    return { ok: false, erro: "Este acesso está desativado. Fale com um administrador." };
  }

  redirect("/clientes"); 
}

export async function logout() {
  const supabase = await createClient();
  await supabase.auth.signOut(); 
  redirect("/login"); 
}