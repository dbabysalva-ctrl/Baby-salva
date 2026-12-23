-- D'Baby Salva · Verificación del backend (SOLO LECTURA: no crea ni modifica nada).
-- Pégalo en Supabase → SQL Editor → Run. Devuelve una fila por cada elemento
-- que la tienda necesita, con estado OK o FALTA.

with
tablas(nombre) as (values
  ('categories'),('products'),('product_variants'),('product_images'),
  ('shipping_zones'),('store_settings'),('admins'),('orders'),
  ('order_items'),('payment_proofs')),
funciones(nombre) as (values
  ('create_order'),('attach_payment_proof'),('review_payment'),('expire_unpaid_orders'),
  ('customer_signup'),('customer_login'),('customer_logout'),('customer_me'),
  ('my_orders'),('link_order')),
buckets(nombre) as (values ('payment-proofs'),('product-images'))

select 'Tabla' as tipo, t.nombre,
       case when exists (select 1 from information_schema.tables x
                         where x.table_schema='public' and x.table_name=t.nombre)
            then 'OK' else 'FALTA' end as estado
from tablas t
union all
select 'Función RPC', f.nombre,
       case when exists (select 1 from pg_proc p join pg_namespace n on n.oid=p.pronamespace
                         where n.nspname='public' and p.proname=f.nombre)
            then 'OK' else 'FALTA' end
from funciones f
union all
select 'Bucket', b.nombre,
       case when exists (select 1 from storage.buckets s where s.id=b.nombre)
            then 'OK' else 'FALTA' end
from buckets b
union all
-- RLS activado en las tablas públicas (debería ser true en todas)
select 'RLS activado', c.relname,
       case when c.relrowsecurity then 'OK' else 'FALTA (RLS desactivado)' end
from pg_class c join pg_namespace n on n.oid=c.relnamespace
where n.nspname='public' and c.relkind='r'
order by 1, 2;

-- Opcional: cuántas políticas RLS tiene cada tabla (0 = nadie puede leerla con la clave pública)
-- select tablename, count(*) as politicas from pg_policies where schemaname='public' group by 1 order by 1;
