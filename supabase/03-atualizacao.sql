-- Atualização para bancos criados antes desta versão. Pode rodar de novo sem apagar nada.
-- (Quem rodar o 01-estrutura.sql atual já tem tudo isto.)
alter table public.questoes add column if not exists desenho jsonb; -- marcas, setas e letras do diagrama
