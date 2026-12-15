-- Reino do Xadrez: painel de feedback do administrador com o e-mail de quem enviou
-- (para o botão "Responder" nas dúvidas). Só o administrador recebe o e-mail.
-- Rode este arquivo inteiro uma vez no SQL Editor do Supabase (depois do 05-alunos-notas-feedback.sql).
-- Pode rodar de novo: nada é apagado. Enquanto não for rodado, o painel funciona, mas sem o botão Responder.

-- o tipo de retorno mudou (coluna email nova): é preciso recriar a função
drop function if exists public.admin_list_feedback();
create function public.admin_list_feedback()
returns table (id bigint, user_name text, email text, tipo text, mensagem text, pagina text, navegador text, situacao text, criado_em timestamptz)
language plpgsql stable security definer set search_path = public as $$
#variable_conflict use_column
begin
  if not is_admin() then raise exception 'Apenas o administrador.' using errcode = '42501'; end if;
  return query
    select f.id, p.username, u.email::text, f.tipo, f.mensagem, f.pagina, f.navegador, f.situacao, f.criado_em
    from feedback f
    left join profiles p on p.id = f.owner
    left join auth.users u on u.id = f.owner
    order by f.criado_em desc;
end;
$$;
revoke all on function public.admin_list_feedback() from public, anon;
grant execute on function public.admin_list_feedback() to authenticated;

notify pgrst, 'reload schema';
