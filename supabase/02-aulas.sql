-- Catálogo das aulas do site. Rode depois do 01-estrutura.sql.
-- Pode rodar de novo sempre que as aulas mudarem: atualiza sem apagar dados das turmas.
-- Iniciantes (em1) = tabuleiro até promoção (apostila p.2–4; a conduta, p.1–2, é leitura do professor na aba Apostila);
-- Intermediários (em2) = mates básicos até ganho de material (apostila p.4–10); Complementar (comp) = fora da apostila.
-- A revisão não é mais aula: fica em Atividades, com as matérias escolhidas pelo professor.
alter table public.aulas drop constraint if exists aulas_categoria_check;
alter table public.aulas add constraint aulas_categoria_check check (categoria in ('em1', 'em2', 'comp'));

insert into public.aulas (id, categoria, ordem, titulo) values
('e1-tabuleiro', 'em1', 1, 'O tabuleiro e a montagem inicial'),
('e1-peao', 'em1', 2, 'Peão e a Guerra dos Peões'),
('e1-ptorre', 'em1', 3, 'Torre'),
('e1-bispo', 'em1', 4, 'Bispo'),
('e1-pdama', 'em1', 5, 'Dama'),
('e1-cavalo', 'em1', 6, 'Cavalo'),
('e1-rei', 'em1', 7, 'Rei'),
('e1-xeque', 'em1', 8, 'Xeque e xeque-mate'),
('e1-promocao', 'em1', 9, 'Promoção do peão'),
('e1-escadinha', 'em2', 1, 'Mate escadinha'),
('e1-dama', 'em2', 2, 'Mate com dama'),
('e1-torre', 'em2', 3, 'Mate com torre'),
('e1-roque', 'em2', 4, 'Roque'),
('e1-enpassant', 'em2', 5, 'En passant'),
('e1-empates', 'em2', 6, 'Tipos de empate'),
('e2-material', 'em2', 7, 'Vantagem no tabuleiro'),
('e2-ganho', 'em2', 8, 'Ganho de material'),
('e1-notacao', 'em2', 9, 'Notação algébrica'),
('e2-coordenadas', 'comp', 1, 'Coordenadas do tabuleiro'),
('e2-historia', 'comp', 2, 'História do xadrez'),
('e2-centro', 'comp', 3, 'A importância do centro'),
('e2-mate1', 'comp', 4, 'Tática: mate em 1'),
('e2-mate2', 'comp', 5, 'Tática: mate em 2'),
('e2-taticas', 'comp', 6, 'Garfo, espeto e cravada'),
('e1-abertura', 'comp', 7, 'Abertura Ruy Lopes'),
('e2-inglesa', 'comp', 8, 'Abertura Inglesa'),
('e2-italiana', 'comp', 9, 'Abertura Italiana'),
('e2-siciliana', 'comp', 10, 'Defesa Siciliana'),
('e2-final-peoes', 'comp', 11, 'Final de peões'),
('e2-relogio', 'comp', 12, 'O relógio de xadrez')
on conflict (id) do update set categoria = excluded.categoria, ordem = excluded.ordem, titulo = excluded.titulo;

-- Aulas antigas (e a antiga aula de Revisão): só saem se nenhuma turma as marcou.
delete from public.aulas a
where a.id in ('e1-conduta', 'e1-pecas', 'e1-pecas-1', 'e1-pecas-2', 'e1-revisao', 'e2-revisao')
  and not exists (select 1 from public.aulas_dadas d where d.aula_id = a.id);