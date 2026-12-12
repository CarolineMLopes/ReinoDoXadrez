-- Reino do Xadrez: progresso das bibliotecas "Aprenda a Jogar" e "Aprenda a Ensinar" salvo na conta.
-- Rode este arquivo inteiro uma vez no SQL Editor do Supabase (depois do 01-estrutura.sql).
-- Pode rodar de novo: nada é apagado. Enquanto ele não for rodado, o site continua salvando só no aparelho.

create table if not exists public.progresso_cursos (
  owner uuid not null default auth.uid() references public.profiles (id) on delete cascade,
  curso text not null check (curso in ('aprenda-v1', 'ensinar-v1', 'apostila-v1')),
  -- { feitos: [ids], lidas: [ids], notas: { licao: texto }, ultima: licao }
  dados jsonb not null default '{}' check (pg_column_size(dados) < 200000),
  atualizado_em timestamptz not null default now(),
  primary key (owner, curso)
);

grant select, insert, update, delete on public.progresso_cursos to authenticated;
alter table public.progresso_cursos enable row level security;

-- cada professor lê e grava só o próprio progresso, com a conta ativa
drop policy if exists progresso_dono on public.progresso_cursos;
create policy progresso_dono on public.progresso_cursos for all to authenticated
  using (owner = auth.uid() and is_active())
  with check (owner = auth.uid() and is_active());
