-- cor do app, escolhida pelo dono e igual para toda a equipe
alter table public.config add column cor text not null default 'vermelho' check (cor in ('vermelho', 'laranja', 'amarelo', 'verde', 'azul', 'roxo', 'branco'));
grant update (cor) on public.config to authenticated;

-- ofertas: "ofereça tal serviço para quem nunca fez" ou "para quem fez há mais de X dias"
create table public.ofertas (
  id uuid primary key default gen_random_uuid(),
  servico_id text not null references public.servicos (id) on delete cascade,
  quem text not null default 'nunca' check (quem in ('nunca', 'tempo')),
  dias int not null default 30 check (dias between 7 and 365),
  texto text not null check (char_length(btrim(texto)) between 5 and 800),
  criado_em timestamptz not null default now(),
  unique (servico_id, quem)
);
-- quem já foi chamado pelo WhatsApp sai da lista por um tempo
create table public.chamados (
  id uuid primary key default gen_random_uuid(),
  cliente_id uuid not null references public.clientes (id) on delete cascade,
  motivo text not null check (char_length(motivo) between 2 and 60),
  dia date not null default (now() at time zone 'America/Sao_Paulo')::date
);
create index chamados_cliente on public.chamados (cliente_id);
create index chamados_dia on public.chamados (dia);

alter table public.ofertas enable row level security; alter table public.chamados enable row level security;
revoke all on public.ofertas, public.chamados from anon, authenticated;
grant select, delete on public.ofertas to authenticated;
grant insert (servico_id, quem, dias, texto), update (servico_id, quem, dias, texto) on public.ofertas to authenticated;
grant select, insert (cliente_id, motivo) on public.chamados to authenticated;
create policy ver on public.ofertas for select to authenticated using ((select privado.eu()) is not null);
create policy criar on public.ofertas for insert to authenticated with check ((select privado.dono()));
create policy mudar on public.ofertas for update to authenticated using ((select privado.dono())) with check ((select privado.dono()));
create policy apagar on public.ofertas for delete to authenticated using ((select privado.dono()));
create policy ver on public.chamados for select to authenticated using ((select privado.eu()) is not null);
create policy criar on public.chamados for insert to authenticated with check ((select privado.eu()) is not null);

-- última vez que cada cliente fez cada serviço, na barbearia toda (sem valores)
create function public.servicos_feitos() returns jsonb language sql stable security definer set search_path = '' as $$
  select coalesce(jsonb_object_agg(q.c, q.m), '{}'::jsonb) from (
    select z.c, jsonb_object_agg(z.s, z.d) as m from (
      select g.cliente_id as c, x.s, max(g.dia) as d from public.agenda g left join public.assinaturas a on a.id = g.assinatura_id
      cross join lateral unnest(g.servicos || coalesce(a.inc, '{}'::text[])) as x(s) where g.status = 'ok' group by 1, 2) z group by z.c) q
  where (select privado.eu()) is not null
$$;
revoke all on function public.servicos_feitos() from public, anon; grant execute on function public.servicos_feitos() to authenticated;
alter publication supabase_realtime add table public.ofertas, public.chamados;

insert into public.ofertas (servico_id, quem, texto) values ('sobr', 'nunca', '{nome}, na próxima vez que vier na Carequinha, que tal fazer {servico} também? Fica {preco}. Quer que eu já deixe marcado?');
