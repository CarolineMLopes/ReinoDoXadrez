-- Reino do Xadrez: estrutura do banco (Supabase / PostgreSQL).
-- Rode este arquivo inteiro uma vez no SQL Editor do Supabase.
-- Pode rodar de novo: nada é apagado (só cria o que falta e atualiza funções e regras).

create extension if not exists pgcrypto;

-- ============ Usuários e funções ============
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  username text not null unique check (username ~ '^[a-z0-9_.-]{3,30}$'),
  role text not null default 'professor' check (role in ('admin', 'professor')),
  active boolean not null default true,
  created_at timestamptz not null default now()
);

-- ============ Conteúdo ============
-- Catálogo de aulas do site (o texto das aulas fica no site; aqui ficam id, categoria e ordem).
create table if not exists public.aulas (
  id text primary key,
  categoria text not null check (categoria in ('em1', 'em2', 'comp')),
  ordem int not null,
  titulo text not null
);

-- Exercícios de xeque-mate guardados (vindos de partidas reais ou posições fixas).
create table if not exists public.mate_exercicios (
  id bigint generated always as identity primary key,
  categoria text not null check (categoria in ('mate1', 'mate2', 'escadinha', 'dama', 'torre')),
  fen text not null,
  solucao text[] not null default '{}',
  origem text not null check (origem in ('partida', 'gerado', 'fixo')),
  fonte text,
  criado_em timestamptz not null default now(),
  unique (categoria, fen)
);

-- ============ Dados de cada professor ============
create table if not exists public.turmas (
  id uuid primary key default gen_random_uuid(),
  owner uuid not null default auth.uid() references public.profiles (id) on delete cascade,
  nome text not null check (char_length(nome) between 1 and 60),
  categoria text not null check (categoria in ('em1', 'em2')),
  serie text,
  alunos int not null default 0 check (alunos between 0 and 80),
  criada_em timestamptz not null default now()
);
create index if not exists turmas_owner on public.turmas (owner);

create table if not exists public.aulas_dadas (
  turma_id uuid not null references public.turmas (id) on delete cascade,
  aula_id text not null references public.aulas (id),
  owner uuid not null default auth.uid() references public.profiles (id) on delete cascade,
  dada_em timestamptz not null default now(),
  primary key (turma_id, aula_id)
);

-- Atividades geradas: exercícios na tela, folhas impressas e revisões.
create table if not exists public.atividades (
  id uuid primary key default gen_random_uuid(),
  turma_id uuid not null references public.turmas (id) on delete cascade,
  owner uuid not null default auth.uid() references public.profiles (id) on delete cascade,
  tipo text not null check (tipo in ('exercicios', 'folha', 'revisao')),
  temas text[] not null default '{}',
  itens jsonb not null default '[]',
  criada_em timestamptz not null default now()
);
create index if not exists atividades_turma on public.atividades (turma_id);

-- Respostas registradas (aluno = número do aluno na turma; vazio = turma toda).
create table if not exists public.respostas (
  id bigint generated always as identity primary key,
  turma_id uuid not null references public.turmas (id) on delete cascade,
  owner uuid not null default auth.uid() references public.profiles (id) on delete cascade,
  atividade_id uuid references public.atividades (id) on delete set null,
  aluno int check (aluno > 0),
  conjunto text not null,
  skill text not null,
  nivel int not null check (nivel between 0 and 2),
  acertou boolean not null,
  tentativas int not null default 1,
  revisao boolean not null default false,
  criada_em timestamptz not null default now()
);
create index if not exists respostas_turma on public.respostas (turma_id);

create table if not exists public.provas (
  id uuid primary key default gen_random_uuid(),
  turma_id uuid not null references public.turmas (id) on delete cascade,
  owner uuid not null default auth.uid() references public.profiles (id) on delete cascade,
  titulo text not null,
  escola text,
  temas text[] not null default '{}',
  criada_em timestamptz not null default now(),
  atualizada_em timestamptz not null default now()
);
create index if not exists provas_turma on public.provas (turma_id);

create table if not exists public.questoes (
  id uuid primary key default gen_random_uuid(),
  prova_id uuid not null references public.provas (id) on delete cascade,
  owner uuid not null default auth.uid() references public.profiles (id) on delete cascade,
  ordem int not null check (ordem between 1 and 10),
  tipo text not null check (tipo in ('dissertativa', 'multipla')),
  tema text not null,
  enunciado text not null,
  fen text,
  alternativas jsonb,
  resposta text not null,
  unique (prova_id, ordem)
);
alter table public.questoes add column if not exists desenho jsonb; -- marcas, setas e letras do diagrama

-- Tentativas na aba Xeque-mate.
create table if not exists public.mate_tentativas (
  id bigint generated always as identity primary key,
  owner uuid not null default auth.uid() references public.profiles (id) on delete cascade,
  categoria text not null check (categoria in ('mate1', 'mate2', 'escadinha', 'dama', 'torre')),
  fen text not null,
  origem text not null check (origem in ('partida', 'gerado', 'fixo')),
  acertou boolean not null,
  lances int,
  criada_em timestamptz not null default now()
);
create index if not exists mate_tentativas_owner on public.mate_tentativas (owner);

-- Partidas jogadas no tabuleiro (contra o computador ou entre duas pessoas).
create table if not exists public.partidas (
  id uuid primary key default gen_random_uuid(),
  owner uuid not null default auth.uid() references public.profiles (id) on delete cascade,
  tipo text not null check (tipo in ('ia', 'livre')),
  cor_professor text check (cor_professor in ('w', 'b')),
  nivel int,
  pgn text not null default '',
  resultado text check (resultado in ('1-0', '0-1', '1/2-1/2', '*')),
  criada_em timestamptz not null default now(),
  terminada_em timestamptz
);
create index if not exists partidas_owner on public.partidas (owner);

-- ============ Funções auxiliares ============
create or replace function public.is_active() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from profiles where id = auth.uid() and active);
$$;

create or replace function public.is_admin() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from profiles where id = auth.uid() and active and role = 'admin');
$$;

create or replace function public.owns_turma(t uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from turmas where id = t and owner = auth.uid());
$$;

create or replace function public.owns_prova(p uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from provas where id = p and owner = auth.uid());
$$;

-- Cria o perfil quando alguém se cadastra (sempre como professor).
create or replace function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  insert into profiles (id, username, role)
  values (new.id, lower(trim(new.raw_user_meta_data ->> 'username')), 'professor');
  return new;
end;
$$;
drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

-- Nome de usuário livre? (usado no cadastro, antes de criar a conta)
create or replace function public.username_available(name text) returns boolean
language sql stable security definer set search_path = public as $$
  select lower(trim(name)) ~ '^[a-z0-9_.-]{3,30}$'
     and not exists (select 1 from profiles where username = lower(trim(name)));
$$;

-- ============ Funções do administrador ============
drop function if exists public.admin_list_users();
create or replace function public.admin_list_users()
returns table (user_id uuid, user_name text, email text, user_role text, is_on boolean, created_at timestamptz, last_sign_in_at timestamptz, num_turmas bigint)
language plpgsql stable security definer set search_path = public, auth as $$
#variable_conflict use_column
begin
  if not is_admin() then raise exception 'Apenas o administrador.' using errcode = '42501'; end if;
  return query
    select p.id, p.username, u.email::text, p.role, p.active, p.created_at, u.last_sign_in_at,
           (select count(*) from public.turmas t where t.owner = p.id)
    from profiles p join auth.users u on u.id = p.id
    order by p.created_at;
end;
$$;

drop function if exists public.admin_set_active(uuid, boolean);
create or replace function public.admin_set_active(uid uuid, ativo boolean) returns void
language plpgsql security definer set search_path = public, auth as $$
begin
  if not is_admin() then raise exception 'Apenas o administrador.' using errcode = '42501'; end if;
  if exists (select 1 from profiles where id = uid and role = 'admin') then
    raise exception 'Contas de administrador não podem ser desativadas por aqui.';
  end if;
  update profiles set active = ativo where id = uid;
  -- conta desativada não consegue nem entrar
  update auth.users set banned_until = case when ativo then null else now() + interval '100 years' end where id = uid;
end;
$$;

create or replace function public.admin_delete_user(uid uuid) returns void
language plpgsql security definer set search_path = public, auth as $$
begin
  if not is_admin() then raise exception 'Apenas o administrador.' using errcode = '42501'; end if;
  if exists (select 1 from profiles where id = uid and role = 'admin') then
    raise exception 'Contas de administrador não podem ser excluídas por aqui.';
  end if;
  delete from auth.users where id = uid; -- apaga em cascata perfil, turmas e registros
end;
$$;

revoke all on function public.admin_list_users() from public, anon;
revoke all on function public.admin_set_active(uuid, boolean) from public, anon;
revoke all on function public.admin_delete_user(uuid) from public, anon;
grant execute on function public.admin_list_users() to authenticated;
grant execute on function public.admin_set_active(uuid, boolean) to authenticated;
grant execute on function public.admin_delete_user(uuid) to authenticated;
grant execute on function public.username_available(text) to anon, authenticated;

-- acesso às tabelas (as regras abaixo decidem quais linhas cada um vê)
grant usage on schema public to anon, authenticated;
grant select, insert, update, delete on all tables in schema public to authenticated;
grant usage, select on all sequences in schema public to authenticated;

-- ============ Regras de acesso (RLS) ============
alter table public.profiles enable row level security;
alter table public.aulas enable row level security;
alter table public.mate_exercicios enable row level security;
alter table public.turmas enable row level security;
alter table public.aulas_dadas enable row level security;
alter table public.atividades enable row level security;
alter table public.respostas enable row level security;
alter table public.provas enable row level security;
alter table public.questoes enable row level security;
alter table public.mate_tentativas enable row level security;
alter table public.partidas enable row level security;

-- perfis: cada um vê o seu; o administrador vê todos. Ninguém muda a própria função.
drop policy if exists perfil_ler on public.profiles;
create policy perfil_ler on public.profiles for select to authenticated using (id = auth.uid() or is_admin());

-- conteúdo comum: leitura para quem está ativo; escrita só do administrador
drop policy if exists aulas_ler on public.aulas;
create policy aulas_ler on public.aulas for select to authenticated using (is_active());
drop policy if exists mates_ler on public.mate_exercicios;
create policy mates_ler on public.mate_exercicios for select to authenticated using (is_active());
drop policy if exists mates_admin on public.mate_exercicios;
create policy mates_admin on public.mate_exercicios for all to authenticated using (is_admin()) with check (is_admin());

-- dados próprios: só o dono, e só com a conta ativa
drop policy if exists turmas_dono on public.turmas;
create policy turmas_dono on public.turmas for all to authenticated
  using (owner = auth.uid() and is_active()) with check (owner = auth.uid() and is_active());

drop policy if exists dadas_dono on public.aulas_dadas;
create policy dadas_dono on public.aulas_dadas for all to authenticated
  using (owner = auth.uid() and is_active()) with check (owner = auth.uid() and is_active() and owns_turma(turma_id));

drop policy if exists atividades_dono on public.atividades;
create policy atividades_dono on public.atividades for all to authenticated
  using (owner = auth.uid() and is_active()) with check (owner = auth.uid() and is_active() and owns_turma(turma_id));

drop policy if exists respostas_dono on public.respostas;
create policy respostas_dono on public.respostas for all to authenticated
  using (owner = auth.uid() and is_active()) with check (owner = auth.uid() and is_active() and owns_turma(turma_id));

drop policy if exists provas_dono on public.provas;
create policy provas_dono on public.provas for all to authenticated
  using (owner = auth.uid() and is_active()) with check (owner = auth.uid() and is_active() and owns_turma(turma_id));

drop policy if exists questoes_dono on public.questoes;
create policy questoes_dono on public.questoes for all to authenticated
  using (owner = auth.uid() and is_active()) with check (owner = auth.uid() and is_active() and owns_prova(prova_id));

drop policy if exists tentativas_dono on public.mate_tentativas;
create policy tentativas_dono on public.mate_tentativas for all to authenticated
  using (owner = auth.uid() and is_active()) with check (owner = auth.uid() and is_active());

drop policy if exists partidas_dono on public.partidas;
create policy partidas_dono on public.partidas for all to authenticated
  using (owner = auth.uid() and is_active()) with check (owner = auth.uid() and is_active());

-- o dono não pode ser trocado depois de criado
create or replace function public.keep_owner() returns trigger language plpgsql as $$
begin new.owner := old.owner; return new; end;
$$;
do $$ declare t text; begin
  foreach t in array array['turmas', 'aulas_dadas', 'atividades', 'respostas', 'provas', 'questoes', 'mate_tentativas', 'partidas'] loop
    execute format('drop trigger if exists keep_owner on public.%I', t);
    execute format('create trigger keep_owner before update on public.%I for each row execute function public.keep_owner()', t);
  end loop;
end $$;
