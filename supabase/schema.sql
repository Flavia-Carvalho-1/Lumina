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

create table public.status_logs (
  id uuid primary key default gen_random_uuid(),
  entidade text not null check (entidade in ('cliente','funcionario')),
  registro_id uuid not null,
  alterado_por uuid not null references public.profiles(id),
  novo_status text not null check (novo_status in ('ativo','inativo')),
  justificativa text not null,
  created_at timestamptz default now()
);

create or replace function public.is_admin() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.profiles
                 where id = auth.uid() and role = 'admin' and status = 'ativo');
$$;

create or replace function public.is_active_user() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.profiles where id = auth.uid() and status = 'ativo');
$$;
