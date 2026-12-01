# Lumina Gestão Digital

Sistema de gestão de clientes e funcionários feito com Next.js, React, JavaScript, CSS e Supabase.

## Como rodar
1. Instale o Node.js 18.18+ e rode `npm install`.
2. Copie `.env.example` para `.env.local` e preencha as 3 variáveis (Supabase > Project Settings > API).
3. Supabase > SQL Editor: cole e execute `supabase/schema.sql`.
4. Supabase > Authentication > Providers > Email: desative "Allow new users to sign up".
5. Crie o 1º usuário em Authentication > Users (Auto Confirm) e promova a admin:
   `update public.profiles set role='admin', cargo='Gerente' where email='seu@email.com';`
6. `npm run dev` e abra http://localhost:3000

## Estrutura
- `src/app`: rotas, layouts e páginas
- `src/components`: componentes de interface, tabelas e modais
- `src/actions`: Server Actions (auth, clientes, funcionários)
- `src/lib`: utilidades, autenticação e clients do Supabase
- `supabase/schema.sql`: tabelas, funções e políticas de acesso
