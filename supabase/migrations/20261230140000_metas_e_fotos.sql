-- metas do mês: sem barbeiro = faturamento da barbearia (só o dono vê); com barbeiro = a meta dele
create table public.metas (
  id uuid primary key default gen_random_uuid(),
  barbeiro_id uuid references public.equipe (id) on delete cascade,
  valor numeric(10,2) not null check (valor > 0),
  constraint metas_uma unique nulls not distinct (barbeiro_id)
);
-- fotos do corte: o arquivo fica num balde fechado, aqui fica de quem é
create table public.fotos_corte (
  id uuid primary key default gen_random_uuid(),
  cliente_id uuid not null references public.clientes (id) on delete cascade,
  barbeiro_id uuid references public.equipe (id) on delete set null default privado.eu(),
  arquivo text not null unique check (arquivo ~ '^[0-9a-f-]{36}\.jpg$'),
  dia date not null default (now() at time zone 'America/Sao_Paulo')::date,
  criado_em timestamptz not null default now()
);
create index fotos_corte_cliente on public.fotos_corte (cliente_id);
create index fotos_corte_barbeiro on public.fotos_corte (barbeiro_id);

alter table public.metas enable row level security; alter table public.fotos_corte enable row level security;
revoke all on public.metas, public.fotos_corte from anon, authenticated;
grant select, delete on public.metas, public.fotos_corte to authenticated;
grant insert (barbeiro_id, valor), update (barbeiro_id, valor) on public.metas to authenticated;
grant insert (cliente_id, arquivo) on public.fotos_corte to authenticated;
create policy ver on public.metas for select to authenticated using ((select privado.dono()) or barbeiro_id = (select privado.eu()));
create policy criar on public.metas for insert to authenticated with check ((select privado.dono()));
create policy mudar on public.metas for update to authenticated using ((select privado.dono())) with check ((select privado.dono()));
create policy apagar on public.metas for delete to authenticated using ((select privado.dono()));
create policy ver on public.fotos_corte for select to authenticated using ((select privado.eu()) is not null);
create policy criar on public.fotos_corte for insert to authenticated with check ((select privado.eu()) is not null);
create policy apagar on public.fotos_corte for delete to authenticated using ((select privado.dono()) or barbeiro_id = (select privado.eu()));

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types) values ('cortes', 'cortes', false, 1048576, array['image/jpeg']) on conflict (id) do nothing;
create policy cortes_ver on storage.objects for select to authenticated using (bucket_id = 'cortes' and (select privado.eu()) is not null);
create policy cortes_criar on storage.objects for insert to authenticated with check (bucket_id = 'cortes' and (select privado.eu()) is not null);
create policy cortes_apagar on storage.objects for delete to authenticated using (bucket_id = 'cortes' and ((select privado.dono()) or ((select privado.eu()) is not null and owner_id = (select auth.uid())::text)));
alter publication supabase_realtime add table public.metas, public.fotos_corte;
