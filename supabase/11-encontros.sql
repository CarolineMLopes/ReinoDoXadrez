-- Reino do Xadrez: quantos encontros cada aula tem em cada turma (Cronograma e Sequência didática).
-- Ex.: { "e1-tabuleiro": 1, "e1-peao": 5, "e1-torre": 4 }. Aula fora da lista = 1 encontro; 0 = pular a aula.
-- Rode este arquivo inteiro uma vez no SQL Editor do Supabase (depois do 10-feedback-central.sql).
-- Pode rodar de novo: nada é apagado. A política turmas_dono (o dono faz tudo) já cobre a coluna nova.

alter table public.turmas add column if not exists encontros jsonb not null default '{}'::jsonb;

alter table public.turmas drop constraint if exists turmas_encontros_check;
alter table public.turmas add constraint turmas_encontros_check
  check (jsonb_typeof(encontros) = 'object' and pg_column_size(encontros) <= 8000);
