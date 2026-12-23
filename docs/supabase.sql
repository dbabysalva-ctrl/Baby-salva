-- =====================================================================
-- D'BABY SALVA · GUÍA DEL BACKEND (léela antes de tocar código o SQL)
-- =====================================================================
-- APP: HTML + JS sin framework, con supabase-js. Proyecto cmgsbjqkzxpotpkzjicd.
--   index.html = tienda pública · admin.html = panel (pedidos, productos)
--   erp.html + erp.js = "Mi negocio" (ventas en puesto, gastos, compras, stock)
-- ROLES: anon = visitante y cliente. authenticated + fila en admins = dueño
--   (is_admin()). Los clientes NO usan Supabase Auth: usan customers +
--   customer_sessions (token) a través de funciones SECURITY DEFINER.
-- CATÁLOGO: categories > products > product_variants (talla, color, price,
--   cost, stock, min_stock) y product_images.
-- PEDIDO WEB: create_order descuenta stock y reserva por
--   store_settings.reservation_hours > attach_payment_proof (captura) >
--   review_payment (admin aprueba o rechaza) > preparando, enviado, entregado.
--   expire_unpaid_orders cancela los impagos vencidos; el trigger
--   restock_on_cancel devuelve el stock al cancelar.
-- VENTA EN PUESTO: erp_register_sale > pos_sales + pos_sale_items, descuenta
--   stock y anota en ledger (source='venta'). erp_void_sale la deshace.
-- COMPRAS: purchases + purchase_items. erp_receive_purchase suma stock,
--   actualiza costo y anota el gasto en ledger.
-- CAJA: ledger (kind = 'ingreso' | 'gasto').
-- IMÁGENES: product-images (público) y payment-proofs (privado).
--
-- PENDIENTES CONOCIDOS (2026-12-22)
--   1. anon puede leer product_variants.cost. Arreglo: ocultar-costos.sql
--      (no estaba aplicado en la última revisión).
--   2. erp_close_week borra ledger y compras cerradas, pero busca las tablas
--      sales/sale_items y las reales son pos_sales/pos_sale_items, así que
--      las ventas del puesto se conservan. No cambiar sin preguntar al dueño.
--
-- REGLAS: este archivo es un reflejo de la estructura, sin datos, para un
--   proyecto nuevo y vacío. No ejecutarlo en producción. Los cambios van en
--   migraciones pequeñas y con permiso del dueño. No incluye los GRANT.
-- =====================================================================
-- D'Baby Salva · esquema de la base (generado desde Supabase, 2026-12-22)
-- Solo estructura, sin datos. Para un proyecto NUEVO y vacío; no lo ejecutes en producción.
set check_function_bodies = off;
create extension if not exists pgcrypto with schema extensions;
create sequence if not exists public.order_code_seq;

create table public.admins (
  user_id uuid not null
);

create table public.categories (
  id uuid not null default gen_random_uuid(),
  name text not null,
  slug text not null,
  parent_id uuid,
  image_url text,
  sort_order integer not null default 0,
  is_active boolean not null default true
);

create table public.customer_sessions (
  token uuid not null default gen_random_uuid(),
  customer_id uuid not null,
  expires_at timestamp with time zone not null default (now() + '60 days'::interval)
);

create table public.customers (
  id uuid not null default gen_random_uuid(),
  phone text not null,
  name text not null,
  email text,
  pass_hash text not null,
  failed_attempts integer not null default 0,
  locked_until timestamp with time zone,
  created_at timestamp with time zone not null default now()
);

create table public.ledger (
  id uuid not null default gen_random_uuid(),
  entry_date date not null default CURRENT_DATE,
  kind text not null,
  category text not null,
  amount numeric(10,2) not null,
  method text,
  note text,
  source text not null default 'manual'::text,
  source_id uuid,
  created_at timestamp with time zone not null default now(),
  cost numeric(10,2) not null default 0
);

create table public.order_items (
  id uuid not null default gen_random_uuid(),
  order_id uuid not null,
  variant_id uuid,
  product_name text not null,
  size text not null,
  color text not null,
  unit_price numeric(10,2) not null,
  quantity integer not null
);

create table public.orders (
  id uuid not null default gen_random_uuid(),
  code text not null default ('DBS-'::text || nextval('public.order_code_seq'::regclass)),
  access_token uuid not null default gen_random_uuid(),
  status text not null default 'pendiente_pago'::text,
  customer_name text not null,
  customer_phone text not null,
  customer_email text,
  address text not null,
  address_reference text,
  notes text,
  shipping_zone_id uuid,
  subtotal numeric(10,2) not null,
  shipping_cost numeric(10,2) not null,
  total numeric(10,2) not null,
  tracking_info text,
  admin_note text,
  expires_at timestamp with time zone not null,
  created_at timestamp with time zone not null default now(),
  recipient_dni text,
  dest_department text,
  dest_city text,
  dest_agency text,
  customer_id uuid
);

create table public.payment_proofs (
  id uuid not null default gen_random_uuid(),
  order_id uuid not null,
  file_path text not null,
  status text not null default 'pendiente'::text,
  review_note text,
  reviewed_at timestamp with time zone,
  created_at timestamp with time zone not null default now()
);

create table public.pos_sale_items (
  id uuid not null default gen_random_uuid(),
  sale_id uuid not null,
  variant_id uuid not null,
  qty integer not null,
  unit_price numeric(10,2) not null,
  unit_cost numeric(10,2) not null default 0
);

create table public.pos_sales (
  id uuid not null default gen_random_uuid(),
  total numeric(10,2) not null default 0,
  payment_method text not null default 'Efectivo'::text,
  note text,
  created_at timestamp with time zone not null default now()
);

create table public.product_images (
  id uuid not null default gen_random_uuid(),
  product_id uuid not null,
  variant_color text,
  url text not null,
  sort_order integer not null default 0
);

create table public.product_variants (
  id uuid not null default gen_random_uuid(),
  product_id uuid not null,
  size text not null,
  color text not null,
  color_hex text,
  sku text,
  price numeric(10,2) not null,
  stock integer not null default 0,
  is_active boolean not null default true,
  cost numeric(10,2) not null default 0,
  min_stock integer not null default 2
);

create table public.products (
  id uuid not null default gen_random_uuid(),
  category_id uuid,
  name text not null,
  slug text not null,
  description text,
  material text,
  is_active boolean not null default true,
  is_featured boolean not null default false,
  created_at timestamp with time zone not null default now()
);

create table public.purchase_items (
  id uuid not null default gen_random_uuid(),
  purchase_id uuid not null,
  variant_id uuid not null,
  qty integer not null,
  unit_cost numeric(10,2) not null default 0
);

create table public.purchases (
  id uuid not null default gen_random_uuid(),
  supplier_id uuid,
  status text not null default 'pendiente'::text,
  total numeric(10,2) not null default 0,
  note text,
  created_at timestamp with time zone not null default now(),
  received_at timestamp with time zone
);

create table public.shipping_zones (
  id uuid not null default gen_random_uuid(),
  name text not null,
  cost numeric(10,2) not null,
  free_over numeric(10,2),
  is_active boolean not null default true
);

create table public.store_settings (
  id integer not null default 1,
  store_name text not null default 'D''Baby Salva'::text,
  whatsapp text not null,
  yape_number text not null,
  yape_holder text not null,
  plin_number text,
  reservation_hours integer not null default 24,
  payment_instructions text,
  erp_closed_at timestamp with time zone
);

create table public.suppliers (
  id uuid not null default gen_random_uuid(),
  name text not null,
  phone text,
  notes text,
  created_at timestamp with time zone not null default now(),
  maps_url text,
  link text
);

alter table public.admins add constraint admins_pkey PRIMARY KEY (user_id);
alter table public.categories add constraint categories_pkey PRIMARY KEY (id);
alter table public.categories add constraint categories_slug_key UNIQUE (slug);
alter table public.customer_sessions add constraint customer_sessions_pkey PRIMARY KEY (token);
alter table public.customers add constraint customers_phone_key UNIQUE (phone);
alter table public.customers add constraint customers_pkey PRIMARY KEY (id);
alter table public.ledger add constraint ledger_amount_check CHECK ((amount > (0)::numeric));
alter table public.ledger add constraint ledger_kind_check CHECK ((kind = ANY (ARRAY['ingreso'::text, 'gasto'::text])));
alter table public.ledger add constraint ledger_pkey PRIMARY KEY (id);
alter table public.order_items add constraint order_items_pkey PRIMARY KEY (id);
alter table public.order_items add constraint order_items_quantity_check CHECK ((quantity > 0));
alter table public.orders add constraint orders_access_token_key UNIQUE (access_token);
alter table public.orders add constraint orders_code_key UNIQUE (code);
alter table public.orders add constraint orders_pkey PRIMARY KEY (id);
alter table public.orders add constraint orders_status_check CHECK ((status = ANY (ARRAY['pendiente_pago'::text, 'comprobante_recibido'::text, 'pagado'::text, 'preparando'::text, 'enviado'::text, 'entregado'::text, 'cancelado'::text])));
alter table public.payment_proofs add constraint payment_proofs_pkey PRIMARY KEY (id);
alter table public.payment_proofs add constraint payment_proofs_status_check CHECK ((status = ANY (ARRAY['pendiente'::text, 'aprobado'::text, 'rechazado'::text])));
alter table public.pos_sale_items add constraint pos_sale_items_pkey PRIMARY KEY (id);
alter table public.pos_sale_items add constraint pos_sale_items_qty_check CHECK ((qty > 0));
alter table public.pos_sales add constraint pos_sales_pkey PRIMARY KEY (id);
alter table public.product_images add constraint product_images_pkey PRIMARY KEY (id);
alter table public.product_variants add constraint product_variants_pkey PRIMARY KEY (id);
alter table public.product_variants add constraint product_variants_price_check CHECK ((price >= (0)::numeric));
alter table public.product_variants add constraint product_variants_product_id_size_color_key UNIQUE (product_id, size, color);
alter table public.product_variants add constraint product_variants_sku_key UNIQUE (sku);
alter table public.product_variants add constraint product_variants_stock_check CHECK ((stock >= 0));
alter table public.products add constraint products_pkey PRIMARY KEY (id);
alter table public.products add constraint products_slug_key UNIQUE (slug);
alter table public.purchase_items add constraint purchase_items_pkey PRIMARY KEY (id);
alter table public.purchase_items add constraint purchase_items_qty_check CHECK ((qty > 0));
alter table public.purchases add constraint purchases_pkey PRIMARY KEY (id);
alter table public.purchases add constraint purchases_status_check CHECK ((status = ANY (ARRAY['pendiente'::text, 'recibida'::text, 'cancelada'::text])));
alter table public.shipping_zones add constraint shipping_zones_cost_check CHECK ((cost >= (0)::numeric));
alter table public.shipping_zones add constraint shipping_zones_pkey PRIMARY KEY (id);
alter table public.store_settings add constraint store_settings_id_check CHECK ((id = 1));
alter table public.store_settings add constraint store_settings_pkey PRIMARY KEY (id);
alter table public.store_settings add constraint store_settings_reservation_hours_check CHECK (((reservation_hours >= 1) AND (reservation_hours <= 168)));
alter table public.suppliers add constraint suppliers_pkey PRIMARY KEY (id);
alter table public.admins add constraint admins_user_id_fkey FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE;
alter table public.categories add constraint categories_parent_id_fkey FOREIGN KEY (parent_id) REFERENCES public.categories(id) ON DELETE SET NULL;
alter table public.customer_sessions add constraint customer_sessions_customer_id_fkey FOREIGN KEY (customer_id) REFERENCES public.customers(id) ON DELETE CASCADE;
alter table public.order_items add constraint order_items_order_id_fkey FOREIGN KEY (order_id) REFERENCES public.orders(id) ON DELETE CASCADE;
alter table public.order_items add constraint order_items_variant_id_fkey FOREIGN KEY (variant_id) REFERENCES public.product_variants(id) ON DELETE SET NULL;
alter table public.orders add constraint orders_customer_id_fkey FOREIGN KEY (customer_id) REFERENCES public.customers(id) ON DELETE SET NULL;
alter table public.orders add constraint orders_shipping_zone_id_fkey FOREIGN KEY (shipping_zone_id) REFERENCES public.shipping_zones(id);
alter table public.payment_proofs add constraint payment_proofs_order_id_fkey FOREIGN KEY (order_id) REFERENCES public.orders(id) ON DELETE CASCADE;
alter table public.pos_sale_items add constraint pos_sale_items_sale_id_fkey FOREIGN KEY (sale_id) REFERENCES public.pos_sales(id) ON DELETE CASCADE;
alter table public.pos_sale_items add constraint pos_sale_items_variant_id_fkey FOREIGN KEY (variant_id) REFERENCES public.product_variants(id);
alter table public.product_images add constraint product_images_product_id_fkey FOREIGN KEY (product_id) REFERENCES public.products(id) ON DELETE CASCADE;
alter table public.product_variants add constraint product_variants_product_id_fkey FOREIGN KEY (product_id) REFERENCES public.products(id) ON DELETE CASCADE;
alter table public.products add constraint products_category_id_fkey FOREIGN KEY (category_id) REFERENCES public.categories(id) ON DELETE SET NULL;
alter table public.purchase_items add constraint purchase_items_purchase_id_fkey FOREIGN KEY (purchase_id) REFERENCES public.purchases(id) ON DELETE CASCADE;
alter table public.purchase_items add constraint purchase_items_variant_id_fkey FOREIGN KEY (variant_id) REFERENCES public.product_variants(id);
alter table public.purchases add constraint purchases_supplier_id_fkey FOREIGN KEY (supplier_id) REFERENCES public.suppliers(id);

CREATE INDEX order_items_order_id_idx ON public.order_items USING btree (order_id);
CREATE INDEX orders_customer_idx ON public.orders USING btree (customer_id);
CREATE INDEX orders_status_created_at_idx ON public.orders USING btree (status, created_at DESC);
CREATE INDEX product_images_product_id_idx ON public.product_images USING btree (product_id);
CREATE INDEX product_variants_product_id_idx ON public.product_variants USING btree (product_id);
CREATE INDEX products_category_id_idx ON public.products USING btree (category_id) WHERE is_active;

CREATE OR REPLACE FUNCTION public.attach_payment_proof(p_token uuid, p_file_path text)
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare v_order public.orders%rowtype;
begin
  select * into v_order from public.orders where access_token = p_token;
  if not found then raise exception 'Pedido no encontrado'; end if;
  if v_order.status not in ('pendiente_pago','comprobante_recibido') then
    raise exception 'Este pedido ya no admite comprobantes';
  end if;
  if split_part(p_file_path, '/', 1) <> v_order.id::text then raise exception 'Ruta inválida'; end if;

  insert into public.payment_proofs (order_id, file_path) values (v_order.id, p_file_path);
  update public.orders set status = 'comprobante_recibido' where id = v_order.id;
end $function$;

CREATE OR REPLACE FUNCTION public.create_order(p_items jsonb, p_name text, p_phone text, p_email text, p_dni text, p_dept text, p_city text, p_agency text, p_notes text DEFAULT NULL::text)
 RETURNS TABLE(order_id uuid, order_code text, access_token uuid, total numeric)
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
#variable_conflict use_column
declare
  v_settings public.store_settings%rowtype;
  v_order public.orders%rowtype;
  v_item record;
  v_var record;
  v_subtotal numeric(10,2) := 0;
begin
  if coalesce(trim(p_name),'') = '' or length(trim(p_name)) > 120 then raise exception 'Nombre inválido'; end if;
  if p_dni !~ '^[0-9]{8}([0-9]{3})?$' then raise exception 'El DNI debe tener 8 dígitos (o RUC de 11)'; end if;
  if p_phone !~ '^[0-9+ ]{7,15}$' then raise exception 'Teléfono inválido'; end if;
  if coalesce(trim(p_dept),'') = '' or coalesce(trim(p_city),'') = '' then raise exception 'Indica departamento y ciudad'; end if;
  if coalesce(trim(p_agency),'') = '' or length(p_agency) > 200 then raise exception 'Indica la agencia Shalom de destino'; end if;
  if jsonb_typeof(p_items) <> 'array' or jsonb_array_length(p_items) = 0 or jsonb_array_length(p_items) > 30 then
    raise exception 'Carrito inválido';
  end if;

  select * into v_settings from public.store_settings where id = 1;
  perform public.expire_unpaid_orders();

  insert into public.orders (customer_name, customer_phone, customer_email, address, notes,
                             recipient_dni, dest_department, dest_city, dest_agency,
                             subtotal, shipping_cost, total, expires_at)
  values (trim(p_name), trim(p_phone), nullif(trim(p_email),''),
          'Shalom · ' || trim(p_agency) || ', ' || trim(p_city) || ', ' || trim(p_dept), p_notes,
          trim(p_dni), trim(p_dept), trim(p_city), trim(p_agency),
          0, 0, 0, now() + make_interval(hours => v_settings.reservation_hours))
  returning * into v_order;

  for v_item in
    select (e->>'variant_id')::uuid as variant_id, (e->>'qty')::int as qty
      from jsonb_array_elements(p_items) e
     order by 1
  loop
    if v_item.qty is null or v_item.qty < 1 or v_item.qty > 20 then raise exception 'Cantidad inválida'; end if;

    select v.*, p.name as product_name into v_var
      from public.product_variants v
      join public.products p on p.id = v.product_id
     where v.id = v_item.variant_id and v.is_active and p.is_active
       for update of v;
    if not found then raise exception 'Producto no disponible'; end if;
    if v_var.stock < v_item.qty then
      raise exception 'Sin stock suficiente de % (% / %)', v_var.product_name, v_var.size, v_var.color;
    end if;

    update public.product_variants set stock = stock - v_item.qty where id = v_var.id;
    insert into public.order_items (order_id, variant_id, product_name, size, color, unit_price, quantity)
    values (v_order.id, v_var.id, v_var.product_name, v_var.size, v_var.color, v_var.price, v_item.qty);
    v_subtotal := v_subtotal + v_var.price * v_item.qty;
  end loop;

  update public.orders set subtotal = v_subtotal, shipping_cost = 0, total = v_subtotal
   where id = v_order.id
   returning * into v_order;

  return query select v_order.id, v_order.code, v_order.access_token, v_order.total;
end $function$;

CREATE OR REPLACE FUNCTION public.customer_login(p_phone text, p_password text)
 RETURNS uuid
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare v_c public.customers%rowtype; v_tok uuid;
begin
  delete from public.customer_sessions where expires_at < now();
  select * into v_c from public.customers where phone = public.norm_phone(p_phone);
  if not found then return null; end if;
  if v_c.locked_until is not null and v_c.locked_until > now() then
    raise exception 'Demasiados intentos. Intenta de nuevo en 15 minutos.';
  end if;
  if v_c.pass_hash <> extensions.crypt(coalesce(p_password,''), v_c.pass_hash) then
    update public.customers
       set failed_attempts = case when failed_attempts + 1 >= 5 then 0 else failed_attempts + 1 end,
           locked_until    = case when failed_attempts + 1 >= 5 then now() + interval '15 minutes' else locked_until end
     where id = v_c.id;
    return null;
  end if;
  update public.customers set failed_attempts = 0, locked_until = null where id = v_c.id;
  insert into public.customer_sessions (customer_id) values (v_c.id) returning token into v_tok;
  return v_tok;
end $function$;

CREATE OR REPLACE FUNCTION public.customer_logout(p_session uuid)
 RETURNS void
 LANGUAGE sql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
  delete from public.customer_sessions where token = p_session
$function$;

CREATE OR REPLACE FUNCTION public.customer_me(p_session uuid)
 RETURNS jsonb
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
  select jsonb_build_object('name', c.name, 'phone', c.phone)
    from public.customers c join public.customer_sessions s on s.customer_id = c.id
   where s.token = p_session and s.expires_at > now()
$function$;

CREATE OR REPLACE FUNCTION public.customer_signup(p_phone text, p_name text, p_email text, p_password text)
 RETURNS uuid
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare v_phone text := public.norm_phone(p_phone); v_c public.customers%rowtype; v_tok uuid;
begin
  if v_phone !~ '^[0-9]{9}$' then raise exception 'Escribe un celular de 9 dígitos'; end if;
  if length(coalesce(p_password,'')) < 6 then raise exception 'La clave debe tener al menos 6 caracteres'; end if;
  if coalesce(trim(p_name),'') = '' or length(p_name) > 120 then raise exception 'Nombre inválido'; end if;
  if exists (select 1 from public.customers where phone = v_phone) then
    return public.customer_login(v_phone, p_password);
  end if;
  insert into public.customers (phone, name, email, pass_hash)
  values (v_phone, trim(p_name), nullif(trim(p_email),''), extensions.crypt(p_password, extensions.gen_salt('bf')))
  returning * into v_c;
  insert into public.customer_sessions (customer_id) values (v_c.id) returning token into v_tok;
  return v_tok;
end $function$;

CREATE OR REPLACE FUNCTION public.erp_close_week(p_until timestamp with time zone DEFAULT now())
 RETURNS json
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare
  n_led int := 0;
    n_pur int := 0;
    begin
      if auth.uid() is null or not exists (select 1 from public.admins where user_id = auth.uid()) then
          raise exception 'No autorizado';
            end if;

              -- Ventas del puesto (tolerante: si tus tablas se llaman distinto, se omiten sin error)
                begin
                    if to_regclass('public.sale_items') is not null then
                          execute 'delete from public.sale_items where sale_id in (select id from public.sales where created_at <= $1)' using p_until;
                              end if;
                                  if to_regclass('public.sales') is not null then
                                        execute 'delete from public.sales where created_at <= $1' using p_until;
                                            end if;
                                              exception when others then
                                                  raise notice 'Ventas del puesto no borradas: %', sqlerrm;
                                                    end;

                                                      delete from public.ledger where created_at <= p_until;
                                                        get diagnostics n_led = row_count;

                                                          delete from public.purchase_items
                                                             where purchase_id in (select id from public.purchases
                                                                                       where status <> 'pendiente' and created_at <= p_until);
                                                                                         delete from public.purchases where status <> 'pendiente' and created_at <= p_until;
                                                                                           get diagnostics n_pur = row_count;

                                                                                             update public.store_settings set erp_closed_at = p_until where id = 1;

                                                                                               return json_build_object('movimientos', n_led, 'compras', n_pur);
                                                                                               end;
                                                                                               $function$;

CREATE OR REPLACE FUNCTION public.erp_delete_order(p_id uuid)
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare s text;
begin
  if not public.is_admin() then raise exception 'Sin permisos'; end if;
  select status into s from orders where id = p_id;
  if s is null then raise exception 'Pedido no encontrado'; end if;
  if s not in ('entregado', 'cancelado') then
    raise exception 'Solo se eliminan pedidos entregados o cancelados';
  end if;
  delete from payment_proofs where order_id = p_id;
  delete from order_items where order_id = p_id;
  delete from orders where id = p_id;
end $function$;

CREATE OR REPLACE FUNCTION public.erp_receive_purchase(p_id uuid)
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
                                                                                                                                                                    declare p record; r record;
                                                                                                                                                                    begin
                                                                                                                                                                      if not public.is_admin() then raise exception 'Sin permisos'; end if;
                                                                                                                                                                        select * into p from purchases where id = p_id for update;
                                                                                                                                                                          if not found or p.status <> 'pendiente' then raise exception 'El pedido no está pendiente'; end if;
                                                                                                                                                                            for r in select * from purchase_items where purchase_id = p_id loop
                                                                                                                                                                                update product_variants
                                                                                                                                                                                       set stock = stock + r.qty, cost = case when r.unit_cost > 0 then r.unit_cost else cost end
                                                                                                                                                                                            where id = r.variant_id;
                                                                                                                                                                                              end loop;
                                                                                                                                                                                                update purchases set status = 'recibida', received_at = now() where id = p_id;
                                                                                                                                                                                                  if p.total > 0 then
                                                                                                                                                                                                      insert into ledger(kind, category, amount, note, source, source_id)
                                                                                                                                                                                                            values ('gasto', 'Compra de mercadería', p.total, p.note, 'compra', p_id);
                                                                                                                                                                                                              end if;
                                                                                                                                                                                                              end $function$;

CREATE OR REPLACE FUNCTION public.erp_register_sale(p_items jsonb, p_payment text, p_note text DEFAULT NULL::text)
 RETURNS uuid
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare r record; sid uuid; tot numeric := 0; tcost numeric := 0;
begin
  if not public.is_admin() then raise exception 'Sin permisos'; end if;
    if coalesce(jsonb_array_length(p_items), 0) = 0 then raise exception 'El carrito está vacío'; end if;
      insert into pos_sales(total, payment_method, note) values (0, p_payment, p_note) returning id into sid;
        for r in
            select pv.id, pv.cost, pv.stock, (x->>'qty')::int as q,
                       coalesce((x->>'price')::numeric, pv.price) as sp
                           from jsonb_array_elements(p_items) x
                               join product_variants pv on pv.id::text = x->>'variant_id'
                                   for update of pv
                                     loop
                                         if r.q <= 0 or r.stock < r.q then raise exception 'Stock insuficiente'; end if;
                                             if r.sp < 0 then raise exception 'Precio inválido'; end if;
                                                 update product_variants set stock = stock - r.q where id = r.id;
                                                     insert into pos_sale_items(sale_id, variant_id, qty, unit_price, unit_cost)
                                                           values (sid, r.id, r.q, r.sp, r.cost);
                                                               tot := tot + r.q * r.sp;
                                                                   tcost := tcost + r.q * r.cost;
                                                                     end loop;
                                                                       if tot <= 0 then raise exception 'El total de la venta debe ser mayor a 0'; end if;
                                                                         update pos_sales set total = tot where id = sid;
                                                                           insert into ledger(kind, category, amount, cost, method, note, source, source_id)
                                                                               values ('ingreso', 'Venta en tienda', tot, tcost, p_payment, p_note, 'venta', sid);
                                                                                 return sid;
                                                                                 end $function$;

CREATE OR REPLACE FUNCTION public.erp_void_sale(p_sale uuid)
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare r record;
begin
  if not public.is_admin() then raise exception 'Sin permisos'; end if;
    if not exists (select 1 from pos_sales where id = p_sale) then raise exception 'Venta no encontrada'; end if;
      for r in select variant_id, qty from pos_sale_items where sale_id = p_sale loop
          update product_variants set stock = stock + r.qty where id = r.variant_id;
            end loop;
              delete from pos_sale_items where sale_id = p_sale;
                delete from pos_sales where id = p_sale;
                  delete from ledger where source = 'venta' and source_id = p_sale;
                  end $function$;

CREATE OR REPLACE FUNCTION public.expire_unpaid_orders()
 RETURNS integer
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare n int;
begin
  update public.orders set status = 'cancelado', admin_note = 'Expirado por falta de pago'
   where status = 'pendiente_pago' and expires_at < now();
  get diagnostics n = row_count;
  return n;
end $function$;

CREATE OR REPLACE FUNCTION public.get_order(p_token uuid)
 RETURNS jsonb
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
  select jsonb_build_object(
    'id', o.id, 'code', o.code, 'status', o.status, 'total', o.total,
    'subtotal', o.subtotal, 'shipping_cost', o.shipping_cost,
    'expires_at', o.expires_at, 'tracking_info', o.tracking_info,
    'customer_name', o.customer_name,
    'items', coalesce((select jsonb_agg(jsonb_build_object(
        'product_name', i.product_name, 'size', i.size, 'color', i.color,
        'unit_price', i.unit_price, 'quantity', i.quantity)) from public.order_items i where i.order_id = o.id), '[]'::jsonb),
    'proof_status', (select status from public.payment_proofs p where p.order_id = o.id order by created_at desc limit 1),
    'proof_note',   (select review_note from public.payment_proofs p where p.order_id = o.id order by created_at desc limit 1)
  ) from public.orders o where o.access_token = p_token;
$function$;

CREATE OR REPLACE FUNCTION public.is_admin()
 RETURNS boolean
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$ select exists (select 1 from public.admins where user_id = auth.uid()) $function$;

CREATE OR REPLACE FUNCTION public.link_order(p_order_token uuid, p_session uuid)
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare v_cid uuid;
begin
  select customer_id into v_cid from public.customer_sessions where token = p_session and expires_at > now();
  if v_cid is null then return; end if;
  update public.orders set customer_id = v_cid where access_token = p_order_token and customer_id is null;
end $function$;

CREATE OR REPLACE FUNCTION public.my_orders(p_session uuid)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare v_cid uuid;
begin
  select customer_id into v_cid from public.customer_sessions where token = p_session and expires_at > now();
  if v_cid is null then return null; end if;
  perform public.expire_unpaid_orders();
  return coalesce((
    select jsonb_agg(x order by (x->>'created_at') desc) from (
      select jsonb_build_object(
        'id', o.id, 'code', o.code, 'token', o.access_token, 'status', o.status, 'total', o.total,
        'created_at', o.created_at, 'expires_at', o.expires_at, 'tracking_info', o.tracking_info,
        'dest_agency', o.dest_agency, 'dest_city', o.dest_city, 'dest_department', o.dest_department,
        'proof_status', (select p.status from public.payment_proofs p where p.order_id = o.id order by p.created_at desc limit 1),
        'proof_note',   (select p.review_note from public.payment_proofs p where p.order_id = o.id order by p.created_at desc limit 1),
        'items', (select coalesce(jsonb_agg(jsonb_build_object('name', i.product_name, 'size', i.size, 'color', i.color,
                         'qty', i.quantity, 'price', i.unit_price)), '[]'::jsonb) from public.order_items i where i.order_id = o.id)
      ) as x
      from public.orders o where o.customer_id = v_cid
    ) t), '[]'::jsonb);
end $function$;

CREATE OR REPLACE FUNCTION public.norm_phone(p text)
 RETURNS text
 LANGUAGE sql
 IMMUTABLE
AS $function$
  select case when regexp_replace(coalesce(p,''),'\D','','g') ~ '^51[0-9]{9}$'
              then substr(regexp_replace(coalesce(p,''),'\D','','g'),3)
              else regexp_replace(coalesce(p,''),'\D','','g') end
$function$;

CREATE OR REPLACE FUNCTION public.restock_on_cancel()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
begin
  if new.status = 'cancelado' and old.status <> 'cancelado' then
    update public.product_variants v
       set stock = v.stock + oi.quantity
      from public.order_items oi
     where oi.order_id = new.id and oi.variant_id = v.id;
  end if;
  return new;
end $function$;

CREATE OR REPLACE FUNCTION public.review_payment(p_order_id uuid, p_approve boolean, p_note text DEFAULT NULL::text)
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
begin
  if not public.is_admin() then raise exception 'No autorizado'; end if;

  update public.payment_proofs
     set status = case when p_approve then 'aprobado' else 'rechazado' end,
         review_note = p_note, reviewed_at = now()
   where order_id = p_order_id and status = 'pendiente';

  update public.orders
     set status = case when p_approve then 'pagado' else 'pendiente_pago' end,
         admin_note = p_note
   where id = p_order_id and status = 'comprobante_recibido';
end $function$;

CREATE TRIGGER trg_restock_on_cancel AFTER UPDATE OF status ON public.orders FOR EACH ROW EXECUTE FUNCTION restock_on_cancel();

alter table public.admins enable row level security;
alter table public.categories enable row level security;
alter table public.customer_sessions enable row level security;
alter table public.customers enable row level security;
alter table public.ledger enable row level security;
alter table public.order_items enable row level security;
alter table public.orders enable row level security;
alter table public.payment_proofs enable row level security;
alter table public.pos_sale_items enable row level security;
alter table public.pos_sales enable row level security;
alter table public.product_images enable row level security;
alter table public.product_variants enable row level security;
alter table public.products enable row level security;
alter table public.purchase_items enable row level security;
alter table public.purchases enable row level security;
alter table public.shipping_zones enable row level security;
alter table public.store_settings enable row level security;
alter table public.suppliers enable row level security;

insert into storage.buckets (id, name, public) values
  ('product-images','product-images',true), ('payment-proofs','payment-proofs',false)
on conflict (id) do nothing;
update storage.buckets set file_size_limit = 5242880,
  allowed_mime_types = array['image/jpeg','image/png','image/webp']
  where id in ('product-images','payment-proofs');

create policy "admin lee admins" on public.admins as permissive for select to public using (is_admin());
create policy "admin categorias" on public.categories as permissive for all to public using (is_admin()) with check (is_admin());
create policy "lee categorias" on public.categories as permissive for select to public using ((is_active OR is_admin()));
create policy "admin clientes" on public.customers as permissive for all to public using (is_admin()) with check (is_admin());
create policy "erp_admin" on public.ledger as permissive for all to authenticated using (is_admin()) with check (is_admin());
create policy "admin items" on public.order_items as permissive for all to public using (is_admin()) with check (is_admin());
create policy "admin pedidos" on public.orders as permissive for all to public using (is_admin()) with check (is_admin());
create policy "admin pruebas" on public.payment_proofs as permissive for all to public using (is_admin()) with check (is_admin());
create policy "erp_admin" on public.pos_sale_items as permissive for all to authenticated using (is_admin()) with check (is_admin());
create policy "erp_admin" on public.pos_sales as permissive for all to authenticated using (is_admin()) with check (is_admin());
create policy "admin imagenes" on public.product_images as permissive for all to public using (is_admin()) with check (is_admin());
create policy "lee imagenes" on public.product_images as permissive for select to public using (true);
create policy "admin variantes" on public.product_variants as permissive for all to public using (is_admin()) with check (is_admin());
create policy "lee variantes" on public.product_variants as permissive for select to public using ((is_active OR is_admin()));
create policy "admin productos" on public.products as permissive for all to public using (is_admin()) with check (is_admin());
create policy "lee productos" on public.products as permissive for select to public using ((is_active OR is_admin()));
create policy "erp_admin" on public.purchase_items as permissive for all to authenticated using (is_admin()) with check (is_admin());
create policy "erp_admin" on public.purchases as permissive for all to authenticated using (is_admin()) with check (is_admin());
create policy "admin zonas" on public.shipping_zones as permissive for all to public using (is_admin()) with check (is_admin());
create policy "lee zonas" on public.shipping_zones as permissive for select to public using ((is_active OR is_admin()));
create policy "admin edita settings" on public.store_settings as permissive for all to public using (is_admin()) with check (is_admin());
create policy "todos leen settings" on public.store_settings as permissive for select to public using (true);
create policy "erp_admin" on public.suppliers as permissive for all to authenticated using (is_admin()) with check (is_admin());
create policy "admin borra capturas" on storage.objects as permissive for delete to public using (((bucket_id = 'payment-proofs'::text) AND is_admin()));
create policy "admin borra fotos" on storage.objects as permissive for delete to public using (((bucket_id = 'product-images'::text) AND is_admin()));
create policy "admin edita fotos" on storage.objects as permissive for update to public using (((bucket_id = 'product-images'::text) AND is_admin()));
create policy "admin sube fotos" on storage.objects as permissive for insert to public with check (((bucket_id = 'product-images'::text) AND is_admin()));
create policy "admin ve capturas" on storage.objects as permissive for select to public using (((bucket_id = 'payment-proofs'::text) AND is_admin()));
create policy "cliente sube captura" on storage.objects as permissive for insert to anon,authenticated with check ((bucket_id = 'payment-proofs'::text));
create policy "fotos publicas" on storage.objects as permissive for select to public using ((bucket_id = 'product-images'::text));

-- Después: agrega tu usuario a public.admins y crea la fila id=1 en public.store_settings.
