-- Planos das contas (Gratuito, Essencial, Completo) e contas de teste sem e-mail.
-- Rode este arquivo inteiro uma vez no SQL Editor do Supabase. Pode rodar de novo: nada é apagado.
--
-- • Cada perfil ganha a coluna "plano". As contas que já existem ficam no Completo
--   (continuam vendo tudo, como antes); as novas ficam com o plano escolhido no cadastro.
-- • Ninguém muda o próprio plano: só o administrador, no painel de Administração.
-- • O administrador pode criar contas de teste só com nome de usuário, senha e plano
--   (sem e-mail de verdade: o endereço fica como <usuario>@teste.invalid, que não recebe nada).
-- • Também dá para criar pelo painel do Supabase (Authentication > Users > Add user > Create new user,
--   com "Auto Confirm User" marcado): o nome de usuário vira a parte do e-mail antes do @.

-- ============ Coluna do plano ============
alter table public.profiles add column if not exists plano text not null default 'completo';
alter table public.profiles alter column plano set default 'gratuito';
alter table public.profiles drop constraint if exists profiles_plano_check;
alter table public.profiles add constraint profiles_plano_check check (plano in ('gratuito', 'essencial', 'completo'));

-- ============ Cadastro: guarda o plano escolhido ============
create or replace function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = public as $$
declare
  escolhido text := lower(coalesce(new.raw_user_meta_data ->> 'plano', ''));
begin
  -- sem nome de usuário (conta criada pelo painel do Supabase, em Authentication > Users > Add user),
  -- o nome vira a parte do e-mail antes do @: teste.gratuito@teste.invalid -> teste.gratuito
  insert into profiles (id, username, role, plano)
  values (new.id, lower(trim(coalesce(nullif(new.raw_user_meta_data ->> 'username', ''), split_part(new.email, '@', 1)))), 'professor',
          case when escolhido in ('gratuito', 'essencial', 'completo') then escolhido else 'gratuito' end);
  return new;
end;
$$;

-- ============ Administração: lista com o plano ============
drop function if exists public.admin_list_users();
create or replace function public.admin_list_users()
returns table (user_id uuid, user_name text, email text, user_role text, is_on boolean, created_at timestamptz, last_sign_in_at timestamptz, num_turmas bigint, plano text)
language plpgsql stable security definer set search_path = public, auth as $$
#variable_conflict use_column
begin
  if not is_admin() then raise exception 'Apenas o administrador.' using errcode = '42501'; end if;
  return query
    select p.id, p.username, u.email::text, p.role, p.active, p.created_at, u.last_sign_in_at,
           (select count(*) from public.turmas t where t.owner = p.id), p.plano
    from profiles p join auth.users u on u.id = p.id
    order by p.created_at;
end;
$$;

-- ============ Administração: mudar o plano de uma conta ============
create or replace function public.admin_set_plano(uid uuid, novo text) returns void
language plpgsql security definer set search_path = public as $$
begin
  if not is_admin() then raise exception 'Apenas o administrador.' using errcode = '42501'; end if;
  if novo not in ('gratuito', 'essencial', 'completo') then raise exception 'Plano inválido.'; end if;
  update profiles set plano = novo where id = uid;
end;
$$;

-- ============ Administração: conta de teste sem e-mail ============
create or replace function public.admin_criar_conta_teste(usuario text, senha text, novo_plano text) returns uuid
language plpgsql security definer set search_path = public, extensions, auth as $$
declare
  nome text := lower(trim(usuario));
  mail text := lower(trim(usuario)) || '@teste.invalid';
  uid uuid := gen_random_uuid();
begin
  if not is_admin() then raise exception 'Apenas o administrador.' using errcode = '42501'; end if;
  if nome !~ '^[a-z0-9_.-]{3,30}$' then raise exception 'Nome de usuário: 3 a 30 letras minúsculas, números, ponto, traço ou sublinhado.'; end if;
  if exists (select 1 from profiles where username = nome) then raise exception 'Este nome de usuário já está em uso.'; end if;
  if length(coalesce(senha, '')) < 8 then raise exception 'A senha precisa ter pelo menos 8 caracteres.'; end if;
  if novo_plano not in ('gratuito', 'essencial', 'completo') then raise exception 'Plano inválido.'; end if;

  -- conta já confirmada (não há e-mail para confirmar); o perfil é criado pelo gatilho do cadastro
  insert into auth.users (instance_id, id, aud, role, email, encrypted_password, email_confirmed_at,
                          raw_app_meta_data, raw_user_meta_data, created_at, updated_at,
                          confirmation_token, recovery_token, email_change, email_change_token_new)
  values ('00000000-0000-0000-0000-000000000000', uid, 'authenticated', 'authenticated', mail,
          crypt(senha, gen_salt('bf')), now(),
          '{"provider": "email", "providers": ["email"]}'::jsonb,
          jsonb_build_object('username', nome, 'plano', novo_plano, 'teste', true),
          now(), now(), '', '', '', '');
  insert into auth.identities (provider_id, user_id, identity_data, provider, last_sign_in_at, created_at, updated_at)
  values (uid::text, uid, jsonb_build_object('sub', uid::text, 'email', mail, 'email_verified', true), 'email', now(), now(), now());
  return uid;
end;
$$;

revoke all on function public.admin_list_users() from public, anon;
revoke all on function public.admin_set_plano(uuid, text) from public, anon;
revoke all on function public.admin_criar_conta_teste(text, text, text) from public, anon;
grant execute on function public.admin_list_users() to authenticated;
grant execute on function public.admin_set_plano(uuid, text) to authenticated;
grant execute on function public.admin_criar_conta_teste(text, text, text) to authenticated;

-- avisa a API do Supabase que há funções novas (sem isto, o site pode levar alguns minutos para enxergá-las)
notify pgrst, 'reload schema';
