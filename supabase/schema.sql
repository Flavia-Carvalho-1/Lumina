create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  nome text not null,                                             
  email text unique not null,
  telefone text,                                                                                    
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

create or replace function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, nome, email, cargo, role)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'nome', split_part(new.email, '@', 1)), 
    new.email,
    coalesce(new.raw_user_meta_data->>'cargo', 'Atendimento'),
    coalesce(new.raw_user_meta_data->>'role', 'funcionario')
  );
  return new;
end; $$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

create or replace function public.proteger_colunas_profiles() returns trigger
language plpgsql as $$
begin

  if auth.uid() is null then
    return new;
  end if;

  if not public.is_admin() then
    if new.role is distinct from old.role
       or new.status is distinct from old.status
       or new.email is distinct from old.email then
      raise exception 'Apenas administradores podem alterar nível, status ou e-mail.';
    end if;
  end if;
  return new;
end; $$;

create trigger trg_proteger_profiles
  before update on public.profiles
  for each row execute function public.proteger_colunas_profiles();

create or replace function public.proteger_colunas_clientes() returns trigger
language plpgsql as $$
begin
  if new.tipo_pessoa is distinct from old.tipo_pessoa or new.documento is distinct from old.documento then
    raise exception 'Tipo de pessoa e documento não podem ser alterados.';
  end if;
  return new;
end; $$;

create trigger trg_proteger_clientes
  before update on public.clientes
  for each row execute function public.proteger_colunas_clientes();

alter table public.profiles enable row level security;
alter table public.clientes enable row level security;
alter table public.status_logs enable row level security;

create policy "profiles_select" on public.profiles for select to authenticated
  using (public.is_admin() or id = auth.uid());
create policy "profiles_insert_admin" on public.profiles for insert to authenticated
  with check (public.is_admin());
create policy "profiles_update" on public.profiles for update to authenticated
  using (public.is_admin() or id = auth.uid())
  with check (public.is_admin() or id = auth.uid());

create policy "clientes_select" on public.clientes for select to authenticated
  using (public.is_active_user());
create policy "clientes_insert" on public.clientes for insert to authenticated
  with check (public.is_active_user() and criado_por = auth.uid());
create policy "clientes_update" on public.clientes for update to authenticated
  using (public.is_active_user()) with check (public.is_active_user());

create policy "logs_select_admin" on public.status_logs for select to authenticated
  using (public.is_admin());
create policy "logs_insert" on public.status_logs for insert to authenticated
  with check (public.is_active_user() and alterado_por = auth.uid());

grant usage on schema public to anon, authenticated, service_role;

grant select, insert, update on public.profiles    to authenticated;
grant select, insert, update on public.clientes    to authenticated;
grant select, insert         on public.status_logs to authenticated;

grant all on all tables in schema public to service_role;


grant execute on function public.is_admin()       to authenticated;
grant execute on function public.is_active_user() to authenticated;
