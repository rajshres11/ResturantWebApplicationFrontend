
do $$ begin
  if not exists (select 1 from pg_type where typname = 'order_status') then
    create type public.order_status as enum ('CREATED','PREPARING','READY','DELIVERED','CANCELLED');
  end if;
end $$;

create table if not exists public.restaurants (
  id bigint primary key generated always as identity,
  name text not null,
  location text not null,
  created_at timestamptz not null default now()
);

create table if not exists public.customers (
  id bigint primary key generated always as identity,
  name text not null,
  email text not null,
  contact text not null unique,
  address text not null default '',
  created_at timestamptz not null default now()
);

create table if not exists public.menu_items (
  id bigint primary key generated always as identity,
  restaurant_id bigint not null references public.restaurants(id) on delete cascade,
  name text not null,
  price integer not null check (price >= 0),
  availability boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.orders (
  id bigint primary key generated always as identity,
  customer_id bigint not null references public.customers(id) on delete cascade,
  total_amount integer not null default 0,
  order_status public.order_status not null default 'CREATED',
  created_at timestamptz not null default now()
);

create table if not exists public.order_items (
  id bigint primary key generated always as identity,
  order_id bigint not null references public.orders(id) on delete cascade,
  item_id bigint not null references public.menu_items(id),
  item_name text not null,
  price integer not null,
  quantity integer not null check (quantity > 0),
  sub_total integer not null
);

grant select, insert, update, delete on public.restaurants  to anon, authenticated;
grant select, insert, update, delete on public.customers    to anon, authenticated;
grant select, insert, update, delete on public.menu_items   to anon, authenticated;
grant select, insert, update, delete on public.orders       to anon, authenticated;
grant select, insert, update, delete on public.order_items  to anon, authenticated;
grant all on public.restaurants  to service_role;
grant all on public.customers    to service_role;
grant all on public.menu_items   to service_role;
grant all on public.orders       to service_role;
grant all on public.order_items  to service_role;

alter table public.restaurants enable row level security;
alter table public.customers   enable row level security;
alter table public.menu_items  enable row level security;
alter table public.orders      enable row level security;
alter table public.order_items enable row level security;

do $$ begin
  if not exists (select 1 from pg_policies where tablename='restaurants' and policyname='public read') then
    create policy "public read"  on public.restaurants  for select using (true);
    create policy "public write" on public.restaurants  for insert with check (true);
    create policy "public edit"  on public.restaurants  for update using (true) with check (true);
  end if;
  if not exists (select 1 from pg_policies where tablename='customers' and policyname='public read') then
    create policy "public read"  on public.customers  for select using (true);
    create policy "public write" on public.customers  for insert with check (true);
    create policy "public edit"  on public.customers  for update using (true) with check (true);
  end if;
  if not exists (select 1 from pg_policies where tablename='menu_items' and policyname='public read') then
    create policy "public read"  on public.menu_items for select using (true);
    create policy "public write" on public.menu_items for insert with check (true);
    create policy "public edit"  on public.menu_items for update using (true) with check (true);
  end if;
  if not exists (select 1 from pg_policies where tablename='orders' and policyname='public read') then
    create policy "public read"  on public.orders for select using (true);
    create policy "public write" on public.orders for insert with check (true);
    create policy "public edit"  on public.orders for update using (true) with check (true);
  end if;
  if not exists (select 1 from pg_policies where tablename='order_items' and policyname='public read') then
    create policy "public read"  on public.order_items for select using (true);
    create policy "public write" on public.order_items for insert with check (true);
  end if;
end $$;

create or replace function public.place_order(p_customer_id bigint, p_items jsonb)
returns bigint
language plpgsql
security definer
set search_path = public
as $$
declare
  v_order_id bigint;
  v_total integer := 0;
  v_item record;
  v_menu record;
  v_qty integer;
begin
  if p_customer_id is null then raise exception 'customer_id required'; end if;
  if p_items is null or jsonb_array_length(p_items) = 0 then
    raise exception 'items required';
  end if;

  insert into public.orders(customer_id, total_amount, order_status)
    values (p_customer_id, 0, 'CREATED')
    returning id into v_order_id;

  for v_item in select * from jsonb_array_elements(p_items) as x(value) loop
    v_qty := (v_item.value->>'quantity')::int;
    select * into v_menu from public.menu_items
      where id = (v_item.value->>'itemId')::bigint;
    if not found then raise exception 'item % not found', v_item.value->>'itemId'; end if;
    if not v_menu.availability then raise exception 'item % not available', v_menu.name; end if;

    insert into public.order_items(order_id, item_id, item_name, price, quantity, sub_total)
      values (v_order_id, v_menu.id, v_menu.name, v_menu.price, v_qty, v_menu.price * v_qty);

    v_total := v_total + v_menu.price * v_qty;
  end loop;

  update public.orders set total_amount = v_total where id = v_order_id;
  return v_order_id;
end
$$;

grant execute on function public.place_order(bigint, jsonb) to anon, authenticated;
