import { getSessionProfile, reautenticar } from "@/lib/auth";
async function exigirAdmin() {
  const sessao = await getSessionProfile();
  if (!sessao || sessao.profile.role !== "admin") return null;
  return sessao;
}
