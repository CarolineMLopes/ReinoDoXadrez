-- Login pelo nome de usuário. Pode rodar de novo sem apagar nada.
-- O site manda nome + senha; se a senha estiver certa, a função devolve o e-mail da conta
-- e o site entra normalmente pelo Supabase Auth. Sem a senha certa, o e-mail nunca aparece.
-- Depois de 10 erros seguidos no mesmo nome, em 15 minutos, o login desse nome fica travado por 15 minutos.

create table if not exists public.login_falhas (
  username text not null,
  at timestamptz not null default now()
);
create index if not exists login_falhas_idx on public.login_falhas (username, at);
alter table public.login_falhas enable row level security; -- sem regras: ninguém lê nem grava pela API
revoke all on public.login_falhas from anon, authenticated;

create or replace function public.email_do_login(name text, senha text) returns text
language plpgsql volatile security definer set search_path = public, extensions, auth as $$
declare
  nome text := lower(trim(name));
  mail text;
  hash text;
begin
  delete from public.login_falhas where at < now() - interval '1 day';
  if (select count(*) from public.login_falhas where username = nome and at > now() - interval '15 minutes') >= 10 then
    raise exception 'Muitas tentativas de login.' using errcode = 'P0001';
  end if;
  select u.email::text, u.encrypted_password into mail, hash
    from public.profiles p join auth.users u on u.id = p.id
    where p.username = nome;
  if mail is null or hash is null or hash = '' or hash <> extensions.crypt(senha, hash) then
    insert into public.login_falhas (username) values (nome);
    return null;
  end if;
  delete from public.login_falhas where username = nome;
  return mail;
end;
$$;

revoke all on function public.email_do_login(text, text) from public;
grant execute on function public.email_do_login(text, text) to anon, authenticated;
