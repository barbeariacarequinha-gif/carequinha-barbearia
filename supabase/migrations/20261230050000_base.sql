-- Carequinha Barbearia: agenda, clientes, planos, estoque, caixa e comissões
-- Quem manda: "dono" vê e muda tudo. "func" vê a própria agenda e a própria comissão.
create extension if not exists btree_gist with schema extensions;
create schema if not exists privado;
revoke all on schema privado from public, anon;
grant usage on schema privado to authenticated;

-- ---------- tabelas ----------
create table public.equipe (
  id uuid primary key default gen_random_uuid(),
  user_id uuid unique references auth.users (id) on delete set null,
  papel text not null default 'func' check (papel in ('dono', 'func')),
  nome text not null check (char_length(btrim(nome)) between 2 and 60),
  funcao text not null default 'Barbeiro' check (char_length(funcao) <= 60),
  foto text,
  almoco_ini int, almoco_fim int,
  ativo boolean not null default true,
  ordem int not null default 10,
  criado_em timestamptz not null default now(),
  check ((almoco_ini is null and almoco_fim is null) or (almoco_ini >= 0 and almoco_fim <= 1440 and almoco_fim > almoco_ini))
);
create table public.comissao_regra (
  barbeiro_id uuid primary key references public.equipe (id) on delete cascade,
  corte numeric(5,2) not null default 0 check (corte between 0 and 100),
  plano numeric(5,2) not null default 0 check (plano between 0 and 100)
);
create table public.config (
  id int primary key default 1 check (id = 1),
  horario jsonb not null
);
create table public.servicos (
  id text primary key default gen_random_uuid()::text,
  nome text not null check (char_length(btrim(nome)) between 2 and 60),
  cat text not null default 'cb' check (cat in ('cb', 'cu', 'tr')),
  preco numeric(10,2) not null check (preco > 0),
  dur int not null check (dur between 5 and 300),
  img text, ativo boolean not null default true, ordem int not null default 100
);
create table public.planos (
  id text primary key default gen_random_uuid()::text,
  nome text not null check (char_length(btrim(nome)) between 3 and 60),
  preco numeric(10,2) not null check (preco > 0),
  usos int not null check (usos between 1 and 31),
  inc text[] not null check (cardinality(inc) > 0),
  dias int[] not null check (cardinality(dias) > 0 and dias <@ array[0,1,2,3,4,5,6]),
  ativo boolean not null default true, ordem int not null default 100
);
create table public.clientes (
  id uuid primary key default gen_random_uuid(),
  nome text not null check (char_length(btrim(nome)) between 2 and 80),
  zap text unique check (zap ~ '^\d{10,11}$'),
  nota text not null default '' check (char_length(nota) <= 1000),
  criado_em timestamptz not null default now()
);
-- preço, usos, dias e serviços ficam gravados na assinatura: mudar o plano não mexe em quem já pagou
create table public.assinaturas (
  id uuid primary key default gen_random_uuid(),
  cliente_id uuid not null references public.clientes (id),
  plano_id text references public.planos (id) on delete set null,
  nome text not null, preco numeric(10,2) not null, usos int not null, inc text[] not null, dias int[] not null,
  usados int not null default 0, desde date not null, vence date not null,
  forma text not null check (forma in ('pix', 'cartao', 'dinheiro')),
  status text not null default 'ativa' check (status in ('ativa', 'encerrada')),
  criado_em timestamptz not null default now(),
  check (usados between 0 and usos)
);
create unique index assinaturas_uma_ativa on public.assinaturas (cliente_id) where status = 'ativa';
create table public.agenda (
  id uuid primary key default gen_random_uuid(),
  barbeiro_id uuid not null references public.equipe (id),
  dia date not null,
  ini int not null check (ini >= 0),
  dur int not null check (dur between 5 and 1440),
  status text not null default 'marcado' check (status in ('marcado', 'cadeira', 'ok', 'falta', 'bloqueio')),
  cliente_id uuid references public.clientes (id),
  servicos text[] not null default '{}',
  assinatura_id uuid references public.assinaturas (id),
  motivo text check (char_length(motivo) <= 120),
  valor numeric(10,2) not null default 0, forma text check (forma in ('pix', 'cartao', 'dinheiro', 'plano')),
  com_corte numeric(10,2) not null default 0, com_plano numeric(10,2) not null default 0,
  iniciado_em timestamptz, finalizado_em timestamptz, criado_em timestamptz not null default now(),
  check (ini + dur <= 1440),
  check ((status = 'bloqueio' and cliente_id is null) or (status <> 'bloqueio' and cliente_id is not null)),
  check (status = 'bloqueio' or assinatura_id is not null or cardinality(servicos) > 0),
  -- o banco não deixa dois clientes no mesmo horário do mesmo barbeiro
  constraint agenda_sem_choque exclude using gist (barbeiro_id with =, dia with =, int4range(ini, ini + dur) with &&) where (status <> 'falta')
);
create unique index agenda_uma_cadeira on public.agenda (barbeiro_id) where status = 'cadeira';
create index agenda_dia on public.agenda (dia, barbeiro_id);
create index agenda_cliente on public.agenda (cliente_id);
create index agenda_assinatura on public.agenda (assinatura_id) where assinatura_id is not null;
create index assinaturas_plano on public.assinaturas (plano_id);
create table public.almoco_livre (
  barbeiro_id uuid not null references public.equipe (id) on delete cascade, dia date not null, primary key (barbeiro_id, dia)
);
create table public.produtos (
  id uuid primary key default gen_random_uuid(),
  tipo text not null default 'venda' check (tipo in ('venda', 'fer', 'mat')),
  nome text not null check (char_length(btrim(nome)) between 2 and 80),
  det text not null default '' check (char_length(det) <= 160),
  valor numeric(10,2) not null default 0 check (valor >= 0),
  estoque int not null default 0 check (estoque >= 0),
  foto text, ativo boolean not null default true, criado_em timestamptz not null default now()
);
create table public.movimentos (
  id uuid primary key default gen_random_uuid(),
  tipo text not null check (tipo in ('e', 's')),
  dia date not null default (now() at time zone 'America/Sao_Paulo')::date,
  descricao text not null check (char_length(btrim(descricao)) between 2 and 160),
  valor numeric(10,2) not null check (valor > 0),
  forma text not null check (forma in ('pix', 'cartao', 'dinheiro')),
  cat text not null default 'Avulso',
  origem text not null default 'manual' check (origem in ('manual', 'plano', 'produto', 'comissao')),
  criado_em timestamptz not null default now()
);
create index movimentos_dia on public.movimentos (dia);
create table public.comissoes_pagas (
  id uuid primary key default gen_random_uuid(),
  barbeiro_id uuid not null references public.equipe (id), mes text not null check (mes ~ '^\d{4}-\d{2}$'),
  valor numeric(10,2) not null check (valor > 0), pago_em timestamptz not null default now()
);
create index comissoes_pagas_barbeiro on public.comissoes_pagas (barbeiro_id, mes);
create table public.mensagens (id text primary key, nome text not null, quando text not null, texto text not null check (char_length(texto) between 5 and 800), ordem int not null default 0);

-- ---------- quem é quem ----------
create function privado.hoje() returns date language sql stable set search_path = '' as $$ select (now() at time zone 'America/Sao_Paulo')::date $$;
create function privado.eu() returns uuid language sql stable security definer set search_path = '' as $$ select id from public.equipe where user_id = (select auth.uid()) and (ativo or papel = 'dono') $$;
create function privado.dono() returns boolean language sql stable security definer set search_path = '' as $$ select exists (select 1 from public.equipe where user_id = (select auth.uid()) and papel = 'dono') $$;
create function privado.pode(b uuid) returns boolean language sql stable set search_path = '' as $$ select privado.dono() or b = privado.eu() $$;
revoke all on all functions in schema privado from public, anon;
grant execute on all functions in schema privado to authenticated;

-- ---------- regras do plano ao marcar ----------
create function privado.confere_plano() returns trigger language plpgsql security definer set search_path = '' as $$
declare a public.assinaturas; r int;
begin
  if new.assinatura_id is null or new.status not in ('marcado', 'cadeira') then return new; end if;
  if tg_op = 'UPDATE' and new.assinatura_id is not distinct from old.assinatura_id and new.dia = old.dia then return new; end if;
  select * into a from public.assinaturas where id = new.assinatura_id for update;
  if a.cliente_id is distinct from new.cliente_id then raise exception 'Esse plano é de outro cliente' using errcode = 'P0001'; end if;
  if a.status <> 'ativa' or a.vence < new.dia then raise exception 'O plano não vale nesse dia' using errcode = 'P0001'; end if;
  if not (extract(dow from new.dia)::int = any (a.dias)) then raise exception 'O plano não vale nesse dia da semana' using errcode = 'P0001'; end if;
  select count(*) into r from public.agenda where assinatura_id = a.id and status in ('marcado', 'cadeira') and id <> new.id;
  if a.usados + r >= a.usos then raise exception 'Já usou ou marcou todos os usos do plano' using errcode = 'P0001'; end if;
  return new;
end $$;
create trigger agenda_plano before insert or update on public.agenda for each row execute function privado.confere_plano();

-- ---------- ações que mexem em dinheiro ou contagem ----------
create function public.iniciar_atendimento(p_id uuid) returns void language plpgsql security definer set search_path = '' as $$
declare g public.agenda;
begin
  select * into g from public.agenda where id = p_id for update;
  if g.id is null or not privado.pode(g.barbeiro_id) then raise exception 'Sem permissão' using errcode = '42501'; end if;
  if g.status <> 'marcado' then raise exception 'Esse horário já mudou' using errcode = 'P0001'; end if;
  if exists (select 1 from public.agenda where barbeiro_id = g.barbeiro_id and status = 'cadeira') then raise exception 'Finalize quem está na cadeira antes' using errcode = 'P0001'; end if;
  update public.agenda set status = 'cadeira', iniciado_em = now() where id = p_id;
end $$;
create function public.finalizar_atendimento(p_id uuid, p_forma text) returns void language plpgsql security definer set search_path = '' as $$
declare g public.agenda; a public.assinaturas; c public.comissao_regra; v numeric := 0;
begin
  select * into g from public.agenda where id = p_id for update;
  if g.id is null or not privado.pode(g.barbeiro_id) then raise exception 'Sem permissão' using errcode = '42501'; end if;
  if g.status <> 'cadeira' then raise exception 'Esse atendimento já foi finalizado' using errcode = 'P0001'; end if;
  select coalesce(sum(s.preco), 0) into v from unnest(g.servicos) x join public.servicos s on s.id = x;
  if v > 0 and coalesce(p_forma, '') not in ('pix', 'cartao', 'dinheiro') then raise exception 'Escolha como pagou' using errcode = 'P0001'; end if;
  select * into c from public.comissao_regra where barbeiro_id = g.barbeiro_id;
  if g.assinatura_id is not null then
    update public.assinaturas set usados = usados + 1 where id = g.assinatura_id and usados < usos returning * into a;
    if a.id is null then raise exception 'O plano já não tem usos' using errcode = 'P0001'; end if;
  end if;
  update public.agenda set status = 'ok', valor = v, forma = case when v > 0 then p_forma else 'plano' end, finalizado_em = now(),
    com_corte = round(v * coalesce(c.corte, 0) / 100, 2),
    com_plano = case when a.id is null then 0 else round(a.preco * coalesce(c.plano, 0) / 100 / a.usos, 2) end
  where id = p_id;
end $$;
create function public.anotar_falta(p_id uuid) returns void language plpgsql security definer set search_path = '' as $$
declare g public.agenda;
begin
  select * into g from public.agenda where id = p_id for update;
  if g.id is null or not privado.pode(g.barbeiro_id) then raise exception 'Sem permissão' using errcode = '42501'; end if;
  if g.status <> 'marcado' then raise exception 'Esse horário já mudou' using errcode = 'P0001'; end if;
  update public.agenda set status = 'falta' where id = p_id;
end $$;
create function public.desfazer_atendimento(p_id uuid) returns void language plpgsql security definer set search_path = '' as $$
declare g public.agenda;
begin
  if not privado.dono() then raise exception 'Só o dono pode desfazer' using errcode = '42501'; end if;
  select * into g from public.agenda where id = p_id for update;
  if g.id is null or g.status not in ('ok', 'falta', 'cadeira') then raise exception 'Esse horário já mudou' using errcode = 'P0001'; end if;
  if g.status = 'ok' and g.assinatura_id is not null then update public.assinaturas set usados = greatest(0, usados - 1) where id = g.assinatura_id; end if;
  update public.agenda set status = 'marcado', valor = 0, forma = null, com_corte = 0, com_plano = 0, iniciado_em = null, finalizado_em = null where id = p_id;
end $$;
create function public.assinar_plano(p_cliente uuid, p_plano text, p_forma text) returns uuid language plpgsql security definer set search_path = '' as $$
declare p public.planos; n text; r uuid; h date := privado.hoje();
begin
  if not privado.dono() then raise exception 'Só o dono pode vender plano' using errcode = '42501'; end if;
  select * into p from public.planos where id = p_plano and ativo;
  select nome into n from public.clientes where id = p_cliente;
  if p.id is null or n is null then raise exception 'Confira o cliente e o plano' using errcode = 'P0001'; end if;
  update public.assinaturas set status = 'encerrada' where cliente_id = p_cliente and status = 'ativa';
  insert into public.assinaturas (cliente_id, plano_id, nome, preco, usos, inc, dias, desde, vence, forma) values (p_cliente, p.id, p.nome, p.preco, p.usos, p.inc, p.dias, h, h + 30, p_forma) returning id into r;
  insert into public.movimentos (tipo, dia, descricao, valor, forma, cat, origem) values ('e', h, 'Plano ' || lower(p.nome) || ', ' || n, p.preco, p_forma, 'Plano', 'plano');
  return r;
end $$;
create function public.vender_produto(p_produto uuid, p_qtd int, p_forma text) returns void language plpgsql security definer set search_path = '' as $$
declare p public.produtos;
begin
  if not privado.dono() then raise exception 'Só o dono pode vender por aqui' using errcode = '42501'; end if;
  if p_qtd is null or p_qtd < 1 then raise exception 'Confira a quantidade' using errcode = 'P0001'; end if;
  update public.produtos set estoque = estoque - p_qtd where id = p_produto and tipo = 'venda' and ativo and estoque >= p_qtd returning * into p;
  if p.id is null then raise exception 'Não tem essa quantidade no estoque' using errcode = 'P0001'; end if;
  insert into public.movimentos (tipo, dia, descricao, valor, forma, cat, origem) values ('e', privado.hoje(), case when p_qtd > 1 then p_qtd || ' ' else '' end || p.nome, p.valor * p_qtd, p_forma, 'Produto', 'produto');
end $$;
create function public.pagar_comissao(p_barbeiro uuid, p_mes text) returns numeric language plpgsql security definer set search_path = '' as $$
declare t numeric; n text;
begin
  if not privado.dono() then raise exception 'Só o dono pode pagar' using errcode = '42501'; end if;
  select nome into n from public.equipe where id = p_barbeiro for update;
  select coalesce(sum(com_corte + com_plano), 0) into t from public.agenda where barbeiro_id = p_barbeiro and status = 'ok' and to_char(dia, 'YYYY-MM') = p_mes;
  t := t - coalesce((select sum(valor) from public.comissoes_pagas where barbeiro_id = p_barbeiro and mes = p_mes), 0);
  if n is null or t <= 0 then raise exception 'Não tem comissão a pagar' using errcode = 'P0001'; end if;
  insert into public.comissoes_pagas (barbeiro_id, mes, valor) values (p_barbeiro, p_mes, t);
  insert into public.movimentos (tipo, dia, descricao, valor, forma, cat, origem) values ('s', privado.hoje(), 'Comissão, ' || n, t, 'pix', 'Comissão', 'comissao');
  return t;
end $$;

-- resumo de cada cliente (cada um enxerga só o que a regra dele deixa)
create view public.clientes_resumo with (security_invoker = true) as
  select c.id, c.nome, c.zap, c.nota, count(g.id)::int as visitas, coalesce(sum(g.valor), 0) as gasto, max(g.dia) as ultima
  from public.clientes c left join public.agenda g on g.cliente_id = c.id and g.status = 'ok' group by c.id;

-- ---------- permissões ----------
do $$ declare t text; begin
  foreach t in array array['equipe','comissao_regra','config','servicos','planos','clientes','assinaturas','agenda','almoco_livre','produtos','movimentos','comissoes_pagas','mensagens'] loop
    execute format('alter table public.%I enable row level security', t);
    execute format('revoke all on public.%I from anon, authenticated', t);
    execute format('grant select on public.%I to authenticated', t);
  end loop;
end $$;
grant select, update on public.equipe to service_role; -- usado pela função criar-acesso
revoke all on public.clientes_resumo from anon, authenticated; grant select on public.clientes_resumo to authenticated;
grant insert (nome, funcao, foto, almoco_ini, almoco_fim, ordem), update (nome, funcao, foto, almoco_ini, almoco_fim, ativo, ordem) on public.equipe to authenticated;
grant insert, update on public.comissao_regra, public.servicos, public.planos, public.produtos to authenticated;
grant delete on public.produtos to authenticated;
grant update (horario) on public.config to authenticated;
grant update (texto) on public.mensagens to authenticated;
grant insert (nome, zap, nota), update (nome, zap, nota) on public.clientes to authenticated;
grant insert (barbeiro_id, dia, ini, dur, status, cliente_id, servicos, assinatura_id, motivo), update (barbeiro_id, dia, ini, dur, servicos, assinatura_id), delete on public.agenda to authenticated;
grant insert, delete on public.almoco_livre to authenticated;
grant insert (tipo, dia, descricao, valor, forma, cat), delete on public.movimentos to authenticated;

create policy ver on public.equipe for select to authenticated using ((select privado.eu()) is not null);
create policy criar on public.equipe for insert to authenticated with check ((select privado.dono()));
create policy mudar on public.equipe for update to authenticated using ((select privado.dono()) or id = (select privado.eu())) with check ((select privado.dono()) or (id = (select privado.eu()) and ativo));
create policy ver on public.comissao_regra for select to authenticated using ((select privado.dono()) or barbeiro_id = (select privado.eu()));
create policy criar on public.comissao_regra for insert to authenticated with check ((select privado.dono()));
create policy mudar on public.comissao_regra for update to authenticated using ((select privado.dono())) with check ((select privado.dono()));
create policy ver on public.config for select to authenticated using ((select privado.eu()) is not null);
create policy mudar on public.config for update to authenticated using ((select privado.dono())) with check ((select privado.dono()));
create policy ver on public.mensagens for select to authenticated using ((select privado.eu()) is not null);
create policy mudar on public.mensagens for update to authenticated using ((select privado.dono())) with check ((select privado.dono()));
create policy ver on public.servicos for select to authenticated using ((select privado.eu()) is not null);
create policy criar on public.servicos for insert to authenticated with check ((select privado.dono()));
create policy mudar on public.servicos for update to authenticated using ((select privado.dono())) with check ((select privado.dono()));
create policy ver on public.planos for select to authenticated using ((select privado.eu()) is not null);
create policy criar on public.planos for insert to authenticated with check ((select privado.dono()));
create policy mudar on public.planos for update to authenticated using ((select privado.dono())) with check ((select privado.dono()));
create policy ver on public.clientes for select to authenticated using ((select privado.eu()) is not null);
create policy criar on public.clientes for insert to authenticated with check ((select privado.eu()) is not null);
create policy mudar on public.clientes for update to authenticated using ((select privado.eu()) is not null) with check ((select privado.eu()) is not null);
create policy ver on public.assinaturas for select to authenticated using ((select privado.eu()) is not null);
-- o funcionário vê tudo o que é dele e, dos colegas, só de hoje em diante
create policy ver on public.agenda for select to authenticated using ((select privado.dono()) or barbeiro_id = (select privado.eu()) or ((select privado.eu()) is not null and dia >= (select privado.hoje())));
create policy criar on public.agenda for insert to authenticated with check (((select privado.dono()) or barbeiro_id = (select privado.eu())) and status in ('marcado', 'bloqueio'));
create policy mudar on public.agenda for update to authenticated using (((select privado.dono()) or barbeiro_id = (select privado.eu())) and status in ('marcado', 'cadeira')) with check ((select privado.dono()) or barbeiro_id = (select privado.eu()));
create policy apagar on public.agenda for delete to authenticated using (((select privado.dono()) or barbeiro_id = (select privado.eu())) and status in ('marcado', 'bloqueio'));
create policy ver on public.almoco_livre for select to authenticated using ((select privado.eu()) is not null);
create policy criar on public.almoco_livre for insert to authenticated with check ((select privado.dono()) or barbeiro_id = (select privado.eu()));
create policy apagar on public.almoco_livre for delete to authenticated using ((select privado.dono()) or barbeiro_id = (select privado.eu()));
create policy ver on public.produtos for select to authenticated using ((select privado.eu()) is not null);
create policy criar on public.produtos for insert to authenticated with check ((select privado.dono()));
create policy mudar on public.produtos for update to authenticated using ((select privado.dono())) with check ((select privado.dono()));
create policy apagar on public.produtos for delete to authenticated using ((select privado.dono()));
create policy ver on public.movimentos for select to authenticated using ((select privado.dono()));
create policy criar on public.movimentos for insert to authenticated with check ((select privado.dono()));
create policy apagar on public.movimentos for delete to authenticated using ((select privado.dono()) and origem = 'manual');
create policy ver on public.comissoes_pagas for select to authenticated using ((select privado.dono()) or barbeiro_id = (select privado.eu()));

do $$ declare f text; begin
  foreach f in array array['iniciar_atendimento(uuid)','finalizar_atendimento(uuid,text)','anotar_falta(uuid)','desfazer_atendimento(uuid)','assinar_plano(uuid,text,text)','vender_produto(uuid,int,text)','pagar_comissao(uuid,text)'] loop
    execute format('revoke all on function public.%s from public, anon', f); execute format('grant execute on function public.%s to authenticated', f);
  end loop;
end $$;

-- ---------- fotos ----------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types) values ('fotos', 'fotos', true, 1048576, array['image/jpeg']) on conflict (id) do nothing;
create policy fotos_criar on storage.objects for insert to authenticated with check (bucket_id = 'fotos' and (select privado.dono()));
create policy fotos_apagar on storage.objects for delete to authenticated using (bucket_id = 'fotos' and (select privado.dono()));

-- ---------- tempo real ----------
alter publication supabase_realtime add table public.agenda, public.clientes, public.assinaturas, public.equipe, public.config, public.almoco_livre, public.produtos, public.movimentos, public.servicos, public.planos, public.comissoes_pagas, public.comissao_regra;

-- ---------- dados reais da barbearia ----------
insert into public.config (horario) values ('{"0":null,"1":[540,1200],"2":[540,1200],"3":[540,1200],"4":[540,1200],"5":[540,1200],"6":[480,1200]}');
insert into public.servicos (id, nome, cat, preco, dur, img, ordem) values
  ('corte', 'Corte', 'cb', 40, 30, 'img/s-corte.jpg', 1), ('barba', 'Barba', 'cb', 35, 30, 'img/s-barba.jpg', 2), ('bigode', 'Bigode', 'cb', 20, 10, 'img/s-bigode.jpg', 3),
  ('sobr', 'Sobrancelha', 'cu', 13, 10, 'img/s-sobr.jpg', 4), ('nasal', 'Depilação nasal', 'cu', 13, 10, 'img/s-nasal.jpg', 5), ('hidra', 'Hidratação', 'cu', 25, 15, 'img/s-hidra.jpg', 6),
  ('selagem', 'Selagem', 'tr', 90, 60, 'img/s-selagem.jpg', 7), ('luzes', 'Luzes', 'tr', 110, 90, 'img/s-luzes.jpg', 8), ('platinado', 'Platinado', 'tr', 140, 120, 'img/s-platinado.jpg', 9);
insert into public.planos (id, nome, preco, usos, inc, dias, ordem) values
  ('p1', 'Corte', 120, 4, '{corte}', '{1,2,3,4}', 1), ('p2', 'Barba', 90, 4, '{barba}', '{1,2,3,4}', 2),
  ('p3', 'Corte e barba', 150, 4, '{corte,barba}', '{1,2,3,4}', 3), ('p4', 'Corte, barba e sobrancelha', 180, 4, '{corte,barba,sobr}', '{1,2,3,4}', 4);
insert into public.mensagens (id, nome, quando, texto, ordem) values
  ('marcou', 'Horário marcado', 'Depois de marcar na agenda', '{nome}, seu horário na Carequinha está marcado: {dia}, às {hora}, com {barbeiro}. Se não puder vir, avise por aqui.', 1),
  ('antes', 'Lembrete do horário', 'No dia do atendimento', '{nome}, passando para lembrar do seu horário na Carequinha: {dia}, às {hora}. Te espero!', 2),
  ('plano', 'Renovar o plano', 'Quando os usos estão acabando', '{nome}, seu plano na Carequinha está acabando. Quer renovar para o próximo mês?', 3),
  ('clube', 'Oferecer um plano', 'Para quem vem sempre', '{nome}, você vem sempre na Carequinha! Com um plano mensal sai mais em conta. Quer que eu te explique?', 4),
  ('volta', 'Cliente sumido', 'Mais de 30 dias sem vir', '{nome}, já faz um tempo desde o seu último corte. Quer que eu separe um horário para você esta semana?', 5);
