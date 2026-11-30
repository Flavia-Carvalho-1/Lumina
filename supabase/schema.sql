create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  nome text not null,
  email text unique not null,
  cargo text not null,
  role text not null default 'funcionario' check (role in ('admin','funcionario')),
  status text not null default 'ativo' check (status in ('ativo','inativo')),
  created_at timestamptz default now()
);
