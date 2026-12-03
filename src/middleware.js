import { createServerClient } from "@supabase/ssr";
import { NextResponse } from "next/server"; 

export async function middleware(request) {
  let response = NextResponse.next({ request }); 

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
    {
      cookies: {
        getAll: () => request.cookies.getAll(),
        setAll(cookiesParaGravar) {
          cookiesParaGravar.forEach(({ name, value }) => request.cookies.set(name, value)); 
          response = NextResponse.next({ request }); 
          cookiesParaGravar.forEach(({ name, value, options }) => response.cookies.set(name, value, options)); 
        },
      },
    }
  );

  const {
    data: { user },
  } = await supabase.auth.getUser(); 

  const caminho = request.nextUrl.pathname; 
  const naTelaDeLogin = caminho.startsWith("/login"); 
  const precisaTrocarSenha = user?.app_metadata?.precisa_trocar_senha === true;
  const naTelaDePrimeiroAcesso = caminho.startsWith("/primeiro-acesso");

  if (user && precisaTrocarSenha && !naTelaDePrimeiroAcesso) {
    return NextResponse.redirect(new URL("/primeiro-acesso", request.url));
  }

  if (user && !precisaTrocarSenha && naTelaDePrimeiroAcesso) {
    return NextResponse.redirect(new URL("/clientes", request.url));
  }

  if (!user && !naTelaDeLogin) {
    return NextResponse.redirect(new URL("/login", request.url));
  }

  if (user && naTelaDeLogin) {
    const { data: perfil } = await supabase.from("profiles").select("status").eq("id", user.id).single();
    if (perfil?.status === "ativo") {
      return NextResponse.redirect(new URL("/clientes", request.url));
    }
    await supabase.auth.signOut(); 
  }

  if (user && caminho.startsWith("/funcionarios")) {
    const { data: profile } = await supabase.from("profiles").select("role,status").eq("id", user.id).single();
    if (!profile || profile.role !== "admin" || profile.status !== "ativo") {
      return NextResponse.redirect(new URL("/clientes", request.url)); 
    }
  }

  return response; 
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)"],
};
