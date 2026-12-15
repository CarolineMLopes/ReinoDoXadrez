-- Reino do Xadrez: quantos encontros de prática e revisão vêm depois de cada aula, em cada turma
-- (Cronograma das aulas e Sequência didática). Ex.: { "e1-peao": 4, "e1-ptorre": 3 }.
-- Aula fora da lista = nenhuma prática depois dela; a aula em si é sempre um encontro.
-- Rode este arquivo inteiro uma vez no SQL Editor do Supabase (depois do 10-feedback-central.sql).
-- Pode rodar de novo: nada é apagado. A política turmas_dono (o dono faz tudo) já cobre a coluna nova.

alter table public.turmas add column if not exists praticas jsonb not null default '{}'::jsonb;

alter table public.turmas drop constraint if exists turmas_praticas_check;
alter table public.turmas add constraint turmas_praticas_check
  check (jsonb_typeof(praticas) = 'object' and pg_column_size(praticas) <= 8000);
