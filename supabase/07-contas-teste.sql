-- Cria as 3 contas de teste (uma de cada plano), sem e-mail de verdade.
-- ANTES: rode o 06-planos.sql (ele cria a coluna "plano").
--
-- 1. Troque as três senhas abaixo (8 ou mais caracteres; não use a senha da sua conta).
-- 2. Rode este arquivo inteiro no SQL Editor do Supabase.
-- 3. Entre no site com o nome de usuário (teste.gratuito, teste.essencial ou teste.completo) e a senha.
--
-- Pode rodar de novo: conta que já existe é pulada (a senha dela não muda).
-- Para apagar uma conta de teste: painel Professores do site, botão Excluir.

do $$
declare
  contas text[][] := array[
    -- nome de usuário      senha                         plano
    ['teste.gratuito',  'TROQUE-ESTA-SENHA-1',  'gratuito'],
    ['teste.essencial', 'TROQUE-ESTA-SENHA-2',  'essencial'],
    ['teste.completo',  'TROQUE-ESTA-SENHA-3',  'completo']
  ];
  i int;
  nome text; senha text; plano_escolhido text; mail text;
  uid uuid;
begin
  if not exists (select 1 from information_schema.columns where table_schema = 'public' and table_name = 'profiles' and column_name = 'plano') then
    raise exception 'Rode primeiro o arquivo 06-planos.sql.';
  end if;

  for i in 1 .. array_length(contas, 1) loop
    nome := contas[i][1]; senha := contas[i][2]; plano_escolhido := contas[i][3];
    mail := nome || '@teste.invalid';

    if senha like 'TROQUE-ESTA-SENHA%' then
      raise exception 'Troque a senha da conta % antes de rodar.', nome;
    end if;
    if length(senha) < 8 then
      raise exception 'A senha da conta % precisa ter pelo menos 8 caracteres.', nome;
    end if;

    if exists (select 1 from public.profiles where username = nome) then
      raise notice 'A conta % já existe: pulada.', nome;
      continue;
    end if;

    uid := gen_random_uuid();
    -- conta já confirmada; o perfil (com o plano) é criado pelo gatilho do cadastro
    insert into auth.users (instance_id, id, aud, role, email, encrypted_password, email_confirmed_at,
                            raw_app_meta_data, raw_user_meta_data, created_at, updated_at,
                            confirmation_token, recovery_token, email_change, email_change_token_new)
    values ('00000000-0000-0000-0000-000000000000', uid, 'authenticated', 'authenticated', mail,
            extensions.crypt(senha, extensions.gen_salt('bf')), now(),
            '{"provider": "email", "providers": ["email"]}'::jsonb,
            jsonb_build_object('username', nome, 'plano', plano_escolhido, 'teste', true),
            now(), now(), '', '', '', '');
    insert into auth.identities (provider_id, user_id, identity_data, provider, last_sign_in_at, created_at, updated_at)
    values (uid::text, uid, jsonb_build_object('sub', uid::text, 'email', mail, 'email_verified', true), 'email', now(), now(), now());
    -- garante o plano, mesmo se o gatilho for de uma versão antiga
    update public.profiles set plano = plano_escolhido where id = uid;
    raise notice 'Conta % criada no plano %.', nome, plano_escolhido;
  end loop;
end $$;

-- confira: as 3 contas e o plano de cada uma
select username, plano, created_at from public.profiles where username like 'teste.%' order by username;
