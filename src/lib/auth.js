import { createClient } from "@/lib/supabase/server";

export async function getSessionProfile() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return null;

  const { data: profile } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .single();

  if (!profile || profile.status !== "ativo") return null;

  return { supabase, user, profile };
}

export async function reautenticar(supabase, email, senha) {
  const { error } = await supabase.auth.signInWithPassword({ email, password: senha });
  return !error;
}
