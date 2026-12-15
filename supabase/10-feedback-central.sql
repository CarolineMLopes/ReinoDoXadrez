-- Reino do Xadrez: central de feedback do administrador.
-- Acrescenta ao feedback: prioridade (crítico), a situação "aprovado" (para sugestões),
-- uma nota interna do administrador e a data em que foi resolvido (para o relatório de tempo).
-- Rode este arquivo inteiro uma vez no SQL Editor do Supabase (depois do 09-feedback-email.sql).
-- Pode rodar de novo: nada é apagado.

alter table public.feedback add column if not exists prioridade text not null default 'normal';
alter table public.feedback add column if not exists nota text;
alter table public.feedback add column if not exists resolvido_em timestamptz;

alter table public.feedback drop constraint if exists feedback_prioridade_check;
alter table public.feedback add constraint feedback_prioridade_check check (prioridade in ('normal', 'critica'));
alter table public.feedback drop constraint if exists feedback_nota_check;
alter table public.feedback add constraint feedback_nota_check check (nota is null or char_length(nota) <= 2000);
-- situações: novo, visto (em análise), aprovado (sugestão aceita) e resolvido
alter table public.feedback drop constraint if exists feedback_situacao_check;
alter table public.feedback add constraint feedback_situacao_check check (situacao in ('novo', 'visto', 'aprovado', 'resolvido'));

-- o que já estava resolvido ganha uma data aproximada (a do envio), para o relatório não ficar vazio
update public.feedback set resolvido_em = criado_em where situacao = 'resolvido' and resolvido_em is null;

-- guarda quando foi resolvido; reaberto, a data sai
create or replace function public.feedback_resolvido_em() returns trigger language plpgsql as $$
begin
  if new.situacao = 'resolvido' and old.situacao is distinct from 'resolvido' then new.resolvido_em := now();
  elsif new.situacao <> 'resolvido' then new.resolvido_em := null;
  end if;
  return new;
end;
$$;
drop trigger if exists feedback_resolvido_em on public.feedback;
create trigger feedback_resolvido_em before update on public.feedback for each row execute function public.feedback_resolvido_em();

-- a lista do administrador passa a trazer as colunas novas (o tipo de retorno mudou: recria)
drop function if exists public.admin_list_feedback();
create function public.admin_list_feedback()
returns table (id bigint, user_name text, email text, tipo text, mensagem text, pagina text, navegador text,
               situacao text, prioridade text, nota text, criado_em timestamptz, resolvido_em timestamptz)
language plpgsql stable security definer set search_path = public as $$
#variable_conflict use_column
begin
  if not is_admin() then raise exception 'Apenas o administrador.' using errcode = '42501'; end if;
  return query
    select f.id, p.username, u.email::text, f.tipo, f.mensagem, f.pagina, f.navegador,
           f.situacao, f.prioridade, f.nota, f.criado_em, f.resolvido_em
    from feedback f
    left join profiles p on p.id = f.owner
    left join auth.users u on u.id = f.owner
    order by f.criado_em desc;
end;
$$;
revoke all on function public.admin_list_feedback() from public, anon;
grant execute on function public.admin_list_feedback() to authenticated;

notify pgrst, 'reload schema';
