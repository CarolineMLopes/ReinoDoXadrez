-- Reino do Xadrez: nomes dos alunos, notas das provas e feedback.
-- Rode este arquivo inteiro uma vez no SQL Editor do Supabase (depois do 01-estrutura.sql).
-- Pode rodar de novo: nada é apagado.

-- ============ Nomes dos alunos (opcional) ============
-- nomes[1] é o nome do Aluno 1, nomes[2] do Aluno 2… Vazio = continua "Aluno N".
alter table public.turmas add column if not exists nomes text[] not null default '{}';

-- ============ Notas das provas ============
create table if not exists public.prova_notas (
  prova_id uuid not null references public.provas (id) on delete cascade,
  turma_id uuid not null references public.turmas (id) on delete cascade,
  owner uuid not null default auth.uid() references public.profiles (id) on delete cascade,
  aluno int not null check (aluno > 0),
  acertos int check (acertos between 0 and 10),
  nota numeric(4, 1) not null check (nota between 0 and 10),
  lancada_em timestamptz not null default now(),
  primary key (prova_id, aluno)
);
create index if not exists prova_notas_turma on public.prova_notas (turma_id);

-- ============ Feedback e problemas ============
create table if not exists public.feedback (
  id bigint generated always as identity primary key,
  owner uuid not null default auth.uid() references public.profiles (id) on delete cascade,
  tipo text not null check (tipo in ('problema', 'sugestao', 'duvida')),
  mensagem text not null check (char_length(mensagem) between 3 and 2000),
  pagina text,
  navegador text,
  situacao text not null default 'novo' check (situacao in ('novo', 'visto', 'resolvido')),
  criado_em timestamptz not null default now()
);
create index if not exists feedback_owner on public.feedback (owner);

grant select, insert, update, delete on public.prova_notas to authenticated;
grant select, insert, update on public.feedback to authenticated;
grant usage, select on all sequences in schema public to authenticated;

alter table public.prova_notas enable row level security;
alter table public.feedback enable row level security;

-- notas: só o dono da turma e da prova
drop policy if exists notas_dono on public.prova_notas;
create policy notas_dono on public.prova_notas for all to authenticated
  using (owner = auth.uid() and is_active())
  with check (owner = auth.uid() and is_active() and owns_turma(turma_id) and owns_prova(prova_id));

-- feedback: cada um envia e vê os seus; o administrador vê todos e muda a situação
drop policy if exists feedback_enviar on public.feedback;
create policy feedback_enviar on public.feedback for insert to authenticated
  with check (owner = auth.uid() and is_active() and situacao = 'novo');
drop policy if exists feedback_ler on public.feedback;
create policy feedback_ler on public.feedback for select to authenticated
  using (owner = auth.uid() or is_admin());
drop policy if exists feedback_admin on public.feedback;
create policy feedback_admin on public.feedback for update to authenticated
  using (is_admin()) with check (is_admin());

-- o dono não pode ser trocado depois de criado
drop trigger if exists keep_owner on public.prova_notas;
create trigger keep_owner before update on public.prova_notas for each row execute function public.keep_owner();
drop trigger if exists keep_owner on public.feedback;
create trigger keep_owner before update on public.feedback for each row execute function public.keep_owner();

-- o administrador vê quem enviou cada feedback
create or replace function public.admin_list_feedback()
returns table (id bigint, user_name text, tipo text, mensagem text, pagina text, navegador text, situacao text, criado_em timestamptz)
language plpgsql stable security definer set search_path = public as $$
#variable_conflict use_column
begin
  if not is_admin() then raise exception 'Apenas o administrador.' using errcode = '42501'; end if;
  return query
    select f.id, p.username, f.tipo, f.mensagem, f.pagina, f.navegador, f.situacao, f.criado_em
    from feedback f left join profiles p on p.id = f.owner
    order by f.criado_em desc;
end;
$$;
revoke all on function public.admin_list_feedback() from public, anon;
grant execute on function public.admin_list_feedback() to authenticated;

-- avisa a API para enxergar as colunas e tabelas novas na hora
notify pgrst, 'reload schema';
