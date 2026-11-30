create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  nome text not null,
  email text unique not null,
  cargo text not null,
  role text not null default 'funcionario' check (role in ('admin','funcionario')),
  status text not null default 'ativo' check (status in ('ativo','inativo')),
  created_at timestamptz default now()
);

create table public.clientes (
  id uuid primary key default gen_random_uuid(),
  tipo_pessoa text not null check (tipo_pessoa in ('PF','PJ')),
  nome text not null,
  documento text unique not null,
  email text not null,
  telefone text not null,
  instagram text not null,
  endereco text not null,
  status text not null default 'ativo' check (status in ('ativo','inativo')),
  criado_por uuid references public.profiles(id),
  created_at timestamptz default now()
);
